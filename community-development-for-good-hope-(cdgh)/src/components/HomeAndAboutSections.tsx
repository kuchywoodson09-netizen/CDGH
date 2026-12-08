import { ArrowRight, ShieldAlert } from 'lucide-react';
import type { LeadershipMember, OrgSettings } from '../types';
import { SafeImage } from './SafeImage';

interface HomeAndAboutProps {
  settings: OrgSettings;
  leadership: LeadershipMember[];
  onNavigate: (sectionId: string) => void;
  onOpenSafeguarding: () => void;
}

export function HomeAndAboutSections({
  settings,
  leadership,
  onNavigate,
  onOpenSafeguarding,
}: HomeAndAboutProps) {
  return (
    <>
      {/* 01. HOME */}
      <section id="home" className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-medium text-slate-500 tracking-wide">
                  <span>{settings.orgName}</span>
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span>{settings.location}</span>
                </p>

                <h1 className="mt-4 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.12]">
                  {settings.tagline}
                </h1>

                <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Community Development For Good Hope (CDGH) works directly alongside refugee and
                  host communities in Turkana West to advance education, youth digital skills,
                  sustainable livelihoods, women&apos;s leadership, disability inclusion, and child
                  protection.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('get-involved')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Explore Partnership Hub</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('programs')}
                  className="inline-flex items-center px-5 py-3 text-sm font-semibold text-blue-900 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Browse 8 Programs
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <div className="relative flex-1 min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <SafeImage
                  src="/src/assets/images/hero_kakuma_learning_1796671644083.jpg"
                  alt="Community learning structures and teachers walking in Turkana West, Kenya"
                  className="w-full h-full lg:h-full object-cover"
                  fallbackTitle="CDGH Community Learning Center · Kakuma"
                />
              </div>
              <p className="mt-2.5 text-xs text-slate-500">
                Illustrative community scene in Turkana West. Verified field photography can be updated directly by CDGH staff.
              </p>
            </div>
          </div>

          {/* Operational Provenance Strip (below split) */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs font-medium text-slate-500">Operational Context</p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                Kakuma Refugee Camp &amp; Host Communities
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Registration Transparency</p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                In progress · Collaborating with DICB
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Priority Communities</p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                OVCs, Youth, Women, Widows &amp; Persons with Disabilities
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Accountability Standard</p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                Verified-only reporting &amp; child safeguarding
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 02. ABOUT US */}
      <section id="about" className="bg-slate-50 border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-orange-700">02. About Us &amp; Governance</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900">
              Rooted in community resilience, accountable to partners
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Founded in Kakuma Refugee Camp, Turkana West, Kenya, Community Development For Good
              Hope (CDGH) unites local educators, community leaders, and volunteers to address
              structural barriers facing displaced families and neighboring host residents.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-display text-lg font-semibold text-slate-900">Our Vision</h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Inclusive, self-reliant refugee and host communities in Turkana West where every
                child, woman, youth, and person with a disability has safe access to learning,
                dignity, and opportunity.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-display text-lg font-semibold text-slate-900">Our Mission</h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                To empower orphaned and vulnerable children, women, widows, youth, and persons with
                disabilities through education, classroom development, digital literacy, sustainable
                livelihoods, psychosocial care, and protection advocacy.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-display text-lg font-semibold text-slate-900">Core Values</h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Human dignity, child safeguarding, disability inclusion, transparent stewardship of
                partner resources, and measurable community participation rather than top-down aid.
              </p>
            </div>
          </div>

          {/* Registration & DICB Collaboration Notice */}
          <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex items-start gap-5 max-w-3xl">
              <img
                src="/assets/aistudio/Screenshot_2026-12-07_224123_7e8e944f.png"
                alt="Community Development For Good Hope Official Seal"
                className="hidden sm:block w-16 h-16 object-contain rounded-full shrink-0 border border-slate-200 bg-white p-0.5"
              />
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-orange-700">
                  <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Registration &amp; Organizational Status Disclosure</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold text-slate-900">
                  Active Collaboration with {settings.collaboratingPartnerName}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {settings.registrationDetail}
                </p>
              </div>
            </div>
            <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-3">
              <button
                type="button"
                onClick={onOpenSafeguarding}
                className="px-4 py-2.5 text-sm font-medium text-blue-900 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                Read Safeguarding Policy
              </button>
              <button
                type="button"
                onClick={() => onNavigate('get-involved')}
                className="px-4 py-2.5 text-sm font-medium text-white bg-blue-900 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                Partner Due Diligence
              </button>
            </div>
          </div>

          {/* Leadership & Team */}
          <div className="mt-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h3 className="font-display text-2xl font-semibold text-slate-900">
                  Leadership &amp; Team
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Community-based governance accountable to residents and international partners.
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
              {leadership.map((member) => (
                <article
                  key={member.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  {member.photoUrl ? (
                    <div className="aspect-[4/3] bg-slate-100 border-b border-slate-200 overflow-hidden">
                      <SafeImage
                        src={member.photoUrl}
                        alt={`${member.fullName} — ${member.roleTitle}`}
                        className="w-full h-full object-cover object-top"
                        fallbackTitle={member.fullName}
                      />
                    </div>
                  ) : (
                    <div className="h-24 bg-slate-50 border-b border-slate-200 px-6 flex items-center">
                      <span className="font-mono text-xs text-slate-500 uppercase tracking-wider">
                        Governance Roster
                      </span>
                    </div>
                  )}

                  <div className="p-6 flex-1 flex flex-col">
                    <h4 className="font-display text-lg font-semibold text-slate-900">
                      {member.fullName}
                    </h4>
                    <p className="mt-1 text-xs font-medium text-blue-900">{member.roleTitle}</p>
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed flex-1">
                      {member.bio}
                    </p>
                    {member.verificationNote && (
                      <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                        {member.verificationNote}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
