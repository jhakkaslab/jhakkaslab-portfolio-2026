import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Enquiry } from './pages/Enquiry';
import { Home } from './pages/Home';
import { siteConfig } from './config/siteConfig';

function RouteMetaManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);

    if (pathname === '/enquiry') {
      document.title = `Project Enquiry | ${siteConfig.brandName}`;
    } else {
      document.title = `${siteConfig.brandName} | ${siteConfig.tagline}`;
    }
  }, [pathname]);

  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <RouteMetaManager />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/enquiry" element={<Enquiry />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
