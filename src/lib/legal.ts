// Informations de l'éditeur, à compléter avant la mise en service (le dépôt est public : n'y mettre que des
// coordonnées institutionnelles). Tant qu'une valeur commence par « [ », la page l'affiche surlignée.
export const LEGAL = {
  publisher: 'Youssef Raja, professeur de mathématiques (à titre personnel)',
  publisherAddress: 'adresse postale communiquée sur demande à l’adresse de contact',
  director: 'Youssef Raja',
  contact: '[Adresse e-mail de contact (institutionnelle) — à compléter]',
  cndp: '[Déclaration à faire par l’établissement responsable du traitement, après son accord — à compléter]',
  hostingRegion: '[Région d’hébergement des données — à compléter]',
  retention: '[Durée de conservation décidée par l’établissement, par exemple « jusqu’à la fin de l’année scolaire suivante » — à compléter]',
  updated: '11 décembre 2026',
};
export const isPlaceholder = (v: string) => v.startsWith('[');
