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
  SiteContentBundle,
} from '../types';

export interface AdminDashboardBundle extends SiteContentBundle {
  allPrograms: ProgramItem[];
  allPosts: PostItem[];
  allMedia: MediaItem[];
  applications: ApplicationRecord[];
  pledges: DonationPledge[];
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string })?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchSiteContent(): Promise<SiteContentBundle> {
  const res = await fetch('/api/content');
  return parseJson<SiteContentBundle>(res);
}

export async function submitApplication(payload: {
  type: ApplicationType;
  applicantName: string;
  organizationName?: string;
  email: string;
  phone?: string;
  country?: string;
  programInterest?: string;
  availabilityOrScope?: string;
  message: string;
}): Promise<{ referenceCode: string; createdAt: string; type: ApplicationType }> {
  const res = await fetch('/api/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function submitPledge(payload: {
  donorName: string;
  donorEmail: string;
  country?: string;
  currency: 'USD' | 'KES';
  amount: number;
  frequency: 'one_time' | 'monthly';
  programId: string;
  programTitle: string;
  paymentMethod: 'mpesa' | 'bank_transfer' | 'external_link';
  transactionRef?: string;
}): Promise<DonationPledge> {
  const res = await fetch('/api/pledges', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson<DonationPledge>(res);
}

export async function fetchPreviewAuthStatus(): Promise<{
  supabaseConfigured: boolean;
  requiresSetup: boolean;
  claimedEmail: string | null;
}> {
  const res = await fetch('/api/auth/preview-status');
  return parseJson(res);
}

export async function setupPreviewAdmin(email: string, password: string): Promise<{ token: string; email: string }> {
  const res = await fetch('/api/auth/preview-setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJson(res);
}

export async function loginPreviewAdmin(email: string, password: string): Promise<{ token: string; email: string }> {
  const res = await fetch('/api/auth/preview-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJson(res);
}

export async function fetchAdminDashboard(token: string): Promise<AdminDashboardBundle> {
  const res = await fetch('/api/admin/dashboard', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJson<AdminDashboardBundle>(res);
}

export async function updateOrgSettings(token: string, settings: OrgSettings): Promise<OrgSettings> {
  const res = await fetch('/api/admin/settings', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(settings),
  });
  return parseJson<OrgSettings>(res);
}

export async function updateLeadership(
  token: string,
  leadership: LeadershipMember[]
): Promise<LeadershipMember[]> {
  const res = await fetch('/api/admin/leadership', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ leadership }),
  });
  return parseJson<LeadershipMember[]>(res);
}

export async function updateImpactMetrics(
  token: string,
  metrics: ImpactMetric[]
): Promise<ImpactMetric[]> {
  const res = await fetch('/api/admin/impact', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ metrics }),
  });
  return parseJson<ImpactMetric[]>(res);
}

export async function saveProgram(token: string, program: ProgramItem): Promise<ProgramItem> {
  const res = await fetch(`/api/admin/programs/${encodeURIComponent(program.id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(program),
  });
  return parseJson<ProgramItem>(res);
}

export async function savePost(token: string, post: Partial<PostItem>): Promise<PostItem> {
  const res = await fetch('/api/admin/posts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(post),
  });
  return parseJson<PostItem>(res);
}

export async function deletePost(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/posts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJson(res);
}

export async function addMediaItem(
  token: string,
  item: Omit<MediaItem, 'id'>
): Promise<MediaItem> {
  const res = await fetch('/api/admin/media', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(item),
  });
  return parseJson<MediaItem>(res);
}

export async function deleteMediaItem(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/media/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJson(res);
}

export async function uploadImageDataUrl(token: string, dataUrl: string): Promise<{ url: string }> {
  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ dataUrl }),
  });
  return parseJson(res);
}

export async function updateApplicationStatus(
  token: string,
  id: string,
  status: ApplicationStatus,
  adminNotes: string
): Promise<void> {
  const res = await fetch(`/api/admin/applications/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status, adminNotes }),
  });
  await parseJson(res);
}

export async function updatePledgeStatus(
  token: string,
  id: string,
  status: PledgeStatus
): Promise<void> {
  const res = await fetch(`/api/admin/pledges/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  await parseJson(res);
}
