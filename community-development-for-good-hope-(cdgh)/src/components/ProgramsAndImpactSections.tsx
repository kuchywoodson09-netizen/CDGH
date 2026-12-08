import { useMemo, useState } from 'react';
import { ArrowUpRight, FileText, PlayCircle, ShieldCheck, X } from 'lucide-react';
import type { ImpactMetric, MediaItem, PostItem, ProgramItem } from '../types';
import { SafeImage } from './SafeImage';

interface ProgramsAndImpactProps {
  programs: ProgramItem[];
  impactMetrics: ImpactMetric[];
  posts: PostItem[];
  media: MediaItem[];
  onSelectProgramForAction: (program: ProgramItem, mode: 'partnership' | 'volunteer') => void;
}

export function ProgramsAndImpactSections({
  programs,
  impactMetrics,
  posts,
  media,
  onSelectProgramForAction,
}: ProgramsAndImpactProps) {
  const [selectedPillar, setSelectedPillar] = useState<string>('All');
  const [activeProgram, setActiveProgram] = useState<ProgramItem | null>(null);
  const [activeMedia, setActiveMedia] = useState<MediaItem | null>(null);
  const [activeReport, setActiveReport] = useState<PostItem | null>(null);

  const pillars = useMemo(() => {
    const unique = Array.from(new Set(programs.map((p) => p.pillarCategory)));
    return ['All', ...unique];
  }, [programs]);

  const filteredPrograms = useMemo(() => {
    if (selectedPillar === 'All') return programs;
    return programs.filter((p) => p.pillarCategory === selectedPillar);
  }, [programs, selectedPillar]);

  const reportsAndStories = useMemo(
    () => posts.filter((p) => p.category === 'report' || p.category === 'story'),
    [posts]
  );

  return (
    <>
      {/* 03. OUR PROGRAMS */}
      <section id="programs" className="bg-white border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-orange-700">03. Our Programs</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900">
                Eight community-led initiatives across seven thematic pillars
              </h2>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                Select any program to review its target communities, operational activities in
                Kakuma, and direct partnership or volunteer pathways.
              </p>
            </div>
          </div>

          {/* Interactive Filter Bar */}
          <div className="mt-6 flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-lg w-fit max-w-full overflow-x-auto">
            {pillars.map((pillar) => (
              <button
                key={pillar}
                type="button"
                onClick={() => setSelectedPillar(pillar)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedPillar === pillar
                    ? 'bg-white text-blue-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pillar}
              </button>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredPrograms.map((program) => (
              <article
                key={program.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-blue-900/40 transition-colors"
              >
                {program.coverImageUrl ? (
                  <div className="aspect-[16/9] bg-slate-100 border-b border-slate-200 overflow-hidden">
                    <SafeImage
                      src={program.coverImageUrl}
                      alt={program.title}
                      className="w-full h-full object-cover"
                      fallbackTitle={program.title}
                    />
                  </div>
                ) : (
                  <div className="px-6 pt-6 pb-2 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono tabular-nums">
                      {String(program.indexOrder).padStart(2, '0')}
                    </span>
                    <span>{program.pillarCategory}</span>
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums font-medium text-blue-900">
                      {String(program.indexOrder).padStart(2, '0')}.
                    </span>
                    <span>{program.pillarCategory}</span>
                    <span aria-hidden="true">·</span>
                    <span>{program.locationScope}</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold text-slate-900">
                    {program.title}
                  </h3>

                  <p className="mt-3 text-sm text-slate-600 leading-relaxed flex-1">
                    {program.summary}
                  </p>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500 truncate">
                      Focus: {program.targetCommunities}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveProgram(program)}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-blue-900 hover:text-orange-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>View Dossier</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 04. OUR IMPACT & ACCOUNTABILITY */}
      <section id="impact" className="bg-slate-50 border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-orange-700">04. Our Impact &amp; Evidence</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900">
              Verified accountability without inflated claims
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              To maintain full trust with international donors and communities, CDGH publishes only
              verified program data. Figures currently undergoing baseline compilation are marked
              transparently as pending verification until confirmed by leadership.
            </p>
          </div>

          {/* Verified-Only Impact Ledger */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {impactMetrics.map((metric) => (
              <div
                key={metric.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">{metric.label}</p>
                  <p className="mt-3 font-mono tabular-nums text-2xl font-semibold text-slate-900">
                    {metric.valueText ? metric.valueText : 'Pending Audit'}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  <p
                    className={`text-xs font-medium ${
                      metric.statusLabel === 'Pending Verified Reporting'
                        ? 'text-orange-700'
                        : 'text-blue-900'
                    }`}
                  >
                    {metric.statusLabel} · {metric.reportingPeriod}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                    {metric.sourceNote}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Consented Photographs & Videos */}
          <div className="mt-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <h3 className="font-display text-2xl font-semibold text-slate-900">
                  Community Activities &amp; Visual Documentation
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  All published community media follows CDGH&apos;s safeguarding and informed consent
                  policy.
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-blue-900" aria-hidden="true" />
                <span>Safeguarding-verified gallery</span>
              </div>
            </div>

            {media.length === 0 ? (
              <div className="mt-6 bg-white border border-slate-200 rounded-xl p-8 text-center">
                <p className="text-sm text-slate-600">
                  No verified field media has been published yet. Staff can upload consented photos
                  from the Admin Dashboard.
                </p>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {media.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveMedia(item)}
                    className="group text-left bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-blue-900/50 transition-colors cursor-pointer flex flex-col"
                  >
                    <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                      {item.mediaType === 'video' ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-white p-4">
                          <PlayCircle className="w-10 h-10 text-orange-400 mb-2" />
                          <span className="text-xs font-medium">Play Activity Video</span>
                        </div>
                      ) : (
                        <SafeImage
                          src={item.mediaUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                          fallbackTitle={item.title}
                        />
                      )}
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <p className="text-xs text-slate-500 font-mono tabular-nums">
                        {item.capturedDate} · {item.isIllustrative ? 'Illustrative' : 'Verified Field Media'}
                      </p>
                      <h4 className="mt-1.5 font-display text-sm font-semibold text-slate-900 line-clamp-2">
                        {item.title}
                      </h4>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Reports & Success Stories */}
          {reportsAndStories.length > 0 && (
            <div className="mt-14">
              <h3 className="font-display text-2xl font-semibold text-slate-900 pb-4 border-b border-slate-200">
                Reports, Briefs &amp; Success Stories
              </h3>
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                {reportsAndStories.map((doc) => (
                  <article
                    key={doc.id}
                    className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <FileText className="w-3.5 h-3.5 text-blue-900" aria-hidden="true" />
                        <span className="capitalize">{doc.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{doc.publishedAt}</span>
                      </div>
                      <h4 className="mt-2 font-display text-lg font-semibold text-slate-900">
                        {doc.title}
                      </h4>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">{doc.excerpt}</p>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500">By {doc.authorName}</span>
                      <button
                        type="button"
                        onClick={() => setActiveReport(doc)}
                        className="text-sm font-semibold text-blue-900 hover:text-orange-700 cursor-pointer"
                      >
                        Read Brief
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Program Dossier Modal */}
      {activeProgram && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="program-dossier-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-orange-700">
                  {String(activeProgram.indexOrder).padStart(2, '0')}. {activeProgram.pillarCategory}
                </p>
                <h3
                  id="program-dossier-title"
                  className="mt-1 font-display text-2xl font-semibold text-slate-900"
                >
                  {activeProgram.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProgram(null)}
                aria-label="Close program dossier"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeProgram.coverImageUrl && (
              <div className="mt-5 aspect-[16/9] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                <SafeImage
                  src={activeProgram.coverImageUrl}
                  alt={activeProgram.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="mt-6 space-y-5 text-sm text-slate-600 leading-relaxed">
              <p>{activeProgram.fullDescription}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                <div>
                  <p className="text-xs font-semibold text-slate-900">Target Communities</p>
                  <p className="mt-1 text-sm text-slate-600">{activeProgram.targetCommunities}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Operational Location</p>
                  <p className="mt-1 text-sm text-slate-600">{activeProgram.locationScope}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-900">Core Field Activities</p>
                <ul className="mt-2 space-y-2 list-disc pl-5">
                  {activeProgram.keyActivities.map((act, i) => (
                    <li key={i}>{act}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  const prog = activeProgram;
                  setActiveProgram(null);
                  onSelectProgramForAction(prog, 'partnership');
                }}
                className="px-4 py-2.5 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Partner on This Program
              </button>
              <button
                type="button"
                onClick={() => {
                  const prog = activeProgram;
                  setActiveProgram(null);
                  onSelectProgramForAction(prog, 'volunteer');
                }}
                className="px-4 py-2.5 text-sm font-semibold text-blue-900 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                Volunteer for This Program
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Media Lightbox Modal */}
      {activeMedia && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h4 className="font-display text-base font-semibold text-slate-900">
                  {activeMedia.title}
                </h4>
                <p className="text-xs text-slate-500">
                  {activeMedia.capturedDate} ·{' '}
                  {activeMedia.isIllustrative
                    ? 'Illustrative placeholder replaceable in Admin'
                    : 'Safeguarding & Consent Verified'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveMedia(null)}
                aria-label="Close media viewer"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-950 flex items-center justify-center max-h-[65vh] overflow-hidden">
              {activeMedia.mediaType === 'video' ? (
                <div className="p-8 text-center text-white">
                  <p className="text-sm mb-4">External / Uploaded Activity Video Resource</p>
                  <a
                    href={activeMedia.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 text-white text-sm font-semibold rounded-lg hover:bg-orange-500"
                  >
                    Open Video Stream
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              ) : (
                <SafeImage
                  src={activeMedia.mediaUrl}
                  alt={activeMedia.title}
                  className="max-h-[65vh] w-auto object-contain"
                />
              )}
            </div>
            <div className="px-6 py-4 bg-white border-t border-slate-200">
              <p className="text-sm text-slate-600">{activeMedia.caption}</p>
            </div>
          </div>
        </div>
      )}

      {/* Report Reader Modal */}
      {activeReport && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 capitalize">
                  {activeReport.category} · {activeReport.publishedAt}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-slate-900">
                  {activeReport.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">Author: {activeReport.authorName}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                aria-label="Close document"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-6 pt-6 border-t border-slate-200 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {activeReport.body}
            </div>
            {activeReport.attachmentUrl && (
              <div className="mt-6 pt-4 border-t border-slate-200">
                <a
                  href={activeReport.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800"
                >
                  Open Attached Report Document
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
