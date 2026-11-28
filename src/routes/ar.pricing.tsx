import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from '@/components/site/landing';
import { siteHead } from '@/components/site/site-head';

export const Route = createFileRoute("/ar/pricing")({
  staticData: { sitemap: true },
  head: () => siteHead('ar', 'pricing'),
  component: () => <PricingPage lang="ar" />,
});
