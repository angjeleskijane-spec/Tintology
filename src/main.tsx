import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import {createRoot} from 'react-dom/client';
import './index.css';

try {
  localStorage.removeItem('tintology_gh_token');
} catch {
  // localStorage may be unavailable in privacy mode
}

// Each route is its own chunk, so visitors only download the page they open.
// The admin panel and service pages no longer ship inside the homepage bundle.
type ServicePageName = keyof typeof import('./ServicePages.tsx');
const servicePage = (name: ServicePageName): LazyExoticComponent<ComponentType> =>
  lazy(() => import('./ServicePages.tsx').then((module) => ({ default: module[name] })));

const App = lazy(() => import('./App.tsx'));
const Admin = lazy(() => import('./Admin.tsx'));

const SERVICE_ROUTES: Record<string, LazyExoticComponent<ComponentType>> = {
  '/avto-stakla': servicePage('AutoGlassPage'),
  '/zatemnuvanje-stakla': servicePage('WindowTintingPage'),
  '/zamena-avtostakla': servicePage('WindshieldReplacementPage'),
  '/reparacija-avtostakla': servicePage('WindshieldRepairPage'),
  '/folii-za-domovi-i-objekti': servicePage('ArchitecturalFilmsPage'),
  '/avtomobilski-folii': servicePage('AutomotiveFilmsPage'),
  '/wrap': servicePage('WrapPage'),
  '/ppf-zastita': servicePage('PPFPage'),
  '/avtomobilska-zastita': servicePage('AutomotiveProtectionPage'),
  '/folija-za-tus-kabini': servicePage('ArchitecturalFilmsPage'),
};

const route = window.location.pathname.replace(/\/$/, '');
const Page = route === '/admin' ? Admin : SERVICE_ROUTES[route] ?? App;

createRoot(document.getElementById('root')!).render(
  <Suspense fallback={<div className="min-h-screen bg-[#09090b]" />}>
    <Page />
  </Suspense>,
);
