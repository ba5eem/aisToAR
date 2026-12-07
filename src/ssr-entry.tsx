import React from 'react';
import { renderToString } from 'react-dom/server';
import { AppShell } from './AppShell';
import type { AppRoute } from './lib/router';

export function renderRouteHtml(route: AppRoute, depthOverride?: number): string {
  return renderToString(<AppShell initialRoute={route} ssrDepthOverride={depthOverride} />);
}
