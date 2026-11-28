// Balises <head> du site vitrine : titre/description par langue, Open Graph, hreflang, canonical et JSON-LD.
import { LANGS, type Lang } from '@/lib/i18n';
import { SITE_DICTS } from '@/lib/site-i18n';
import { absolute, CONTACT_EMAIL, HREFLANG, SITE_PATHS, SITE_URL, type SitePage } from '@/lib/site';

const OG_LOCALE: Record<Lang, string> = { fr: 'fr_FR', en: 'en_US', ar: 'ar_MA', es: 'es_ES' };

export function siteHead(lang: Lang, page: SitePage) {
  const d = SITE_DICTS[lang];
  const title = page === 'home' ? d.meta.title : d.meta.pricingTitle;
  const description = page === 'home' ? d.meta.description : d.meta.pricingDescription;
  const url = absolute(SITE_PATHS[lang][page]);
  const alternates = LANGS.map(l => ({ rel: 'alternate', hrefLang: HREFLANG[l.id], href: absolute(SITE_PATHS[l.id][page]) }));
  const graph = [
    {
      '@type': 'SoftwareApplication',
      name: 'PiSan',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      url: absolute('/'),
      inLanguage: LANGS.map(l => l.id),
      description: SITE_DICTS[lang].meta.description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', description: d.pricing.free.desc },
      audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
    },
    { '@type': 'EducationalOrganization', name: 'PiSan', url: SITE_URL, email: CONTACT_EMAIL },
  ];
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: url },
      { property: 'og:site_name', content: 'PiSan' },
      { property: 'og:locale', content: OG_LOCALE[lang] },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
    ],
    links: [
      { rel: 'canonical', href: url },
      ...alternates,
      { rel: 'alternate', hrefLang: 'x-default', href: absolute(SITE_PATHS.fr[page]) },
    ],
    scripts: [{ type: 'application/ld+json', children: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }) }],
  };
}
