// Informations de l'éditeur, à compléter avant la mise en service (le dépôt est public : n'y mettre que des
// coordonnées institutionnelles). Tant qu'une valeur commence par « [ », la page l'affiche surlignée.
export const LEGAL = {
  publisher: 'Youssef Raja, professeur de mathématiques (à titre personnel)',
  publisherAddress: 'adresse postale communiquée sur demande à l’adresse de contact',
  director: 'Youssef Raja',
  contact: 'math.pisan@gmail.com',
  cndp: '[Déclaration à faire par l’établissement responsable du traitement, après son accord — à compléter]',
  hostingRegion: '[Région d’hébergement des données — à compléter]',
  retention: 'à tout moment sur demande, et au plus tard le 31 août 2027 pour toutes les données du pilote',
  updated: '11 décembre 2026',
};
export const isPlaceholder = (v: string) => v.startsWith('[');
