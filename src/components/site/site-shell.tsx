// En-tête et pied de page du site vitrine, avec le sélecteur de langue de l'app et « Ouvrir l'app ».
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/components/pisan/brand';
import { dirOf, LANGS, type Lang } from '@/lib/i18n';
import { SITE_DICTS } from '@/lib/site-i18n';
import { APP_PATH, CONTACT_EMAIL, mailto, SITE_PATHS, type SitePage } from '@/lib/site';

export function SiteShell({ lang, page, children }: { lang: Lang; page: SitePage; children: ReactNode }) {
  const d = SITE_DICTS[lang];
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const home = SITE_PATHS[lang].home;
  useEffect(() => {
    const html = document.documentElement;
    const prev = { lang: html.lang, dir: html.dir };
    html.lang = lang; html.dir = dirOf(lang);
    return () => { html.lang = prev.lang; html.dir = prev.dir; };
  }, [lang]);
  const anchor = (id: string) => (page === 'home' ? `#${id}` : `${home}#${id}`);
  const links: [string, string][] = [['how', d.nav.how], ['features', d.nav.features], ['pi', d.nav.pi], ['faq', d.nav.faq], ['contact', d.nav.contact]];
  return <div lang={lang} dir={dirOf(lang)} className="site-root">
    <a href="#contenu" className="site-skip">{d.nav.skip}</a>
    <header className="site-header">
      <div className="site-container flex h-16 items-center gap-3">
        <Link to={home} aria-label="PiSan" className="shrink-0"><BrandMark /></Link>
        <nav aria-label={d.nav.menu} className="ms-4 hidden items-center gap-1 lg:flex">
          {links.slice(0, 3).map(([id, label]) => <a key={id} href={anchor(id)} className="site-navlink">{label}</a>)}
          <Link to={SITE_PATHS[lang].pricing} className="site-navlink">{d.nav.pricing}</Link>
          {links.slice(3).map(([id, label]) => <a key={id} href={anchor(id)} className="site-navlink">{label}</a>)}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <label className="sr-only" htmlFor="site-language">{d.nav.language}</label>
          <select id="site-language" className="language-select" value={lang} onChange={e => { const next = e.target.value as Lang; void navigate({ to: SITE_PATHS[next][page] }); }}>
            {LANGS.map(l => <option key={l.id} value={l.id}>{l.id.toUpperCase()}</option>)}
          </select>
          <Button asChild size="sm"><Link to={APP_PATH}>{d.nav.openApp}</Link></Button>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label={d.nav.menu} aria-expanded={open} aria-controls="site-mobile-nav" onClick={() => setOpen(o => !o)}>{open ? <X /> : <Menu />}</Button>
        </div>
      </div>
      {open && <nav id="site-mobile-nav" aria-label={d.nav.menu} className="site-container flex flex-col gap-1 pb-4 lg:hidden">
        {links.map(([id, label]) => <a key={id} href={anchor(id)} className="site-navlink" onClick={() => setOpen(false)}>{label}</a>)}
        <Link to={SITE_PATHS[lang].pricing} className="site-navlink" onClick={() => setOpen(false)}>{d.nav.pricing}</Link>
      </nav>}
    </header>
    <main id="contenu">{children}</main>
    <footer className="site-footer">
      <div className="site-container grid gap-8 py-12 sm:grid-cols-3">
        <div><BrandMark /><p className="mt-3 text-sm text-muted-foreground">{d.footer.tagline}</p></div>
        <nav aria-label="PiSan" className="flex flex-col gap-2 text-sm">
          <Link to="/confidentialite" className="site-footlink">{d.footer.privacy}</Link>
          <Link to="/familles" className="site-footlink">{d.footer.families}</Link>
          <Link to="/coach" className="site-footlink">{d.footer.coach}</Link>
          <Link to={SITE_PATHS[lang].pricing} className="site-footlink">{d.nav.pricing}</Link>
          <a href={mailto(d.contact.subject)} className="site-footlink">{d.footer.contact} · {CONTACT_EMAIL}</a>
        </nav>
        <div>
          <p className="text-sm font-bold">{d.footer.languages}</p>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {LANGS.map(l => <li key={l.id}><Link to={SITE_PATHS[l.id][page]} hrefLang={l.id} lang={l.id} className="site-footlink" aria-current={l.id === lang ? 'page' : undefined}>{l.label}</Link></li>)}
          </ul>
        </div>
      </div>
      <p className="site-container border-t border-border py-5 text-xs text-muted-foreground">© PiSan</p>
    </footer>
  </div>;
}
