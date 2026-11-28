// Page d'accueil du site vitrine (une par langue). Le contenu vient de src/lib/site-i18n.ts.
import { Link } from '@tanstack/react-router';
import { BookOpenCheck, ChartNoAxesColumnIncreasing, GraduationCap, Mail, Smartphone, Languages, Glasses, Sparkles, Users, HeartHandshake } from 'lucide-react';
import { Button } from '@/components/ui/button';
import mascot from '@/assets/pisan-avatar.webp';
import type { Lang } from '@/lib/i18n';
import { SITE_DICTS } from '@/lib/site-i18n';
import { APP_PATH, CONTACT_EMAIL, mailto, SITE_PATHS } from '@/lib/site';
import { SiteShell } from './site-shell';
import { PricingPlans } from './pricing-plans';

const STEP_ICONS = [BookOpenCheck, Sparkles, ChartNoAxesColumnIncreasing];
const INCLUSION_ICONS = [Glasses, Languages, Smartphone];

function HeroVisual({ alt, bar }: { alt: string; bar: string }) {
  return <div className="site-hero-visual" aria-hidden={false}>
    <img src={mascot} alt={alt} width={520} height={468} className="site-hero-mascot" fetchPriority="high" />
    <figure className="site-bar-card" aria-label={bar}>
      <figcaption className="text-sm font-bold">{bar}</figcaption>
      <div className="mt-3 space-y-2" dir="ltr" aria-hidden>
        <div className="flex items-center gap-2"><span className="w-16 text-xs font-bold">Yasmine</span><span className="site-bar bg-bar-2" style={{ width: '58%' }}>7</span></div>
        <div className="flex items-center gap-2"><span className="w-16 text-xs font-bold">Sami</span><span className="site-bar bg-bar-2" style={{ width: '58%' }}>7</span><span className="site-bar bg-bar-4" style={{ width: '25%' }}>+3</span></div>
      </div>
    </figure>
  </div>;
}

export function Landing({ lang }: { lang: Lang }) {
  const d = SITE_DICTS[lang];
  const audiences = [
    { title: d.features.students, items: d.features.studentItems, Icon: GraduationCap, tone: 'site-tone-primary' },
    { title: d.features.parents, items: d.features.parentItems, Icon: HeartHandshake, tone: 'site-tone-sun' },
    { title: d.features.teachers, items: d.features.teacherItems, Icon: Users, tone: 'site-tone-sky' },
  ];
  return <SiteShell lang={lang} page="home">
    <section className="site-hero" aria-labelledby="hero-title">
      <div className="site-container grid items-center gap-10 py-12 md:grid-cols-[1.15fr_1fr] md:py-20">
        <div>
          <p className="site-pill site-pill-primary">{d.hero.kicker}</p>
          <h1 id="hero-title" className="mt-4 font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">{d.hero.title}</h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">{d.hero.subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to={APP_PATH}>{d.hero.cta}</Link></Button>
            <Button asChild size="lg" variant="soft"><Link to="/auth"><GraduationCap />{d.hero.teacher}</Link></Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{d.hero.note}</p>
        </div>
        <HeroVisual alt={d.hero.visualAlt} bar={d.hero.bar} />
      </div>
    </section>

    <section id="how" className="site-section" aria-labelledby="how-title">
      <div className="site-container">
        <h2 id="how-title" className="site-h2">{d.how.title}</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {d.how.steps.map((s, i) => { const Icon = STEP_ICONS[i] ?? Sparkles; return <li key={s.t} className="site-card">
            <div className="flex items-center gap-3"><span className="site-step">{i + 1}</span><Icon aria-hidden className="h-6 w-6 text-primary-deep" /></div>
            <h3 className="mt-4 font-display text-xl">{s.t}</h3><p className="mt-2 text-muted-foreground">{s.d}</p>
          </li>; })}
        </ol>
      </div>
    </section>

    <section id="features" className="site-section site-section-muted" aria-labelledby="features-title">
      <div className="site-container">
        <h2 id="features-title" className="site-h2">{d.features.title}</h2>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {audiences.map(({ title, items, Icon, tone }) => <article key={title} className="site-card">
            <h3 className="flex items-center gap-3 font-display text-2xl"><span className={`site-icon ${tone}`}><Icon aria-hidden /></span>{title}</h3>
            <ul className="mt-5 space-y-4">{items.map(it => <li key={it.t}><p className="font-bold">{it.t}</p><p className="text-sm text-muted-foreground">{it.d}</p></li>)}</ul>
          </article>)}
        </div>
      </div>
    </section>

    <section id="pi" className="site-section" aria-labelledby="pi-title">
      <div className="site-container grid items-center gap-10 md:grid-cols-[auto_1fr]">
        <img src={mascot} alt="" width={260} height={234} loading="lazy" className="mx-auto w-44 md:w-64" />
        <div>
          <h2 id="pi-title" className="site-h2 text-start">{d.pi.title}</h2>
          <p className="mt-4 max-w-2xl text-lg">{d.pi.body}</p>
          <ul className="mt-6 grid gap-2 sm:grid-cols-2">{d.pi.points.map(pt => <li key={pt} className="site-chip">{pt}</li>)}</ul>
          <p className="mt-5 text-sm text-muted-foreground">{d.pi.note}</p>
        </div>
      </div>
    </section>

    <section id="inclusion" className="site-section site-section-muted" aria-labelledby="inclusion-title">
      <div className="site-container">
        <h2 id="inclusion-title" className="site-h2">{d.inclusion.title}</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {d.inclusion.items.map((it, i) => { const Icon = INCLUSION_ICONS[i] ?? Sparkles; return <article key={it.t} className="site-card">
            <Icon aria-hidden className="h-7 w-7 text-accent-deep" /><h3 className="mt-3 font-display text-xl">{it.t}</h3><p className="mt-2 text-muted-foreground">{it.d}</p>
          </article>; })}
        </div>
      </div>
    </section>

    <section id="pricing" className="site-section" aria-labelledby="pricing-title">
      <div className="site-container">
        <h2 id="pricing-title" className="site-h2">{d.pricing.title}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">{d.pricing.subtitle}</p>
        <div className="mt-10"><PricingPlans lang={lang} /></div>
        <p className="mt-6 text-center text-sm text-muted-foreground">{d.pricing.note} · <Link to={SITE_PATHS[lang].pricing} className="font-bold text-primary-deep underline">{d.pricing.more}</Link></p>
      </div>
    </section>

    <section id="faq" className="site-section site-section-muted" aria-labelledby="faq-title">
      <div className="site-container max-w-3xl">
        <h2 id="faq-title" className="site-h2">{d.faq.title}</h2>
        <div className="mt-8 space-y-3">{d.faq.items.map(f => <details key={f.t} className="site-faq"><summary>{f.t}</summary><p>{f.d}</p></details>)}</div>
      </div>
    </section>

    <section id="contact" className="site-section" aria-labelledby="contact-title">
      <div className="site-container max-w-2xl text-center">
        <h2 id="contact-title" className="site-h2">{d.contact.title}</h2>
        <p className="mt-3 text-muted-foreground">{d.contact.body}</p>
        <Button asChild size="lg" variant="sun" className="mt-6"><a href={mailto(d.contact.subject)}><Mail />{CONTACT_EMAIL}</a></Button>
      </div>
    </section>
  </SiteShell>;
}

export function PricingPage({ lang }: { lang: Lang }) {
  const d = SITE_DICTS[lang];
  return <SiteShell lang={lang} page="pricing">
    <section className="site-section" aria-labelledby="pricing-page-title">
      <div className="site-container">
        <h1 id="pricing-page-title" className="site-h2 text-4xl sm:text-5xl">{d.pricing.title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-muted-foreground">{d.pricing.subtitle}</p>
        <div className="mt-10"><PricingPlans lang={lang} headingLevel={2} /></div>
        <p className="mt-6 text-center text-sm text-muted-foreground">{d.pricing.note}</p>
        <div className="mt-12 text-center"><Button asChild variant="sun"><a href={mailto(d.contact.subject)}><Mail />{CONTACT_EMAIL}</a></Button></div>
      </div>
    </section>
  </SiteShell>;
}
