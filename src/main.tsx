import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import Admin from './Admin.tsx';
import { AutoGlassPage, ArchitecturalFilmsPage, AutomotiveFilmsPage, WrapPage, AutomotiveProtectionPage, WindowTintingPage, WindshieldReplacementPage, WindshieldRepairPage, PPFPage, ShowerFilmPage } from './ServicePages.tsx';
import './index.css';

try {
  localStorage.removeItem('tintology_gh_token');
} catch {
  // localStorage may be unavailable in privacy mode
}

const route = window.location.pathname.replace(/\/$/, '');
const getPage = () => {
  if (route === '/admin') return <Admin />;
  if (route === '/avto-stakla') return <AutoGlassPage />;
  if (route === '/zatemnuvanje-stakla') return <WindowTintingPage />;
  if (route === '/zamena-avtostakla') return <WindshieldReplacementPage />;
  if (route === '/reparacija-avtostakla') return <WindshieldRepairPage />;
  if (route === '/folii-za-domovi-i-objekti') return <ArchitecturalFilmsPage />;
  if (route === '/avtomobilski-folii') return <AutomotiveFilmsPage />;
  if (route === '/wrap') return <WrapPage />;
  if (route === '/ppf-zastita') return <PPFPage />;
  if (route === '/avtomobilska-zastita') return <AutomotiveProtectionPage />;
  if (route === '/folija-za-tus-kabini') return <ShowerFilmPage />;
  return <App />;
};

createRoot(document.getElementById('root')!).render(getPage());

// The page is rendered by React after the browser has already tried to jump to the #anchor,
// so links such as /#contact or /folii-za-domovi-i-objekti#tuskabini landed at the top. Retry briefly once rendered.
const scrollToHash = (attempt = 0) => {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id);
  if (target) target.scrollIntoView();
  else if (attempt < 20) window.setTimeout(() => scrollToHash(attempt + 1), 100);
};
window.setTimeout(scrollToHash, 0);
