import { createFileRoute } from "@tanstack/react-router";
import { Landing } from '@/components/site/landing';
import { siteHead } from '@/components/site/site-head';

export const Route = createFileRoute("/ar/")({
  staticData: { sitemap: true },
  head: () => siteHead('ar', 'home'),
  component: () => <Landing lang="ar" />,
});
