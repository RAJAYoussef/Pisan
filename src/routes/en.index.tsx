import { createFileRoute } from "@tanstack/react-router";
import { Landing } from '@/components/site/landing';
import { siteHead } from '@/components/site/site-head';

export const Route = createFileRoute("/en/")({
  staticData: { sitemap: true },
  head: () => siteHead('en', 'home'),
  component: () => <Landing lang="en" />,
});
