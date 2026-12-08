import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_IMPACT_METRICS,
  INITIAL_LEADERSHIP,
  INITIAL_MEDIA,
  INITIAL_ORG_SETTINGS,
  INITIAL_POSTS,
  INITIAL_PROGRAMS,
} from './src/data/seed.ts';
import type {
  ApplicationRecord,
  ApplicationStatus,
  ApplicationType,
  DonationPledge,
  ImpactMetric,
  LeadershipMember,
  MediaItem,
  OrgSettings,
  PledgeStatus,
  PostItem,
  ProgramItem,
} from './src/types.ts';

const PORT = Number(process.env.PORT) || 3000;
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const CDGH_NOTIFY_EMAIL = process.env.CDGH_NOTIFY_EMAIL || '';
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'CDGH Portal <onboarding@resend.dev>';
const GA_MEASUREMENT_ID = process.env.VITE_GA_MEASUREMENT_ID || '';

const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY && SUPABASE_ANON_KEY);
const resendConfigured = Boolean(RESEND_API_KEY && CDGH_NOTIFY_EMAIL);

const supabaseAdmin: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

const resendClient = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

// In-memory runtime store used when Supabase secrets are not yet attached
const memoryStore: {
  settings: OrgSettings;
  leadership: LeadershipMember[];
  programs: ProgramItem[];
  impactMetrics: ImpactMetric[];
  posts: PostItem[];
  media: MediaItem[];
  applications: ApplicationRecord[];
  pledges: DonationPledge[];
} = {
  settings: structuredClone(INITIAL_ORG_SETTINGS),
  leadership: structuredClone(INITIAL_LEADERSHIP),
  programs: structuredClone(INITIAL_PROGRAMS),
  impactMetrics: structuredClone(INITIAL_IMPACT_METRICS),
  posts: structuredClone(INITIAL_POSTS),
  media: structuredClone(INITIAL_MEDIA),
  applications: [],
  pledges: [],
};

// Local preview admin auth (used only when Supabase Auth is not yet configured)
const SESSION_SIGNING_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
let claimedPreviewAdmin: { email: string; salt: string; hash: string } | null = null;

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function issuePreviewToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + 1000 * 60 * 60 * 12 }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyPreviewToken(token: string): { email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed?.email || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return { email: String(parsed.email) };
  } catch {
    return null;
  }
}

function isSafeUrl(value: unknown, allowEmpty = true): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function sanitizeText(value: unknown, maxLen = 2000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function generateReference(prefix: string): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${datePart}-${rand}`;
}

async function sendResendNotification(subject: string, lines: string[]): Promise<void> {
  if (!resendClient || !CDGH_NOTIFY_EMAIL) return;
  try {
    await resendClient.emails.send({
      from: RESEND_FROM_EMAIL,
      to: [CDGH_NOTIFY_EMAIL],
      subject,
      text: lines.join('\n'),
    });
  } catch (err) {
    console.error('Resend notification delivery failed:', err);
  }
}

interface AuthenticatedRequest extends Request {
  adminUser?: { email: string; id?: string };
}

async function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing authentication token.' });
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Empty token.' });
  }

  if (supabaseConfigured && supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin.auth.getUser(token);
      if (error || !data?.user) {
        return res.status(401).json({ error: 'Unauthorized: Invalid Supabase session.' });
      }
      req.adminUser = { email: data.user.email || 'staff@cdgh-kakuma.org', id: data.user.id };
      return next();
    } catch {
      return res.status(401).json({ error: 'Unauthorized: Could not verify session.' });
    }
  }

  const previewSession = verifyPreviewToken(token);
  if (!previewSession) {
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired admin session.' });
  }
  req.adminUser = { email: previewSession.email };
  return next();
}

// Supabase data helpers with safe fallback to initial seed if tables are empty
async function loadPublicBundle() {
  if (!supabaseConfigured || !supabaseAdmin) {
    return {
      settings: memoryStore.settings,
      leadership: [...memoryStore.leadership].sort((a, b) => a.displayOrder - b.displayOrder),
      programs: memoryStore.programs
        .filter((p) => p.isPublished)
        .sort((a, b) => a.indexOrder - b.indexOrder),
      impactMetrics: memoryStore.impactMetrics,
      posts: memoryStore.posts
        .filter((p) => p.isPublished)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
      media: memoryStore.media.filter((m) => m.consentVerified),
      capabilities: {
        supabaseConfigured,
        resendConfigured,
        gaMeasurementId: GA_MEASUREMENT_ID,
      },
    };
  }

  try {
    const [settingsRes, leadRes, progRes, impRes, postRes, mediaRes] = await Promise.all([
      supabaseAdmin.from('org_settings').select('data').eq('id', 'default').maybeSingle(),
      supabaseAdmin.from('leadership_members').select('*').order('display_order', { ascending: true }),
      supabaseAdmin
        .from('programs')
        .select('*')
        .eq('is_published', true)
        .order('index_order', { ascending: true }),
      supabaseAdmin.from('impact_metrics').select('*'),
      supabaseAdmin
        .from('posts')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false }),
      supabaseAdmin
        .from('media_items')
        .select('*')
        .eq('consent_verified', true)
        .order('captured_date', { ascending: false }),
    ]);

    const settings: OrgSettings =
      (settingsRes.data?.data as OrgSettings | undefined) || INITIAL_ORG_SETTINGS;

    const leadership: LeadershipMember[] =
      leadRes.data && leadRes.data.length > 0
        ? leadRes.data.map((r: any) => ({
            id: r.id,
            fullName: r.full_name,
            roleTitle: r.role_title,
            bio: r.bio,
            photoUrl: r.photo_url || '',
            displayOrder: r.display_order,
            needsRoleConfirmation: Boolean(r.needs_role_confirmation),
            verificationNote: r.verification_note || '',
          }))
        : INITIAL_LEADERSHIP;

    const programs: ProgramItem[] =
      progRes.data && progRes.data.length > 0
        ? progRes.data.map((r: any) => ({
            id: r.id,
            slug: r.slug,
            indexOrder: r.index_order,
            title: r.title,
            pillarCategory: r.pillar_category,
            summary: r.summary,
            fullDescription: r.full_description,
            targetCommunities: r.target_communities,
            keyActivities: Array.isArray(r.key_activities) ? r.key_activities : [],
            locationScope: r.location_scope,
            coverImageUrl: r.cover_image_url || '',
            isFeatured: Boolean(r.is_featured),
            isPublished: Boolean(r.is_published),
            updatedAt: r.updated_at,
          }))
        : INITIAL_PROGRAMS;

    const impactMetrics: ImpactMetric[] =
      impRes.data && impRes.data.length > 0
        ? impRes.data.map((r: any) => ({
            id: r.id,
            label: r.label,
            valueText: r.value_text || '',
            statusLabel: r.status_label,
            reportingPeriod: r.reporting_period,
            sourceNote: r.source_note || '',
          }))
        : INITIAL_IMPACT_METRICS;

    const posts: PostItem[] =
      postRes.data && postRes.data.length > 0
        ? postRes.data.map((r: any) => ({
            id: r.id,
            title: r.title,
            category: r.category,
            excerpt: r.excerpt,
            body: r.body,
            authorName: r.author_name,
            coverImageUrl: r.cover_image_url || '',
            attachmentUrl: r.attachment_url || '',
            publishedAt: r.published_at,
            isPublished: Boolean(r.is_published),
          }))
        : INITIAL_POSTS;

    const media: MediaItem[] =
      mediaRes.data && mediaRes.data.length > 0
        ? mediaRes.data.map((r: any) => ({
            id: r.id,
            title: r.title,
            caption: r.caption,
            mediaType: r.media_type,
            mediaUrl: r.media_url,
            programId: r.program_id || '',
            consentVerified: Boolean(r.consent_verified),
            isIllustrative: Boolean(r.is_illustrative),
            capturedDate: r.captured_date,
          }))
        : INITIAL_MEDIA;

    return {
      settings,
      leadership,
      programs,
      impactMetrics,
      posts,
      media,
      capabilities: {
        supabaseConfigured,
        resendConfigured,
        gaMeasurementId: GA_MEASUREMENT_ID,
      },
    };
  } catch (err) {
    console.error('Failed loading Supabase bundle, serving initial institutional content:', err);
    return {
      settings: memoryStore.settings,
      leadership: INITIAL_LEADERSHIP,
      programs: INITIAL_PROGRAMS,
      impactMetrics: INITIAL_IMPACT_METRICS,
      posts: INITIAL_POSTS,
      media: INITIAL_MEDIA,
      capabilities: {
        supabaseConfigured,
        resendConfigured,
        gaMeasurementId: GA_MEASUREMENT_ID,
      },
    };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  const uploadsDir = path.resolve(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));

  // Public content endpoint
  app.get('/api/content', async (_req, res) => {
    const bundle = await loadPublicBundle();
    res.json(bundle);
  });

  // Preview auth status & setup (used only when Supabase Auth is not yet configured)
  app.get('/api/auth/preview-status', (_req, res) => {
    const envPasscodeSet = Boolean(process.env.ADMIN_PREVIEW_PASSCODE?.trim());
    res.json({
      supabaseConfigured,
      requiresSetup: !supabaseConfigured && !envPasscodeSet && !claimedPreviewAdmin,
      claimedEmail: claimedPreviewAdmin?.email || null,
    });
  });

  app.post('/api/auth/preview-setup', (req, res) => {
    if (supabaseConfigured) {
      return res.status(400).json({ error: 'Use Supabase Auth sign-in.' });
    }
    if (process.env.ADMIN_PREVIEW_PASSCODE?.trim()) {
      return res.status(403).json({ error: 'Admin passcode is configured via environment secret.' });
    }
    if (claimedPreviewAdmin) {
      return res.status(409).json({ error: 'Preview admin account is already claimed.' });
    }
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !email.includes('@') || password.length < 8) {
      return res.status(400).json({
        error: 'Provide a valid staff email and a password of at least 8 characters.',
      });
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    claimedPreviewAdmin = { email, salt, hash };
    const token = issuePreviewToken(email);
    return res.status(201).json({ token, email });
  });

  app.post('/api/auth/preview-login', (req, res) => {
    if (supabaseConfigured) {
      return res.status(400).json({ error: 'Use Supabase Auth sign-in.' });
    }
    const email = sanitizeText(req.body?.email, 160).toLowerCase() || 'admin@cdgh-kakuma.org';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const envPasscode = process.env.ADMIN_PREVIEW_PASSCODE?.trim();

    if (envPasscode) {
      const a = Buffer.from(password);
      const b = Buffer.from(envPasscode);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return res.status(401).json({ error: 'Invalid admin credentials.' });
      }
      return res.json({ token: issuePreviewToken(email), email });
    }

    if (!claimedPreviewAdmin) {
      return res.status(400).json({ error: 'Complete first-run admin setup first.' });
    }
    if (
      claimedPreviewAdmin.email !== email ||
      !verifyPassword(password, claimedPreviewAdmin.salt, claimedPreviewAdmin.hash)
    ) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    return res.json({ token: issuePreviewToken(email), email });
  });

  // Public submissions: Partnership, Volunteer, Sponsorship, Contact
  app.post('/api/applications', async (req, res) => {
    const type = sanitizeText(req.body?.type, 40) as ApplicationType;
    const validTypes: ApplicationType[] = ['partnership', 'volunteer', 'sponsorship', 'contact'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid application category.' });
    }

    const applicantName = sanitizeText(req.body?.applicantName, 150);
    const email = sanitizeText(req.body?.email, 160);
    const message = sanitizeText(req.body?.message, 4000);
    if (!applicantName || !email || !email.includes('@') || !message) {
      return res.status(400).json({
        error: 'Name, a valid email address, and message details are required.',
      });
    }

    const prefixMap: Record<ApplicationType, string> = {
      partnership: 'CDGH-PART',
      volunteer: 'CDGH-VOL',
      sponsorship: 'CDGH-SPON',
      contact: 'CDGH-MSG',
    };

    const record: ApplicationRecord = {
      id: crypto.randomUUID(),
      referenceCode: generateReference(prefixMap[type]),
      type,
      applicantName,
      organizationName: sanitizeText(req.body?.organizationName, 180),
      email,
      phone: sanitizeText(req.body?.phone, 60),
      country: sanitizeText(req.body?.country, 100),
      programInterest: sanitizeText(req.body?.programInterest, 200),
      availabilityOrScope: sanitizeText(req.body?.availabilityOrScope, 250),
      message,
      status: 'new',
      adminNotes: '',
      createdAt: new Date().toISOString(),
    };

    if (supabaseConfigured && supabaseAdmin) {
      const { error } = await supabaseAdmin.from('applications').insert({
        id: record.id,
        reference_code: record.referenceCode,
        type: record.type,
        applicant_name: record.applicantName,
        organization_name: record.organizationName,
        email: record.email,
        phone: record.phone,
        country: record.country,
        program_interest: record.programInterest,
        availability_or_scope: record.availabilityOrScope,
        message: record.message,
        status: record.status,
        admin_notes: record.adminNotes,
        created_at: record.createdAt,
      });
      if (error) {
        console.error('Supabase insert application error:', error);
        return res.status(500).json({ error: 'Unable to save submission right now.' });
      }
    } else {
      memoryStore.applications.unshift(record);
    }

    void sendResendNotification(
      `[CDGH Portal] New ${type.toUpperCase()} submission (${record.referenceCode})`,
      [
        `Reference: ${record.referenceCode}`,
        `Type: ${record.type}`,
        `Name: ${record.applicantName}`,
        record.organizationName ? `Organization: ${record.organizationName}` : '',
        `Email: ${record.email}`,
        record.phone ? `Phone: ${record.phone}` : '',
        record.country ? `Country: ${record.country}` : '',
        record.programInterest ? `Program Focus: ${record.programInterest}` : '',
        record.availabilityOrScope ? `Scope / Availability: ${record.availabilityOrScope}` : '',
        '',
        'Message:',
        record.message,
      ].filter(Boolean)
    );

    return res.status(201).json({
      referenceCode: record.referenceCode,
      createdAt: record.createdAt,
      type: record.type,
    });
  });

  // Public donation pledge (only active when CDGH enables donations in OrgSettings)
  app.post('/api/pledges', async (req, res) => {
    const bundle = await loadPublicBundle();
    if (!bundle.settings.donationsEnabled) {
      return res.status(403).json({
        error:
          'Online donation pledges are currently paused while CDGH finalizes formal financial arrangements. Please submit a sponsorship inquiry instead.',
      });
    }

    const donorName = sanitizeText(req.body?.donorName, 150);
    const donorEmail = sanitizeText(req.body?.donorEmail, 160);
    const currency = req.body?.currency === 'KES' ? 'KES' : 'USD';
    const amount = Number(req.body?.amount);
    const frequency = req.body?.frequency === 'monthly' ? 'monthly' : 'one_time';
    const paymentMethod =
      req.body?.paymentMethod === 'mpesa'
        ? 'mpesa'
        : req.body?.paymentMethod === 'external_link'
          ? 'external_link'
          : 'bank_transfer';

    if (!donorName || !donorEmail.includes('@') || !Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Provide valid donor details and pledge amount.' });
    }

    const pledge: DonationPledge = {
      id: crypto.randomUUID(),
      referenceCode: generateReference('CDGH-PLG'),
      donorName,
      donorEmail,
      country: sanitizeText(req.body?.country, 100),
      currency,
      amount,
      frequency,
      programId: sanitizeText(req.body?.programId, 80),
      programTitle: sanitizeText(req.body?.programTitle, 200) || 'General Community Fund',
      paymentMethod,
      transactionRef: sanitizeText(req.body?.transactionRef, 120),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    if (supabaseConfigured && supabaseAdmin) {
      const { error } = await supabaseAdmin.from('donation_pledges').insert({
        id: pledge.id,
        reference_code: pledge.referenceCode,
        donor_name: pledge.donorName,
        donor_email: pledge.donorEmail,
        country: pledge.country,
        currency: pledge.currency,
        amount: pledge.amount,
        frequency: pledge.frequency,
        program_id: pledge.programId,
        program_title: pledge.programTitle,
        payment_method: pledge.paymentMethod,
        transaction_ref: pledge.transactionRef,
        status: pledge.status,
        created_at: pledge.createdAt,
      });
      if (error) {
        console.error('Supabase pledge insert error:', error);
        return res.status(500).json({ error: 'Unable to record pledge right now.' });
      }
    } else {
      memoryStore.pledges.unshift(pledge);
    }

    void sendResendNotification(
      `[CDGH Portal] Donation Pledge Logged (${pledge.referenceCode})`,
      [
        `Reference: ${pledge.referenceCode}`,
        `Donor: ${pledge.donorName} (${pledge.donorEmail})`,
        `Amount: ${pledge.currency} ${pledge.amount} (${pledge.frequency})`,
        `Program: ${pledge.programTitle}`,
        `Method: ${pledge.paymentMethod}`,
        pledge.transactionRef ? `Sender Reference: ${pledge.transactionRef}` : '',
      ].filter(Boolean)
    );

    return res.status(201).json(pledge);
  });

  // Protected Admin Routes
  app.get('/api/admin/dashboard', requireAdmin, async (_req: AuthenticatedRequest, res) => {
    const bundle = await loadPublicBundle();
    if (!supabaseConfigured || !supabaseAdmin) {
      return res.json({
        ...bundle,
        allPrograms: memoryStore.programs.sort((a, b) => a.indexOrder - b.indexOrder),
        allPosts: memoryStore.posts.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
        allMedia: memoryStore.media,
        applications: memoryStore.applications,
        pledges: memoryStore.pledges,
      });
    }

    const [allProgs, allPosts, allMedia, apps, pledges] = await Promise.all([
      supabaseAdmin.from('programs').select('*').order('index_order', { ascending: true }),
      supabaseAdmin.from('posts').select('*').order('published_at', { ascending: false }),
      supabaseAdmin.from('media_items').select('*').order('captured_date', { ascending: false }),
      supabaseAdmin.from('applications').select('*').order('created_at', { ascending: false }),
      supabaseAdmin.from('donation_pledges').select('*').order('created_at', { ascending: false }),
    ]);

    return res.json({
      ...bundle,
      allPrograms:
        allProgs.data && allProgs.data.length > 0
          ? allProgs.data.map((r: any) => ({
              id: r.id,
              slug: r.slug,
              indexOrder: r.index_order,
              title: r.title,
              pillarCategory: r.pillar_category,
              summary: r.summary,
              fullDescription: r.full_description,
              targetCommunities: r.target_communities,
              keyActivities: Array.isArray(r.key_activities) ? r.key_activities : [],
              locationScope: r.location_scope,
              coverImageUrl: r.cover_image_url || '',
              isFeatured: Boolean(r.is_featured),
              isPublished: Boolean(r.is_published),
              updatedAt: r.updated_at,
            }))
          : bundle.programs,
      allPosts:
        allPosts.data && allPosts.data.length > 0
          ? allPosts.data.map((r: any) => ({
              id: r.id,
              title: r.title,
              category: r.category,
              excerpt: r.excerpt,
              body: r.body,
              authorName: r.author_name,
              coverImageUrl: r.cover_image_url || '',
              attachmentUrl: r.attachment_url || '',
              publishedAt: r.published_at,
              isPublished: Boolean(r.is_published),
            }))
          : bundle.posts,
      allMedia:
        allMedia.data && allMedia.data.length > 0
          ? allMedia.data.map((r: any) => ({
              id: r.id,
              title: r.title,
              caption: r.caption,
              mediaType: r.media_type,
              mediaUrl: r.media_url,
              programId: r.program_id || '',
              consentVerified: Boolean(r.consent_verified),
              isIllustrative: Boolean(r.is_illustrative),
              capturedDate: r.captured_date,
            }))
          : bundle.media,
      applications: (apps.data || []).map((r: any) => ({
        id: r.id,
        referenceCode: r.reference_code,
        type: r.type,
        applicantName: r.applicant_name,
        organizationName: r.organization_name || '',
        email: r.email,
        phone: r.phone || '',
        country: r.country || '',
        programInterest: r.program_interest || '',
        availabilityOrScope: r.availability_or_scope || '',
        message: r.message,
        status: r.status,
        adminNotes: r.admin_notes || '',
        createdAt: r.created_at,
      })),
      pledges: (pledges.data || []).map((r: any) => ({
        id: r.id,
        referenceCode: r.reference_code,
        donorName: r.donor_name,
        donorEmail: r.donor_email,
        country: r.country || '',
        currency: r.currency,
        amount: Number(r.amount),
        frequency: r.frequency,
        programId: r.program_id || '',
        programTitle: r.program_title,
        paymentMethod: r.payment_method,
        transactionRef: r.transaction_ref || '',
        status: r.status,
        createdAt: r.created_at,
      })),
    });
  });

  app.put('/api/admin/settings', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const incoming = req.body as Partial<OrgSettings>;
    if (!incoming || typeof incoming !== 'object') {
      return res.status(400).json({ error: 'Invalid settings payload.' });
    }

    const social = incoming.socialLinks || memoryStore.settings.socialLinks;
    if (
      !isSafeUrl(incoming.externalDonationUrl ?? '') ||
      !isSafeUrl(social.facebook) ||
      !isSafeUrl(social.linkedin) ||
      !isSafeUrl(social.x) ||
      !isSafeUrl(social.youtube)
    ) {
      return res.status(400).json({ error: 'Links must use valid http or https URLs.' });
    }

    const nextSettings: OrgSettings = {
      ...memoryStore.settings,
      ...incoming,
      socialLinks: {
        facebook: sanitizeText(social.facebook, 300),
        linkedin: sanitizeText(social.linkedin, 300),
        x: sanitizeText(social.x, 300),
        youtube: sanitizeText(social.youtube, 300),
      },
      donationsEnabled: Boolean(incoming.donationsEnabled),
    };

    if (supabaseConfigured && supabaseAdmin) {
      const { error } = await supabaseAdmin
        .from('org_settings')
        .upsert({ id: 'default', data: nextSettings, updated_at: new Date().toISOString() });
      if (error) {
        return res.status(500).json({ error: 'Failed to save organization settings.' });
      }
    } else {
      memoryStore.settings = nextSettings;
    }

    return res.json(nextSettings);
  });

  app.put('/api/admin/leadership', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const members = Array.isArray(req.body?.leadership) ? (req.body.leadership as LeadershipMember[]) : null;
    if (!members || members.length === 0) {
      return res.status(400).json({ error: 'Provide at least one leadership entry.' });
    }
    const sanitized: LeadershipMember[] = members.map((m, idx) => ({
      id: sanitizeText(m.id, 60) || crypto.randomUUID(),
      fullName: sanitizeText(m.fullName, 140),
      roleTitle: sanitizeText(m.roleTitle, 140),
      bio: sanitizeText(m.bio, 1200),
      photoUrl: isSafeUrl(m.photoUrl) ? sanitizeText(m.photoUrl, 400) : '',
      displayOrder: Number.isFinite(Number(m.displayOrder)) ? Number(m.displayOrder) : idx + 1,
      needsRoleConfirmation: Boolean(m.needsRoleConfirmation),
      verificationNote: sanitizeText(m.verificationNote, 400),
    }));

    if (supabaseConfigured && supabaseAdmin) {
      const rows = sanitized.map((m) => ({
        id: m.id,
        full_name: m.fullName,
        role_title: m.roleTitle,
        bio: m.bio,
        photo_url: m.photoUrl,
        display_order: m.displayOrder,
        needs_role_confirmation: m.needsRoleConfirmation,
        verification_note: m.verificationNote,
        updated_at: new Date().toISOString(),
      }));
      const { error } = await supabaseAdmin.from('leadership_members').upsert(rows);
      if (error) return res.status(500).json({ error: 'Failed updating leadership.' });
    } else {
      memoryStore.leadership = sanitized;
    }
    return res.json(sanitized);
  });

  app.put('/api/admin/impact', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const metrics = Array.isArray(req.body?.metrics) ? (req.body.metrics as ImpactMetric[]) : null;
    if (!metrics) {
      return res.status(400).json({ error: 'Invalid impact metrics array.' });
    }
    const sanitized: ImpactMetric[] = metrics.map((m) => ({
      id: sanitizeText(m.id, 60) || crypto.randomUUID(),
      label: sanitizeText(m.label, 140),
      valueText: sanitizeText(m.valueText, 80),
      statusLabel:
        m.statusLabel === 'Verified Field Data' || m.statusLabel === 'Verified from Profile'
          ? m.statusLabel
          : 'Pending Verified Reporting',
      reportingPeriod: sanitizeText(m.reportingPeriod, 80) || 'Current Period',
      sourceNote: sanitizeText(m.sourceNote, 400),
    }));

    if (supabaseConfigured && supabaseAdmin) {
      const rows = sanitized.map((m) => ({
        id: m.id,
        label: m.label,
        value_text: m.valueText,
        status_label: m.statusLabel,
        reporting_period: m.reportingPeriod,
        source_note: m.sourceNote,
      }));
      const { error } = await supabaseAdmin.from('impact_metrics').upsert(rows);
      if (error) return res.status(500).json({ error: 'Failed updating impact metrics.' });
    } else {
      memoryStore.impactMetrics = sanitized;
    }
    return res.json(sanitized);
  });

  app.put('/api/admin/programs/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const id = sanitizeText(req.params.id, 80);
    const p = req.body as Partial<ProgramItem>;
    if (!id || !p.title || !p.summary) {
      return res.status(400).json({ error: 'Program title and summary are required.' });
    }
    if (!isSafeUrl(p.coverImageUrl ?? '')) {
      return res.status(400).json({ error: 'Invalid cover image URL.' });
    }

    const updated: ProgramItem = {
      id,
      slug: sanitizeText(p.slug, 120) || id,
      indexOrder: Number(p.indexOrder) || 1,
      title: sanitizeText(p.title, 200),
      pillarCategory: sanitizeText(p.pillarCategory, 120) || 'Community Program',
      summary: sanitizeText(p.summary, 600),
      fullDescription: sanitizeText(p.fullDescription, 4000),
      targetCommunities: sanitizeText(p.targetCommunities, 300),
      keyActivities: Array.isArray(p.keyActivities)
        ? p.keyActivities.map((a) => sanitizeText(a, 300)).filter(Boolean)
        : [],
      locationScope: sanitizeText(p.locationScope, 150) || 'Kakuma Refugee Camp, Turkana West',
      coverImageUrl: sanitizeText(p.coverImageUrl, 400),
      isFeatured: Boolean(p.isFeatured),
      isPublished: p.isPublished !== false,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    if (supabaseConfigured && supabaseAdmin) {
      const { error } = await supabaseAdmin.from('programs').upsert({
        id: updated.id,
        slug: updated.slug,
        index_order: updated.indexOrder,
        title: updated.title,
        pillar_category: updated.pillarCategory,
        summary: updated.summary,
        full_description: updated.fullDescription,
        target_communities: updated.targetCommunities,
        key_activities: updated.keyActivities,
        location_scope: updated.locationScope,
        cover_image_url: updated.coverImageUrl,
        is_featured: updated.isFeatured,
        is_published: updated.isPublished,
        updated_at: updated.updatedAt,
      });
      if (error) return res.status(500).json({ error: 'Failed to save program.' });
    } else {
      const idx = memoryStore.programs.findIndex((item) => item.id === id);
      if (idx >= 0) memoryStore.programs[idx] = updated;
      else memoryStore.programs.push(updated);
    }

    return res.json(updated);
  });

  app.post('/api/admin/posts', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const p = req.body as Partial<PostItem>;
    if (!p.title || !p.excerpt || !p.body) {
      return res.status(400).json({ error: 'Title, excerpt, and body are required.' });
    }
    if (!isSafeUrl(p.coverImageUrl ?? '') || !isSafeUrl(p.attachmentUrl ?? '')) {
      return res.status(400).json({ error: 'Media and attachment URLs must be valid.' });
    }

    const post: PostItem = {
      id: sanitizeText(p.id, 80) || `post-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(p.title, 220),
      category: (p.category as PostItem['category']) || 'announcement',
      excerpt: sanitizeText(p.excerpt, 500),
      body: sanitizeText(p.body, 8000),
      authorName: sanitizeText(p.authorName, 120) || 'CDGH Communications Team',
      coverImageUrl: sanitizeText(p.coverImageUrl, 400),
      attachmentUrl: sanitizeText(p.attachmentUrl, 400),
      publishedAt: sanitizeText(p.publishedAt, 20) || new Date().toISOString().slice(0, 10),
      isPublished: p.isPublished !== false,
    };

    if (supabaseConfigured && supabaseAdmin) {
      const { error } = await supabaseAdmin.from('posts').upsert({
        id: post.id,
        title: post.title,
        category: post.category,
        excerpt: post.excerpt,
        body: post.body,
        author_name: post.authorName,
        cover_image_url: post.coverImageUrl,
        attachment_url: post.attachmentUrl,
        published_at: post.publishedAt,
        is_published: post.isPublished,
      });
      if (error) return res.status(500).json({ error: 'Failed to publish post.' });
    } else {
      const idx = memoryStore.posts.findIndex((item) => item.id === post.id);
      if (idx >= 0) memoryStore.posts[idx] = post;
      else memoryStore.posts.unshift(post);
    }

    return res.status(201).json(post);
  });

  app.delete('/api/admin/posts/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const id = sanitizeText(req.params.id, 80);
    if (supabaseConfigured && supabaseAdmin) {
      const { error } = await supabaseAdmin.from('posts').delete().eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed to delete post.' });
    } else {
      memoryStore.posts = memoryStore.posts.filter((p) => p.id !== id);
    }
    return res.json({ deleted: id });
  });

  app.post('/api/admin/media', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const m = req.body as Partial<MediaItem>;
    if (!m.title || !m.mediaUrl || !m.caption) {
      return res.status(400).json({ error: 'Title, caption, and media URL are required.' });
    }
    if (!m.consentVerified) {
      return res.status(400).json({
        error:
          'Safeguarding gate: Confirm informed consent and authorization before publishing media.',
      });
    }
    if (!isSafeUrl(m.mediaUrl, false)) {
      return res.status(400).json({ error: 'Provide a valid http, https, or uploaded media URL.' });
    }

    const item: MediaItem = {
      id: `media-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(m.title, 180),
      caption: sanitizeText(m.caption, 500),
      mediaType: m.mediaType === 'video' ? 'video' : 'photo',
      mediaUrl: sanitizeText(m.mediaUrl, 500),
      programId: sanitizeText(m.programId, 80),
      consentVerified: true,
      isIllustrative: Boolean(m.isIllustrative),
      capturedDate: sanitizeText(m.capturedDate, 20) || new Date().toISOString().slice(0, 10),
    };

    if (supabaseConfigured && supabaseAdmin) {
      const { error } = await supabaseAdmin.from('media_items').insert({
        id: item.id,
        title: item.title,
        caption: item.caption,
        media_type: item.mediaType,
        media_url: item.mediaUrl,
        program_id: item.programId,
        consent_verified: item.consentVerified,
        is_illustrative: item.isIllustrative,
        captured_date: item.capturedDate,
      });
      if (error) return res.status(500).json({ error: 'Failed saving media item.' });
    } else {
      memoryStore.media.unshift(item);
    }

    return res.status(201).json(item);
  });

  app.delete('/api/admin/media/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const id = sanitizeText(req.params.id, 80);
    if (supabaseConfigured && supabaseAdmin) {
      const { error } = await supabaseAdmin.from('media_items').delete().eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed deleting media item.' });
    } else {
      memoryStore.media = memoryStore.media.filter((m) => m.id !== id);
    }
    return res.json({ deleted: id });
  });

  app.post('/api/admin/upload', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      return res.status(400).json({ error: 'Upload a valid JPEG, PNG, or WebP image file.' });
    }
    const mimeType = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength > 4 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image must be 4MB or smaller.' });
    }

    const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
    const fileName = `cdgh-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;

    if (supabaseConfigured && supabaseAdmin) {
      const { error } = await supabaseAdmin.storage
        .from('cdgh-media')
        .upload(fileName, buffer, { contentType: mimeType, upsert: false });
      if (error) {
        return res.status(500).json({ error: 'Failed uploading file to Supabase Storage.' });
      }
      const { data: pub } = supabaseAdmin.storage.from('cdgh-media').getPublicUrl(fileName);
      return res.status(201).json({ url: pub.publicUrl });
    }

    const resolved = path.resolve(uploadsDir, fileName);
    if (!resolved.startsWith(uploadsDir + path.sep)) {
      return res.status(400).json({ error: 'Invalid upload path.' });
    }
    fs.writeFileSync(resolved, buffer);
    return res.status(201).json({ url: `/uploads/${fileName}` });
  });

  app.patch('/api/admin/applications/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const id = sanitizeText(req.params.id, 80);
    const status = req.body?.status as ApplicationStatus;
    const allowed: ApplicationStatus[] = ['new', 'reviewing', 'approved', 'archived'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    const adminNotes = sanitizeText(req.body?.adminNotes, 1000);

    if (supabaseConfigured && supabaseAdmin) {
      const { error } = await supabaseAdmin
        .from('applications')
        .update({ status, admin_notes: adminNotes })
        .eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed updating application.' });
    } else {
      const appItem = memoryStore.applications.find((a) => a.id === id);
      if (appItem) {
        appItem.status = status;
        appItem.adminNotes = adminNotes;
      }
    }
    return res.json({ id, status, adminNotes });
  });

  app.patch('/api/admin/pledges/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const id = sanitizeText(req.params.id, 80);
    const status = req.body?.status as PledgeStatus;
    const allowed: PledgeStatus[] = ['pending', 'verified', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid pledge status.' });
    }
    if (supabaseConfigured && supabaseAdmin) {
      const { error } = await supabaseAdmin
        .from('donation_pledges')
        .update({ status })
        .eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed updating pledge.' });
    } else {
      const pledge = memoryStore.pledges.find((p) => p.id === id);
      if (pledge) pledge.status = status;
    }
    return res.json({ id, status });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CDGH institutional server listening on port ${PORT}`);
  });
}

startServer();
