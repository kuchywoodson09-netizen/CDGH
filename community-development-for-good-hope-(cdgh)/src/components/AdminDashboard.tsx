import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { SUPABASE_SETUP_SQL } from '../data/supabaseSchema';
import {
  addMediaItem,
  deleteMediaItem,
  deletePost,
  fetchAdminDashboard,
  fetchPreviewAuthStatus,
  loginPreviewAdmin,
  savePost,
  saveProgram,
  setupPreviewAdmin,
  updateApplicationStatus,
  updateImpactMetrics,
  updateLeadership,
  updateOrgSettings,
  updatePledgeStatus,
  uploadImageDataUrl,
  type AdminDashboardBundle,
} from '../lib/api';
import { isClientSupabaseConfigured, supabaseClient } from '../lib/supabase';
import type {
  ApplicationStatus,
  ImpactMetric,
  LeadershipMember,
  OrgSettings,
  PledgeStatus,
  PostCategory,
  PostItem,
  ProgramItem,
} from '../types';
import { SafeImage } from './SafeImage';

type AdminTab =
  | 'overview'
  | 'programs'
  | 'posts'
  | 'media'
  | 'leadership'
  | 'inbox'
  | 'settings';

interface AdminDashboardProps {
  onExitAdmin: () => void;
  onContentChanged: () => Promise<void>;
}

export function AdminDashboard({ onExitAdmin, onContentChanged }: AdminDashboardProps) {
  const [token, setToken] = useState<string>('');
  const [staffEmail, setStaffEmail] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [requiresPreviewSetup, setRequiresPreviewSetup] = useState<boolean>(false);

  // Login / Setup fields
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminDashboardBundle | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Editable sub-states
  const [editingProgram, setEditingProgram] = useState<ProgramItem | null>(null);
  const [programActivitiesText, setProgramActivitiesText] = useState('');

  const [postDraft, setPostDraft] = useState<Partial<PostItem>>({
    title: '',
    category: 'announcement',
    excerpt: '',
    body: '',
    authorName: 'CDGH Communications Team',
    coverImageUrl: '',
    attachmentUrl: '',
    publishedAt: new Date().toISOString().slice(0, 10),
    isPublished: true,
  });

  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaCaption, setMediaCaption] = useState('');
  const [mediaType, setMediaType] = useState<'photo' | 'video'>('photo');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaProgramId, setMediaProgramId] = useState('');
  const [mediaConsentChecked, setMediaConsentChecked] = useState(false);

  const [leadershipDraft, setLeadershipDraft] = useState<LeadershipMember[]>([]);
  const [impactDraft, setImpactDraft] = useState<ImpactMetric[]>([]);
  const [settingsDraft, setSettingsDraft] = useState<OrgSettings | null>(null);

  const [inboxFilter, setInboxFilter] = useState<string>('all');
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    let active = true;
    async function initAuth() {
      try {
        if (isClientSupabaseConfigured && supabaseClient) {
          const { data: sess } = await supabaseClient.auth.getSession();
          if (active && sess.session?.access_token) {
            setToken(sess.session.access_token);
            setStaffEmail(sess.session.user.email || 'CDGH Staff');
          }
        } else {
          const status = await fetchPreviewAuthStatus();
          if (active) {
            setRequiresPreviewSetup(status.requiresSetup);
            if (status.claimedEmail) setEmailInput(status.claimedEmail);
          }
        }
      } catch {
        // Stay on login screen
      } finally {
        if (active) setAuthLoading(false);
      }
    }
    initAuth();
    return () => {
      active = false;
    };
  }, []);

  const loadDashboard = async (activeToken: string) => {
    setLoadingData(true);
    try {
      const bundle = await fetchAdminDashboard(activeToken);
      setData(bundle);
      setLeadershipDraft(bundle.leadership);
      setImpactDraft(bundle.impactMetrics);
      setSettingsDraft(bundle.settings);
      if (!editingProgram && bundle.allPrograms.length > 0) {
        setEditingProgram(bundle.allPrograms[0]);
        setProgramActivitiesText(bundle.allPrograms[0].keyActivities.join('\n'));
      }
    } catch (err: any) {
      setStatusBanner({ type: 'err', text: err?.message || 'Failed loading admin data.' });
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadDashboard(token);
    }
  }, [token]);

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusBanner({ type, text });
    setTimeout(() => {
      setStatusBanner((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isClientSupabaseConfigured && supabaseClient) {
        const { data: res, error } = await supabaseClient.auth.signInWithPassword({
          email: emailInput.trim(),
          password: passwordInput,
        });
        if (error || !res.session) {
          throw new Error(error?.message || 'Invalid Supabase credentials.');
        }
        setToken(res.session.access_token);
        setStaffEmail(res.user?.email || emailInput.trim());
      } else if (requiresPreviewSetup) {
        const res = await setupPreviewAdmin(emailInput.trim(), passwordInput);
        setRequiresPreviewSetup(false);
        setToken(res.token);
        setStaffEmail(res.email);
      } else {
        const res = await loginPreviewAdmin(emailInput.trim(), passwordInput);
        setToken(res.token);
        setStaffEmail(res.email);
      }
      setPasswordInput('');
    } catch (err: any) {
      setAuthError(err?.message || 'Authentication failed.');
    }
  };

  const handleSignOut = async () => {
    if (isClientSupabaseConfigured && supabaseClient) {
      await supabaseClient.auth.signOut();
    }
    setToken('');
    setData(null);
  };

  const handleFileUpload = async (
    file: File,
    onUrl: (url: string) => void
  ) => {
    try {
      const reader = new FileReader();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read selected file.'));
        reader.readAsDataURL(file);
      });
      const res = await uploadImageDataUrl(token, dataUrl);
      onUrl(res.url);
      notify('ok', 'Image uploaded successfully.');
    } catch (err: any) {
      notify('err', err?.message || 'Upload failed.');
    }
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProgram) return;
    try {
      const updated = await saveProgram(token, {
        ...editingProgram,
        keyActivities: programActivitiesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      notify('ok', `Saved "${updated.title}".`);
      await loadDashboard(token);
      await onContentChanged();
    } catch (err: any) {
      notify('err', err?.message || 'Could not save program.');
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await savePost(token, postDraft);
      setPostDraft({
        title: '',
        category: 'announcement',
        excerpt: '',
        body: '',
        authorName: 'CDGH Communications Team',
        coverImageUrl: '',
        attachmentUrl: '',
        publishedAt: new Date().toISOString().slice(0, 10),
        isPublished: true,
      });
      notify('ok', 'Publication saved.');
      await loadDashboard(token);
      await onContentChanged();
    } catch (err: any) {
      notify('err', err?.message || 'Failed publishing update.');
    }
  };

  const handleDeletePost = async (id: string) => {
    try {
      await deletePost(token, id);
      notify('ok', 'Update removed.');
      await loadDashboard(token);
      await onContentChanged();
    } catch (err: any) {
      notify('err', err?.message || 'Failed removing update.');
    }
  };

  const handleAddMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaConsentChecked) {
      notify('err', 'Confirm safeguarding & informed consent before publishing media.');
      return;
    }
    try {
      await addMediaItem(token, {
        title: mediaTitle,
        caption: mediaCaption,
        mediaType,
        mediaUrl,
        programId: mediaProgramId,
        consentVerified: true,
        isIllustrative: false,
        capturedDate: new Date().toISOString().slice(0, 10),
      });
      setMediaTitle('');
      setMediaCaption('');
      setMediaUrl('');
      setMediaConsentChecked(false);
      notify('ok', 'Verified media added to gallery.');
      await loadDashboard(token);
      await onContentChanged();
    } catch (err: any) {
      notify('err', err?.message || 'Failed adding media.');
    }
  };

  const handleDeleteMedia = async (id: string) => {
    try {
      await deleteMediaItem(token, id);
      notify('ok', 'Media item removed.');
      await loadDashboard(token);
      await onContentChanged();
    } catch (err: any) {
      notify('err', err?.message || 'Could not delete media.');
    }
  };

  const handleSaveLeadership = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateLeadership(token, leadershipDraft);
      notify('ok', 'Leadership directory updated.');
      await loadDashboard(token);
      await onContentChanged();
    } catch (err: any) {
      notify('err', err?.message || 'Failed updating leadership.');
    }
  };

  const handleSaveImpact = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateImpactMetrics(token, impactDraft);
      notify('ok', 'Impact metrics updated.');
      await loadDashboard(token);
      await onContentChanged();
    } catch (err: any) {
      notify('err', err?.message || 'Failed updating impact metrics.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    try {
      await updateOrgSettings(token, settingsDraft);
      notify('ok', 'Organization settings saved.');
      await loadDashboard(token);
      await onContentChanged();
    } catch (err: any) {
      notify('err', err?.message || 'Failed saving settings.');
    }
  };

  // Sign-In View
  if (!token) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/Screenshot_2026-12-07_224123_7e8e944f.png"
                alt="CDGH Seal"
                className="w-10 h-10 object-contain rounded-full shrink-0"
              />
              <div>
                <p className="font-display text-lg font-bold text-blue-900">CDGH Staff Portal</p>
                <p className="text-xs text-slate-500">
                  {isClientSupabaseConfigured
                    ? 'Authenticated via Supabase Auth'
                    : requiresPreviewSetup
                      ? 'First-Run Staff Admin Setup'
                      : 'Staff Admin Sign-In'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-900 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </button>
          </div>

          {authLoading ? (
            <p className="py-8 text-sm text-slate-500 text-center">Checking session...</p>
          ) : (
            <form onSubmit={handleSignIn} className="mt-6 space-y-4">
              {requiresPreviewSetup && !isClientSupabaseConfigured && (
                <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-950 leading-relaxed">
                  Create your initial staff admin password to manage content in preview. Connect
                  Supabase Auth secrets anytime in Settings to enable multi-user team logins.
                </div>
              )}

              {authError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {authError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Staff Email *
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="leadership@cdgh-kakuma.org"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                {requiresPreviewSetup && !isClientSupabaseConfigured
                  ? 'Create Admin Account & Enter'
                  : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const navTabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'programs', label: 'Programs', icon: FolderKanban },
    { id: 'posts', label: 'News & Reports', icon: FileText },
    { id: 'media', label: 'Media Gallery', icon: ImageIcon },
    { id: 'leadership', label: 'Leadership & Impact', icon: Users },
    { id: 'inbox', label: 'Applications & Pledges', icon: Inbox },
    { id: 'settings', label: 'Settings & Launch', icon: Settings },
  ];

  const filteredApps = (data?.applications || []).filter((a) =>
    inboxFilter === 'all' ? true : a.type === inboxFilter
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/assets/aistudio/Screenshot_2026-12-07_224123_7e8e944f.png"
              alt="CDGH Seal"
              className="w-8 h-8 object-contain rounded-full shrink-0"
            />
            <div className="min-w-0">
              <p className="font-display text-base font-bold text-blue-900">CDGH Admin</p>
              <p className="text-xs text-slate-500 truncate max-w-[140px]">{staffEmail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onExitAdmin}
            className="lg:hidden text-xs font-medium text-blue-900 hover:underline cursor-pointer"
          >
            Public Site
          </button>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4">
          <div className="text-sm text-slate-600 truncate">
            <span className="font-medium text-slate-900">CDGH Workspace</span>
            <span className="mx-2 text-slate-300">/</span>
            <span className="capitalize">{activeTab}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onExitAdmin}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View Public Site</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="p-6 max-w-5xl w-full space-y-6">
          {statusBanner && (
            <div
              role="status"
              className={`p-3.5 rounded-lg border text-xs font-medium ${
                statusBanner.type === 'ok'
                  ? 'bg-blue-50 border-blue-200 text-blue-900'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {statusBanner.text}
            </div>
          )}

          {loadingData || !data ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              Loading organizational workspace...
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <p className="text-xs text-slate-500">Active Programs</p>
                      <p className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-900">
                        {data.allPrograms.length}
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <p className="text-xs text-slate-500">Published Updates &amp; Reports</p>
                      <p className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-900">
                        {data.allPosts.length}
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <p className="text-xs text-slate-500">Gallery Items</p>
                      <p className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-900">
                        {data.allMedia.length}
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <p className="text-xs text-slate-500">Partner / Volunteer Inquiries</p>
                      <p className="mt-2 font-mono tabular-nums text-2xl font-semibold text-blue-900">
                        {data.applications.length}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      Pre-Launch Governance &amp; Profile Checklist
                    </h2>
                    <ul className="space-y-3 text-sm text-slate-600">
                      <li className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
                        <span>
                          <strong className="text-slate-900">1. Verify Leadership Roster:</strong>{' '}
                          Confirm whether Kalulu Ibrahim&apos;s duplicate Secretary listing should be
                          updated with an additional officer.
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab('leadership')}
                          className="text-xs font-semibold text-blue-900 hover:underline shrink-0 cursor-pointer"
                        >
                          Edit Roster
                        </button>
                      </li>
                      <li className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
                        <span>
                          <strong className="text-slate-900">2. Enter Verified Impact Counts:</strong>{' '}
                          Replace &quot;Pending Audit&quot; placeholders once baseline beneficiary
                          numbers are compiled.
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab('leadership')}
                          className="text-xs font-semibold text-blue-900 hover:underline shrink-0 cursor-pointer"
                        >
                          Update Metrics
                        </button>
                      </li>
                      <li className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
                        <span>
                          <strong className="text-slate-900">3. Upload Consented Field Photos:</strong>{' '}
                          Swap illustrative launch visuals with verified community activity photos.
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab('media')}
                          className="text-xs font-semibold text-blue-900 hover:underline shrink-0 cursor-pointer"
                        >
                          Manage Media
                        </button>
                      </li>
                      <li className="flex items-start justify-between gap-4">
                        <span>
                          <strong className="text-slate-900">4. Financial Donation Gate:</strong>{' '}
                          Currently{' '}
                          <strong className="font-mono">
                            {data.settings.donationsEnabled ? 'ACTIVE' : 'PAUSED'}
                          </strong>{' '}
                          until CDGH approves formal banking/M-Pesa documentation.
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab('settings')}
                          className="text-xs font-semibold text-blue-900 hover:underline shrink-0 cursor-pointer"
                        >
                          Configure
                        </button>
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {/* PROGRAMS TAB */}
              {activeTab === 'programs' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-1.5 h-fit">
                    <p className="px-2 py-1 text-xs font-semibold text-slate-500">
                      Select Program to Edit
                    </p>
                    {data.allPrograms.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setEditingProgram(p);
                          setProgramActivitiesText(p.keyActivities.join('\n'));
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          editingProgram?.id === p.id
                            ? 'bg-blue-900 text-white'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="font-mono mr-1.5">
                          {String(p.indexOrder).padStart(2, '0')}.
                        </span>
                        {p.title}
                      </button>
                    ))}
                  </div>

                  {editingProgram && (
                    <form
                      onSubmit={handleSaveProgram}
                      className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                    >
                      <h2 className="font-display text-lg font-semibold text-slate-900">
                        Edit Program Dossier
                      </h2>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Program Title
                          </label>
                          <input
                            type="text"
                            required
                            value={editingProgram.title}
                            onChange={(e) =>
                              setEditingProgram({ ...editingProgram, title: e.target.value })
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Thematic Pillar
                          </label>
                          <input
                            type="text"
                            required
                            value={editingProgram.pillarCategory}
                            onChange={(e) =>
                              setEditingProgram({
                                ...editingProgram,
                                pillarCategory: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Short Summary
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={editingProgram.summary}
                          onChange={(e) =>
                            setEditingProgram({ ...editingProgram, summary: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Full Program Description
                        </label>
                        <textarea
                          rows={4}
                          required
                          value={editingProgram.fullDescription}
                          onChange={(e) =>
                            setEditingProgram({
                              ...editingProgram,
                              fullDescription: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Target Communities
                          </label>
                          <input
                            type="text"
                            value={editingProgram.targetCommunities}
                            onChange={(e) =>
                              setEditingProgram({
                                ...editingProgram,
                                targetCommunities: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Location Scope
                          </label>
                          <input
                            type="text"
                            value={editingProgram.locationScope}
                            onChange={(e) =>
                              setEditingProgram({
                                ...editingProgram,
                                locationScope: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Key Activities (One per line)
                        </label>
                        <textarea
                          rows={3}
                          value={programActivitiesText}
                          onChange={(e) => setProgramActivitiesText(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Cover Photo URL or Upload
                        </label>
                        <div className="flex flex-wrap items-center gap-3">
                          <input
                            type="text"
                            value={editingProgram.coverImageUrl}
                            onChange={(e) =>
                              setEditingProgram({
                                ...editingProgram,
                                coverImageUrl: e.target.value,
                              })
                            }
                            placeholder="https://... or upload an image"
                            className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-slate-300 rounded-lg"
                          />
                          <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-900 bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload Photo</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleFileUpload(file, (url) =>
                                    setEditingProgram({ ...editingProgram, coverImageUrl: url })
                                  );
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 pt-2">
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={editingProgram.isPublished}
                            onChange={(e) =>
                              setEditingProgram({
                                ...editingProgram,
                                isPublished: e.target.checked,
                              })
                            }
                          />
                          <span>Published on website</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 cursor-pointer"
                      >
                        Save Program Changes
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* NEWS & REPORTS TAB */}
              {activeTab === 'posts' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleSavePost}
                    className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
                  >
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      Publish News, Report, Event or Story
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Category
                        </label>
                        <select
                          value={postDraft.category}
                          onChange={(e) =>
                            setPostDraft({
                              ...postDraft,
                              category: e.target.value as PostCategory,
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="announcement">Announcement</option>
                          <option value="activity">Community Activity</option>
                          <option value="report">Report / Publication</option>
                          <option value="story">Success Story</option>
                          <option value="opportunity">Opportunity</option>
                          <option value="event">Event</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Publish Date
                        </label>
                        <input
                          type="date"
                          value={postDraft.publishedAt}
                          onChange={(e) =>
                            setPostDraft({ ...postDraft, publishedAt: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={postDraft.title || ''}
                        onChange={(e) => setPostDraft({ ...postDraft, title: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Short Excerpt *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={postDraft.excerpt || ''}
                        onChange={(e) => setPostDraft({ ...postDraft, excerpt: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Full Article / Report Summary *
                      </label>
                      <textarea
                        rows={5}
                        required
                        value={postDraft.body || ''}
                        onChange={(e) => setPostDraft({ ...postDraft, body: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Author / Desk
                        </label>
                        <input
                          type="text"
                          value={postDraft.authorName || ''}
                          onChange={(e) =>
                            setPostDraft({ ...postDraft, authorName: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Report PDF URL (Optional)
                        </label>
                        <input
                          type="url"
                          value={postDraft.attachmentUrl || ''}
                          onChange={(e) =>
                            setPostDraft({ ...postDraft, attachmentUrl: e.target.value })
                          }
                          placeholder="https://..."
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 cursor-pointer"
                    >
                      Publish Update
                    </button>
                  </form>

                  <div className="lg:col-span-6 space-y-3">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      Published Items ({data.allPosts.length})
                    </h3>
                    {data.allPosts.map((post) => (
                      <div
                        key={post.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-4"
                      >
                        <div>
                          <p className="text-xs text-slate-500 capitalize font-mono">
                            {post.category} · {post.publishedAt}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-900">{post.title}</p>
                          <p className="mt-1 text-xs text-slate-600 line-clamp-2">{post.excerpt}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePost(post.id)}
                          aria-label={`Delete ${post.title}`}
                          className="p-2 text-slate-400 hover:text-red-700 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* MEDIA GALLERY TAB */}
              {activeTab === 'media' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleAddMedia}
                    className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
                  >
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      Add Consented Photo or Video
                    </h2>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={mediaTitle}
                        onChange={(e) => setMediaTitle(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Media Type
                        </label>
                        <select
                          value={mediaType}
                          onChange={(e) => setMediaType(e.target.value as 'photo' | 'video')}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="photo">Photograph</option>
                          <option value="video">Video Link</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Program Tag
                        </label>
                        <select
                          value={mediaProgramId}
                          onChange={(e) => setMediaProgramId(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="">General CDGH</option>
                          {data.allPrograms.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Media URL or Upload Image *
                      </label>
                      <div className="flex flex-col gap-2">
                        <input
                          type="text"
                          required
                          value={mediaUrl}
                          onChange={(e) => setMediaUrl(e.target.value)}
                          placeholder={
                            mediaType === 'video' ? 'https://youtube.com/...' : 'https://... or upload'
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                        {mediaType === 'photo' && (
                          <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-900 bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload Photo File</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleFileUpload(file, setMediaUrl);
                              }}
                            />
                          </label>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Caption &amp; Context *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={mediaCaption}
                        onChange={(e) => setMediaCaption(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>

                    {/* Mandatory Safeguarding Consent Gate */}
                    <label className="flex items-start gap-2.5 p-3 rounded-lg bg-orange-50 border border-orange-200 text-xs text-orange-950 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mediaConsentChecked}
                        onChange={(e) => setMediaConsentChecked(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        <strong>Safeguarding &amp; Informed Consent Confirmed:</strong> I confirm
                        informed consent has been documented for all individuals depicted (including
                        guardian consent for minors) and publication complies with CDGH safeguarding
                        standards.
                      </span>
                    </label>

                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 cursor-pointer"
                    >
                      Publish to Gallery
                    </button>
                  </form>

                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 h-fit">
                    {data.allMedia.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                      >
                        {item.mediaType === 'photo' && (
                          <div className="aspect-[16/10] bg-slate-100 border-b border-slate-200">
                            <SafeImage
                              src={item.mediaUrl}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-4 flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-mono text-slate-500">
                              {item.capturedDate} · {item.isIllustrative ? 'Illustrative' : 'Verified'}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">{item.title}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteMedia(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="p-1.5 text-slate-400 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* LEADERSHIP & IMPACT TAB */}
              {activeTab === 'leadership' && (
                <div className="space-y-8">
                  <form
                    onSubmit={handleSaveLeadership}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="font-display text-lg font-semibold text-slate-900">
                          Leadership &amp; Governance Directory
                        </h2>
                        <p className="text-xs text-slate-500">
                          Update officer titles (including confirming Kalulu Ibrahim&apos;s role) or
                          add leadership team members.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setLeadershipDraft((prev) => [
                            ...prev,
                            {
                              id: `lead-${Date.now()}`,
                              fullName: '',
                              roleTitle: '',
                              bio: '',
                              photoUrl: '',
                              displayOrder: prev.length + 1,
                              verificationNote: '',
                            },
                          ])
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-900 bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Member</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {leadershipDraft.map((m, idx) => (
                        <div
                          key={m.id}
                          className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-3"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="text"
                              required
                              placeholder="Full Name"
                              value={m.fullName}
                              onChange={(e) => {
                                const copy = [...leadershipDraft];
                                copy[idx] = { ...m, fullName: e.target.value };
                                setLeadershipDraft(copy);
                              }}
                              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                            />
                            <input
                              type="text"
                              required
                              placeholder="Role / Title"
                              value={m.roleTitle}
                              onChange={(e) => {
                                const copy = [...leadershipDraft];
                                copy[idx] = { ...m, roleTitle: e.target.value };
                                setLeadershipDraft(copy);
                              }}
                              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                            />
                          </div>
                          <textarea
                            rows={2}
                            placeholder="Brief governance biography"
                            value={m.bio}
                            onChange={(e) => {
                              const copy = [...leadershipDraft];
                              copy[idx] = { ...m, bio: e.target.value };
                              setLeadershipDraft(copy);
                            }}
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                          />
                          <input
                            type="text"
                            placeholder="Verification note (optional)"
                            value={m.verificationNote || ''}
                            onChange={(e) => {
                              const copy = [...leadershipDraft];
                              copy[idx] = { ...m, verificationNote: e.target.value };
                              setLeadershipDraft(copy);
                            }}
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                          />
                        </div>
                      ))}
                    </div>

                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 cursor-pointer"
                    >
                      Save Leadership Roster
                    </button>
                  </form>

                  <form
                    onSubmit={handleSaveImpact}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
                  >
                    <div>
                      <h2 className="font-display text-lg font-semibold text-slate-900">
                        Verified Impact Metrics
                      </h2>
                      <p className="text-xs text-slate-500">
                        Leave the value empty for items awaiting compilation—the public site will
                        show &quot;Pending Audit&quot; rather than fabricating numbers.
                      </p>
                    </div>

                    <div className="space-y-4">
                      {impactDraft.map((metric, idx) => (
                        <div
                          key={metric.id}
                          className="p-4 border border-slate-200 rounded-lg bg-slate-50 grid grid-cols-1 sm:grid-cols-4 gap-3"
                        >
                          <input
                            type="text"
                            value={metric.label}
                            onChange={(e) => {
                              const copy = [...impactDraft];
                              copy[idx] = { ...metric, label: e.target.value };
                              setImpactDraft(copy);
                            }}
                            placeholder="Metric label"
                            className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                          />
                          <input
                            type="text"
                            value={metric.valueText}
                            onChange={(e) => {
                              const copy = [...impactDraft];
                              copy[idx] = { ...metric, valueText: e.target.value };
                              setImpactDraft(copy);
                            }}
                            placeholder="Verified value (or leave blank)"
                            className="px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                          />
                          <select
                            value={metric.statusLabel}
                            onChange={(e) => {
                              const copy = [...impactDraft];
                              copy[idx] = {
                                ...metric,
                                statusLabel: e.target.value as ImpactMetric['statusLabel'],
                              };
                              setImpactDraft(copy);
                            }}
                            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                          >
                            <option value="Pending Verified Reporting">
                              Pending Verified Reporting
                            </option>
                            <option value="Verified Field Data">Verified Field Data</option>
                            <option value="Verified from Profile">Verified from Profile</option>
                          </select>
                          <input
                            type="text"
                            value={metric.reportingPeriod}
                            onChange={(e) => {
                              const copy = [...impactDraft];
                              copy[idx] = { ...metric, reportingPeriod: e.target.value };
                              setImpactDraft(copy);
                            }}
                            placeholder="Period (e.g., 2026 Q4)"
                            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                          />
                        </div>
                      ))}
                    </div>

                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 cursor-pointer"
                    >
                      Save Impact Metrics
                    </button>
                  </form>
                </div>
              )}

              {/* APPLICATIONS & PLEDGES INBOX TAB */}
              {activeTab === 'inbox' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <h2 className="font-display text-lg font-semibold text-slate-900">
                        Partnership, Volunteer &amp; Contact Applications
                      </h2>
                      <div className="flex gap-1.5 bg-slate-100 p-1 rounded-lg">
                        {['all', 'partnership', 'volunteer', 'sponsorship', 'contact'].map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setInboxFilter(f)}
                            className={`px-2.5 py-1 text-xs font-medium rounded capitalize cursor-pointer ${
                              inboxFilter === f ? 'bg-white text-blue-900 shadow-xs' : 'text-slate-600'
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredApps.length === 0 ? (
                      <p className="py-6 text-sm text-slate-500 text-center">
                        No applications received in this category yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {filteredApps.map((app) => (
                          <div
                            key={app.id}
                            className="p-4 border border-slate-200 rounded-lg space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="text-xs font-mono text-slate-500">
                                <span className="font-semibold text-blue-900">
                                  {app.referenceCode}
                                </span>{' '}
                                · <span className="uppercase">{app.type}</span> ·{' '}
                                {app.createdAt.slice(0, 10)}
                              </div>
                              <select
                                value={app.status}
                                onChange={async (e) => {
                                  await updateApplicationStatus(
                                    token,
                                    app.id,
                                    e.target.value as ApplicationStatus,
                                    app.adminNotes
                                  );
                                  await loadDashboard(token);
                                  notify('ok', `Updated ${app.referenceCode}.`);
                                }}
                                className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-white"
                              >
                                <option value="new">New</option>
                                <option value="reviewing">Reviewing</option>
                                <option value="approved">Approved</option>
                                <option value="archived">Archived</option>
                              </select>
                            </div>
                            <p className="text-sm font-semibold text-slate-900">
                              {app.applicantName}
                              {app.organizationName ? ` — ${app.organizationName}` : ''}
                            </p>
                            <p className="text-xs text-slate-600 font-mono">
                              {app.email} {app.phone ? `· ${app.phone}` : ''}{' '}
                              {app.country ? `· ${app.country}` : ''}
                            </p>
                            {app.programInterest && (
                              <p className="text-xs text-blue-900">
                                Focus: {app.programInterest} ({app.availabilityOrScope})
                              </p>
                            )}
                            <p className="text-sm text-slate-700 pt-1">{app.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Donation Pledges Ledger */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h3 className="font-display text-lg font-semibold text-slate-900">
                      Donation Pledges Ledger ({data.pledges.length})
                    </h3>
                    {data.pledges.length === 0 ? (
                      <p className="text-sm text-slate-500">No donation pledges logged yet.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-500">
                              <th className="py-2 pr-4">Reference</th>
                              <th className="py-2 pr-4">Donor</th>
                              <th className="py-2 pr-4">Amount</th>
                              <th className="py-2 pr-4">Method</th>
                              <th className="py-2">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.pledges.map((plg) => (
                              <tr key={plg.id} className="border-b border-slate-100">
                                <td className="py-2.5 pr-4 font-mono">{plg.referenceCode}</td>
                                <td className="py-2.5 pr-4">
                                  {plg.donorName} ({plg.donorEmail})
                                </td>
                                <td className="py-2.5 pr-4 font-mono tabular-nums font-semibold">
                                  {plg.currency} {plg.amount.toLocaleString()}
                                </td>
                                <td className="py-2.5 pr-4 uppercase">{plg.paymentMethod}</td>
                                <td className="py-2.5">
                                  <select
                                    value={plg.status}
                                    onChange={async (e) => {
                                      await updatePledgeStatus(
                                        token,
                                        plg.id,
                                        e.target.value as PledgeStatus
                                      );
                                      await loadDashboard(token);
                                      notify('ok', `Updated pledge ${plg.referenceCode}.`);
                                    }}
                                    className="px-2 py-1 border border-slate-300 rounded bg-white"
                                  >
                                    <option value="pending">Pending</option>
                                    <option value="verified">Verified</option>
                                    <option value="cancelled">Cancelled</option>
                                  </select>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SETTINGS & LAUNCH GUIDE TAB */}
              {activeTab === 'settings' && settingsDraft && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleSaveSettings}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
                  >
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      Organizational Status, Contact &amp; Donation Settings
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Contact Email
                        </label>
                        <input
                          type="email"
                          value={settingsDraft.contactEmail}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          WhatsApp Number
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.whatsappNumber}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Registration &amp; DICB Collaboration Disclosure
                      </label>
                      <textarea
                        rows={3}
                        value={settingsDraft.registrationDetail}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, registrationDetail: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>

                    {/* Donation Gate */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                      <label className="flex items-start gap-2.5 text-sm font-medium text-slate-900 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settingsDraft.donationsEnabled}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              donationsEnabled: e.target.checked,
                            })
                          }
                          className="mt-1"
                        />
                        <span>
                          Enable Public Donation Pledge Channels (Keep unchecked until formal
                          M-Pesa / Bank arrangements and documentation are approved)
                        </span>
                      </label>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block font-medium text-slate-700 mb-1">
                            M-Pesa Paybill / Till
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.mpesaPaybill}
                            onChange={(e) =>
                              setSettingsDraft({ ...settingsDraft, mpesaPaybill: e.target.value })
                            }
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label className="block font-medium text-slate-700 mb-1">
                            M-Pesa Account Ref
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.mpesaAccount}
                            onChange={(e) =>
                              setSettingsDraft({ ...settingsDraft, mpesaAccount: e.target.value })
                            }
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label className="block font-medium text-slate-700 mb-1">
                            Bank Name
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.bankName}
                            onChange={(e) =>
                              setSettingsDraft({ ...settingsDraft, bankName: e.target.value })
                            }
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block font-medium text-slate-700 mb-1">
                            Bank Account Number &amp; SWIFT
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.bankAccountNumber}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                bankAccountNumber: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 cursor-pointer"
                    >
                      Save Organization Settings
                    </button>
                  </form>

                  {/* Supabase, Resend & Domain Launch Guide */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-slate-900">
                          Supabase, Resend, Analytics &amp; Domain Launch Guide
                        </h3>
                        <p className="text-xs text-slate-500">
                          Environment integrations ready for Google Cloud Run deployment.
                        </p>
                      </div>
                      <ShieldCheck className="w-5 h-5 text-blue-900 shrink-0" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <p className="font-semibold text-slate-900">Supabase (DB, Auth, Storage)</p>
                        <p className="mt-1 font-mono text-slate-600">
                          {data.capabilities.supabaseConfigured ? 'Connected' : 'Pending Secrets'}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <p className="font-semibold text-slate-900">Resend Email Alerts</p>
                        <p className="mt-1 font-mono text-slate-600">
                          {data.capabilities.resendConfigured ? 'Configured' : 'Pending API Key'}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <p className="font-semibold text-slate-900">Google Analytics</p>
                        <p className="mt-1 font-mono text-slate-600">
                          {data.capabilities.gaMeasurementId || 'Pending Measurement ID'}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-semibold text-slate-900">
                          Supabase SQL Schema Script (Run once in Supabase SQL Editor)
                        </p>
                        <button
                          type="button"
                          onClick={async () => {
                            await navigator.clipboard.writeText(SUPABASE_SETUP_SQL).catch(() => {});
                            setCopiedSql(true);
                            setTimeout(() => setCopiedSql(false), 2000);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900 hover:underline cursor-pointer"
                        >
                          {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedSql ? 'Copied SQL' : 'Copy SQL'}</span>
                        </button>
                      </div>
                      <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto max-h-48">
                        {SUPABASE_SETUP_SQL}
                      </pre>
                    </div>

                    <div className="pt-3 border-t border-slate-200 text-xs text-slate-600 space-y-1.5">
                      <p className="font-semibold text-slate-900">
                        Domain Name &amp; Hosting Checklist (for CDGH Leadership)
                      </p>
                      <p>1. Register a credible NGO domain (e.g., cdgh-kakuma.org or cdgh.or.ke).</p>
                      <p>2. Point DNS CNAME / A records to your Google Cloud Run custom domain mapping.</p>
                      <p>3. Add Supabase, Resend, and Google Analytics secrets in deployment settings.</p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
