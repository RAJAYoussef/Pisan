import { createFileRoute, redirect } from "@tanstack/react-router";
import { Landing } from '@/components/site/landing';
import { siteHead } from '@/components/site/site-head';

// Site vitrine (français). Les applis déjà installées s'ouvraient sur "/?source=app" : on les renvoie vers l'app.
export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  beforeLoad: ({ location }) => {
    if (new URLSearchParams(location.searchStr).get('source') === 'app') throw redirect({ to: '/app', replace: true });
  },
  head: () => siteHead('fr', 'home'),
  component: () => <Landing lang="fr" />,
});
