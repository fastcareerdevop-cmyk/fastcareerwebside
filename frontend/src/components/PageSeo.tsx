import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import config from '../data/siteSeo.json';

function setHeadTag(tag: 'meta' | 'link', key: 'name' | 'property' | 'rel', name: string, value?: string) {
  const existing = document.head.querySelector(`${tag}[${key}="${name}"]`);
  if (!value) {
    existing?.remove();
    return;
  }
  const element = existing ?? document.createElement(tag);
  element.setAttribute(key, name);
  element.setAttribute(tag === 'link' ? 'href' : 'content', value);
  if (!existing) document.head.append(element);
}

export function PageSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/\/+$/, '').toLowerCase() || '/';
    const page = Object.entries(config.pages).find(([canonical, metadata]) =>
      canonical === path || ('aliases' in metadata && metadata.aliases.includes(path))
    );
    const isJob = /^\/jobs\/[^/]+$/.test(path);
    const metadata = page?.[1] ?? (isJob ? config.jobDetails : config.unlisted);
    const canonical = page ? config.origin + page[0] : undefined;

    document.title = metadata.title;
    setHeadTag('meta', 'name', 'description', metadata.description);
    setHeadTag('meta', 'name', 'robots', page || isJob ? 'index, follow' : 'noindex, follow');
    setHeadTag('link', 'rel', 'canonical', canonical);
    setHeadTag('meta', 'property', 'og:title', metadata.title);
    setHeadTag('meta', 'property', 'og:description', metadata.description);
    setHeadTag('meta', 'property', 'og:url', canonical);
  }, [pathname]);

  return null;
}
