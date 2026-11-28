import { createFileRoute } from "@tanstack/react-router";
import { Landing } from '@/components/site/landing';
import { siteHead } from '@/components/site/site-head';

export const Route = createFileRoute("/es/")({
  staticData: { sitemap: true },
  head: () => siteHead('es', 'home'),
  component: () => <Landing lang="es" />,
});
