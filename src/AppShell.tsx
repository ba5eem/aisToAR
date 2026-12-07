import React from 'react';
import { AppRoute, AppRouterProvider, useAppRouter } from '@/lib/router';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import HomePage from '@/app/page';
import DemoPage from '@/app/demo/page';
import ArchitecturePage from '@/app/architecture/page';
import EngineeringPage from '@/app/engineering/page';
import HistoryPage from '@/app/history/page';
import AboutPage from '@/app/about/page';
import HirePage from '@/app/hire/page';
import PrivacyPage from '@/app/privacy/page';
import NotFound from '@/app/not-found';

function RouteView() {
  const { route } = useAppRouter();
  switch (route) {
    case '/':
      return <HomePage />;
    case '/demo/':
      return <DemoPage />;
    case '/architecture/':
      return <ArchitecturePage />;
    case '/engineering/':
      return <EngineeringPage />;
    case '/history/':
      return <HistoryPage />;
    case '/about/':
      return <AboutPage />;
    case '/hire/':
      return <HirePage />;
    case '/privacy/':
      return <PrivacyPage />;
    case '/404/':
    default:
      return <NotFound />;
  }
}

export function AppShell({
  initialRoute = '/',
  ssrDepthOverride,
}: {
  initialRoute?: AppRoute;
  ssrDepthOverride?: number;
}) {
  return (
    <AppRouterProvider initialRoute={initialRoute} ssrDepthOverride={ssrDepthOverride}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content">
        <RouteView />
      </main>
      <SiteFooter />
    </AppRouterProvider>
  );
}
