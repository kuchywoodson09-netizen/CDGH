import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { HomeAndAboutSections } from './components/HomeAndAboutSections';
import { Navbar } from './components/Navbar';
import {
  PartnershipAndInvolvementSection,
  type InvolvementTab,
} from './components/PartnershipAndInvolvementSection';
import { ProgramsAndImpactSections } from './components/ProgramsAndImpactSections';
import { UpdatesContactAndFooter } from './components/UpdatesContactAndFooter';
import {
  INITIAL_IMPACT_METRICS,
  INITIAL_LEADERSHIP,
  INITIAL_MEDIA,
  INITIAL_ORG_SETTINGS,
  INITIAL_POSTS,
  INITIAL_PROGRAMS,
} from './data/seed';
import { initGoogleAnalytics, trackPageView } from './lib/analytics';
import { fetchSiteContent } from './lib/api';
import type { ProgramItem, SiteContentBundle } from './types';

const INITIAL_BUNDLE: SiteContentBundle = {
  settings: INITIAL_ORG_SETTINGS,
  leadership: INITIAL_LEADERSHIP,
  programs: INITIAL_PROGRAMS,
  impactMetrics: INITIAL_IMPACT_METRICS,
  posts: INITIAL_POSTS,
  media: INITIAL_MEDIA,
  capabilities: {
    supabaseConfigured: false,
    resendConfigured: false,
    gaMeasurementId: import.meta.env.VITE_GA_MEASUREMENT_ID || '',
  },
};

export default function App() {
  const [content, setContent] = useState<SiteContentBundle>(INITIAL_BUNDLE);
  const [mode, setMode] = useState<'public' | 'admin'>(() =>
    typeof window !== 'undefined' && window.location.pathname === '/admin' ? 'admin' : 'public'
  );
  const [requestedInvolvementTab, setRequestedInvolvementTab] =
    useState<InvolvementTab>('partnership');
  const [preselectedProgramTitle, setPreselectedProgramTitle] = useState<string>('');
  const [showSafeguardingModal, setShowSafeguardingModal] = useState(false);

  const loadContent = useCallback(async () => {
    try {
      const fresh = await fetchSiteContent();
      setContent(fresh);
      const gaId = fresh.capabilities?.gaMeasurementId || import.meta.env.VITE_GA_MEASUREMENT_ID || '';
      if (gaId) {
        initGoogleAnalytics(gaId);
      }
    } catch {
      // Keep verified initial content if server fetch is momentarily unavailable
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  useEffect(() => {
    const onPopState = () => {
      setMode(window.location.pathname === '/admin' ? 'admin' : 'public');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToSection = (sectionId: string) => {
    if (mode === 'admin') {
      window.history.pushState({}, '', '/');
      setMode('public');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
    trackPageView(sectionId);
  };

  const openAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setMode('admin');
    trackPageView('admin');
  };

  const exitAdmin = () => {
    window.history.pushState({}, '', '/');
    setMode('public');
    trackPageView('home');
  };

  const handleSelectProgramForAction = (
    program: ProgramItem,
    actionMode: 'partnership' | 'volunteer'
  ) => {
    setRequestedInvolvementTab(actionMode);
    setPreselectedProgramTitle(program.title);
    navigateToSection('get-involved');
  };

  if (mode === 'admin') {
    return <AdminDashboard onExitAdmin={exitAdmin} onContentChanged={loadContent} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar onNavigate={navigateToSection} />

      <main className="flex-1">
        <HomeAndAboutSections
          settings={content.settings}
          leadership={content.leadership}
          onNavigate={navigateToSection}
          onOpenSafeguarding={() => setShowSafeguardingModal(true)}
        />

        <ProgramsAndImpactSections
          programs={content.programs}
          impactMetrics={content.impactMetrics}
          posts={content.posts}
          media={content.media}
          onSelectProgramForAction={handleSelectProgramForAction}
        />

        <PartnershipAndInvolvementSection
          settings={content.settings}
          programs={content.programs}
          requestedTab={requestedInvolvementTab}
          preselectedProgramTitle={preselectedProgramTitle}
          onOpenSafeguarding={() => setShowSafeguardingModal(true)}
        />
      </main>

      <UpdatesContactAndFooter
        settings={content.settings}
        posts={content.posts}
        onNavigate={navigateToSection}
        onOpenAdmin={openAdmin}
        showSafeguardingModal={showSafeguardingModal}
        onOpenSafeguardingModal={() => setShowSafeguardingModal(true)}
        onCloseSafeguardingModal={() => setShowSafeguardingModal(false)}
      />
    </div>
  );
}
