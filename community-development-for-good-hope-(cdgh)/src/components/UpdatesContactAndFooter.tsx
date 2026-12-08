import { useMemo, useState } from 'react';
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react';
import { submitApplication } from '../lib/api';
import type { OrgSettings, PostCategory, PostItem } from '../types';
import { SafeImage } from './SafeImage';

interface UpdatesContactAndFooterProps {
  settings: OrgSettings;
  posts: PostItem[];
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
  showSafeguardingModal: boolean;
  onCloseSafeguardingModal: () => void;
  onOpenSafeguardingModal: () => void;
}

const POST_FILTERS: { id: 'all' | PostCategory; label: string }[] = [
  { id: 'all', label: 'All Updates' },
  { id: 'announcement', label: 'Announcements' },
  { id: 'activity', label: 'Activities' },
  { id: 'opportunity', label: 'Opportunities' },
  { id: 'report', label: 'Reports' },
  { id: 'story', label: 'Stories' },
  { id: 'event', label: 'Events' },
];

export function UpdatesContactAndFooter({
  settings,
  posts,
  onNavigate,
  onOpenAdmin,
  showSafeguardingModal,
  onCloseSafeguardingModal,
  onOpenSafeguardingModal,
}: UpdatesContactAndFooterProps) {
  const [filter, setFilter] = useState<'all' | PostCategory>('all');
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);

  // Contact form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [contactError, setContactError] = useState('');
  const [contactRef, setContactRef] = useState('');

  const visiblePosts = useMemo(() => {
    if (filter === 'all') return posts;
    return posts.filter((p) => p.category === filter);
  }, [posts, filter]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    setContactRef('');
    setSending(true);
    try {
      const res = await submitApplication({
        type: 'contact',
        applicantName: name,
        email,
        phone,
        message: msg,
      });
      setContactRef(res.referenceCode);
      setName('');
      setEmail('');
      setPhone('');
      setMsg('');
    } catch (err: any) {
      setContactError(err?.message || 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  const whatsappDigits = settings.whatsappNumber.replace(/[^0-9]/g, '');

  return (
    <>
      {/* 06. NEWS & UPDATES */}
      <section id="updates" className="bg-slate-50 border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-orange-700">06. News &amp; Updates</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900">
                Announcements, community activities &amp; opportunities
              </h2>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-lg w-fit max-w-full overflow-x-auto">
            {POST_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === f.id
                    ? 'bg-blue-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {visiblePosts.length === 0 ? (
            <div className="mt-8 bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-sm text-slate-600">No updates published in this category yet.</p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visiblePosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  {post.coverImageUrl && (
                    <div className="aspect-[16/10] bg-slate-100 border-b border-slate-200 overflow-hidden">
                      <SafeImage
                        src={post.coverImageUrl}
                        alt={post.title}
                        className="w-full h-full object-cover"
                        fallbackTitle={post.title}
                      />
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-xs text-slate-500 capitalize">
                      <span>{post.category}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{post.publishedAt}</span>
                    </p>
                    <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                      {post.excerpt}
                    </p>
                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500 truncate">{post.authorName}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedPost(post)}
                        className="text-sm font-semibold text-blue-900 hover:text-orange-700 cursor-pointer shrink-0"
                      >
                        Read More
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 07. CONTACT US */}
      <section id="contact" className="bg-white border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-medium text-orange-700">07. Contact Us</p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-slate-900">
                  Connect directly with CDGH in Kakuma
                </h2>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Reach our leadership and communications desk for institutional inquiries,
                  community referrals, media verification, or general correspondence.
                </p>
              </div>

              <dl className="space-y-4 pt-4 border-t border-slate-200 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-blue-900 mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-900">Location</dt>
                    <dd className="text-slate-600">{settings.location}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-blue-900 mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-900">Official Email</dt>
                    <dd>
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="text-blue-900 hover:underline font-mono text-xs"
                      >
                        {settings.contactEmail}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-blue-900 mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-900">Telephone</dt>
                    <dd className="text-slate-600 font-mono text-xs">{settings.phoneNumber}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageCircle className="w-4 h-4 text-blue-900 mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-900">WhatsApp Desk</dt>
                    <dd>
                      <a
                        href={`https://wa.me/${whatsappDigits}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-900 hover:underline font-mono text-xs"
                      >
                        <span>{settings.whatsappNumber}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="pt-4 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-900 mb-2">Social Channels</p>
                <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-600">
                  {settings.socialLinks.facebook && (
                    <a
                      href={settings.socialLinks.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-blue-900 hover:underline"
                    >
                      Facebook
                    </a>
                  )}
                  {settings.socialLinks.linkedin && (
                    <a
                      href={settings.socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-blue-900 hover:underline"
                    >
                      LinkedIn
                    </a>
                  )}
                  {settings.socialLinks.x && (
                    <a
                      href={settings.socialLinks.x}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-blue-900 hover:underline"
                    >
                      X / Twitter
                    </a>
                  )}
                  {settings.socialLinks.youtube && (
                    <a
                      href={settings.socialLinks.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-blue-900 hover:underline"
                    >
                      YouTube
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8">
              <h3 className="font-display text-xl font-semibold text-slate-900">
                Send a Message to CDGH
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Messages are logged securely and routed to CDGH communications staff.
              </p>

              {contactError && (
                <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {contactError}
                </div>
              )}

              {contactRef && (
                <div className="mt-4 p-4 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900">
                  Message received. Reference ID:{' '}
                  <strong className="font-mono">{contactRef}</strong>
                </div>
              )}

              <form onSubmit={handleContactSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Phone or WhatsApp (Optional)
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
                >
                  {sending ? 'Sending Message...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/Screenshot_2026-12-07_224123_7e8e944f.png"
                  alt="CDGH Official Logo"
                  className="w-11 h-11 rounded-full bg-white p-0.5 object-contain shrink-0"
                />
                <p className="font-display text-lg font-bold text-white">{settings.orgName}</p>
              </div>
              <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                {settings.tagline} · {settings.location}
              </p>
              <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                {settings.registrationStatusSummary}
              </p>
            </div>

            <div className="md:col-span-4 space-y-2 text-sm">
              <p className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
                Navigation
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button type="button" onClick={() => onNavigate('about')} className="text-left hover:text-white cursor-pointer">
                  About Us
                </button>
                <button type="button" onClick={() => onNavigate('programs')} className="text-left hover:text-white cursor-pointer">
                  Our Programs
                </button>
                <button type="button" onClick={() => onNavigate('impact')} className="text-left hover:text-white cursor-pointer">
                  Our Impact
                </button>
                <button type="button" onClick={() => onNavigate('get-involved')} className="text-left hover:text-white cursor-pointer">
                  Partnership Hub
                </button>
                <button type="button" onClick={() => onNavigate('updates')} className="text-left hover:text-white cursor-pointer">
                  News &amp; Updates
                </button>
                <button type="button" onClick={() => onNavigate('contact')} className="text-left hover:text-white cursor-pointer">
                  Contact Us
                </button>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3 text-xs">
              <p className="font-semibold text-white uppercase tracking-wider">
                Governance &amp; Staff
              </p>
              <div className="flex flex-col items-start gap-2.5">
                <button
                  type="button"
                  onClick={onOpenSafeguardingModal}
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-orange-400" />
                  <span>Safeguarding &amp; Consent Policy</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="px-3 py-1.5 rounded-md border border-slate-700 text-slate-200 hover:border-slate-500 hover:text-white transition-colors cursor-pointer"
                >
                  Staff Admin Portal
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} Community Development For Good Hope (CDGH). All rights reserved.</p>
            <p>Kakuma Refugee Camp, Turkana West, Kenya</p>
          </div>
        </div>
      </footer>

      {/* Post Reader Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 capitalize">
                  {selectedPost.category} · {selectedPost.publishedAt}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-slate-900">
                  {selectedPost.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">By {selectedPost.authorName}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                aria-label="Close article"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedPost.coverImageUrl && (
              <div className="mt-5 aspect-[16/9] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                <SafeImage
                  src={selectedPost.coverImageUrl}
                  alt={selectedPost.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="mt-6 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {selectedPost.body}
            </div>
          </div>
        </div>
      )}

      {/* Safeguarding, Privacy & Consent Policy Modal */}
      {showSafeguardingModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="safeguarding-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-semibold text-orange-700">
                  Institutional Safeguarding Standard
                </p>
                <h3 id="safeguarding-title" className="mt-1 font-display text-2xl font-semibold text-slate-900">
                  Child Protection, Privacy &amp; Informed Consent Policy
                </h3>
              </div>
              <button
                type="button"
                onClick={onCloseSafeguardingModal}
                aria-label="Close safeguarding policy"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                Because Community Development For Good Hope (CDGH) serves orphaned and vulnerable
                children, widows, youth, and persons with disabilities in Kakuma Refugee Camp and
                Turkana West, safeguarding is a non-negotiable operational commitment.
              </p>
              <div>
                <h4 className="font-semibold text-slate-900">1. Zero-Tolerance Child Protection</h4>
                <p className="mt-1">
                  All staff, volunteers, and visiting partners must uphold dignity and safety for
                  every child. Unsupervised access or exploitative conduct is strictly prohibited.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">2. Informed Media &amp; Story Consent</h4>
                <p className="mt-1">
                  No photograph, video, or personal testimony of community members—especially
                  minors—may be published without documented informed consent from the individual or
                  legal guardian. Illustrative launch visuals are explicitly labeled until replaced
                  with consented CDGH documentation.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">3. Data Minimization &amp; Privacy</h4>
                <p className="mt-1">
                  Applicant, volunteer, and donor contact records are accessible only to authorized
                  CDGH leadership and are never sold or shared publicly.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 text-xs text-slate-500">
                To report a safeguarding concern or request media removal, contact CDGH leadership
                directly at <span className="font-mono text-slate-800">{settings.contactEmail}</span>.
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
