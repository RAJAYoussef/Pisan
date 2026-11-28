import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from '@/components/site/landing';
import { siteHead } from '@/components/site/site-head';

export const Route = createFileRoute("/tarifs")({
  staticData: { sitemap: true },
  head: () => siteHead('fr', 'pricing'),
  component: () => <PricingPage lang="fr" />,
});
