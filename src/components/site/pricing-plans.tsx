// Les trois formules : seule la gratuite est ouverte ; les autres affichent « Bientôt » sans aucun prix.
import { Link } from '@tanstack/react-router';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Lang } from '@/lib/i18n';
import { SITE_DICTS } from '@/lib/site-i18n';
import { APP_PATH, mailto } from '@/lib/site';

export function PricingPlans({ lang, headingLevel = 3 }: { lang: Lang; headingLevel?: 2 | 3 }) {
  const p = SITE_DICTS[lang].pricing;
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const plans = [
    { key: 'free', plan: p.free, open: true },
    { key: 'premium', plan: p.premium, open: false },
    { key: 'schools', plan: p.schools, open: false },
  ] as const;
  return <div className="grid gap-5 md:grid-cols-3">
    {plans.map(({ key, plan, open }) => <article key={key} className={`site-card flex flex-col ${open ? 'site-card-featured' : ''}`}>
      <div className="flex items-center justify-between gap-2">
        <H className="font-display text-2xl">{plan.name}</H>
        <span className={open ? 'site-pill site-pill-primary' : 'site-pill site-pill-sun'}>{open ? p.current : p.soon}</span>
      </div>
      <p className="mt-2 text-muted-foreground">{plan.desc}</p>
      <ul className="mt-5 flex-1 space-y-2">
        {plan.items.map(item => <li key={item} className="flex gap-2"><Check aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-primary-deep" />{item}</li>)}
      </ul>
      {open
        ? <Button asChild className="mt-6"><Link to={APP_PATH}>{p.free.cta}</Link></Button>
        : <Button asChild variant="soft" className="mt-6"><a href={mailto(`${p.subject} : ${plan.name}`)}>{p.notify}</a></Button>}
    </article>)}
  </div>;
}
