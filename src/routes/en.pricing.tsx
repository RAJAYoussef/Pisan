import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from '@/components/site/landing';
import { siteHead } from '@/components/site/site-head';

export const Route = createFileRoute("/en/pricing")({
  staticData: { sitemap: true },
  head: () => siteHead('en', 'pricing'),
  component: () => <PricingPage lang="en" />,
});
