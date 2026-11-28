// Site vitrine : adresse publique et chemins par langue. Changer de domaine = modifier SITE_URL seulement.
import type { Lang } from './i18n';

export const SITE_URL = 'https://pisan.lovable.app';
export const CONTACT_EMAIL = 'math.pisan@gmail.com';
/** Entrée de l'application (élèves) ; l'accueil "/" est le site vitrine. */
export const APP_PATH = '/app' as const;

export const SITE_PATHS = {
  fr: { home: '/', pricing: '/tarifs' },
  en: { home: '/en', pricing: '/en/pricing' },
  ar: { home: '/ar', pricing: '/ar/pricing' },
  es: { home: '/es', pricing: '/es/precios' },
} as const satisfies Record<Lang, { home: string; pricing: string }>;

export type SitePage = 'home' | 'pricing';
export const HREFLANG: Record<Lang, string> = { fr: 'fr', en: 'en', ar: 'ar', es: 'es' };
export const absolute = (path: string) => SITE_URL + (path === '/' ? '/' : path);
export const mailto = (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;

/** Pages du site vitrine : elles s'affichent tout de suite, sans l'animation de lancement de l'app. */
export const isSitePath = (pathname: string) =>
  Object.values(SITE_PATHS).some(p => pathname === p.home || pathname === `${p.home}/` || pathname === p.pricing);
