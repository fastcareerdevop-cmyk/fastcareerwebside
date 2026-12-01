import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const ScrollToTop = () => {
  const { pathname } = useLocation();

  const pagePath = pathname === '/login' ? '/' : pathname;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pagePath]);

  return null;
};
