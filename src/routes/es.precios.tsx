import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from '@/components/site/landing';
import { siteHead } from '@/components/site/site-head';

export const Route = createFileRoute("/es/precios")({
  staticData: { sitemap: true },
  head: () => siteHead('es', 'pricing'),
  component: () => <PricingPage lang="es" />,
});
