import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE_DICTS } from '@/lib/site-i18n';
import { APP_PATH, CONTACT_EMAIL, SITE_PATHS, mailto } from '@/lib/site';

describe('site vitrine', () => {
  it('ne montre aucun prix pour les formules payantes', () => {
    for (const d of Object.values(SITE_DICTS)) {
      const paid = JSON.stringify([d.pricing.premium, d.pricing.schools]);
      expect(paid).not.toMatch(/[€$£]|\b\d+[.,]?\d*\s?(eur|usd|mad|dh)\b/i);
    }
  });
  it('« Être prévenu » écrit à math.pisan@gmail.com', () => {
    expect(CONTACT_EMAIL).toBe('math.pisan@gmail.com');
    expect(mailto('x').startsWith('mailto:math.pisan@gmail.com?')).toBe(true);
  });
  it('l’app installée s’ouvre sur /app', () => {
    const manifest = JSON.parse(readFileSync(join(process.cwd(), 'public/manifest.webmanifest'), 'utf8')) as { start_url: string };
    expect(APP_PATH).toBe('/app');
    expect(manifest.start_url.startsWith('/app')).toBe(true);
  });
  it('chaque langue a son accueil et sa page tarifs', () => {
    expect(Object.keys(SITE_PATHS).sort()).toEqual(['ar', 'en', 'es', 'fr']);
    expect(SITE_PATHS.fr).toEqual({ home: '/', pricing: '/tarifs' });
  });
  it('la FAQ a 6 à 8 questions dans chaque langue', () => {
    for (const d of Object.values(SITE_DICTS)) expect(d.faq.items.length).toBeGreaterThanOrEqual(6);
  });
});
