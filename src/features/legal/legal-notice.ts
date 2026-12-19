import type { LegalDocument } from './types';

export const legalNotice: LegalDocument = {
  title: 'Mentions légales',
  updatedAt: '2026-12-01',
  sections: [
    {
      id: 's1',
      title: '1. Éditeur du site',
      paragraphs: [
        'Voltix est un site de démonstration : ce texte est un exemple et n’a aucune valeur contractuelle.',
        'Voltix (société fictive), 1 rue de l’Exemple, 75001 Paris, France. SIRET : 000 000 000 00000 (fictif).',
      ],
    },
    {
      id: 's2',
      title: '2. Directeur de la publication',
      paragraphs: ['Le directeur de la publication est le responsable du projet Voltix (fictif).'],
    },
    {
      id: 's3',
      title: '3. Hébergement',
      paragraphs: [
        'Le site est hébergé sur un serveur privé virtuel. Les coordonnées de l’hébergeur sont à compléter pour un site réel.',
      ],
    },
    {
      id: 's4',
      title: '4. Propriété intellectuelle',
      paragraphs: [
        'Les textes, les images et la mise en page de ce site de démonstration sont fournis à titre d’exemple. Les marques citées appartiennent à leurs propriétaires respectifs.',
      ],
    },
    {
      id: 's5',
      title: '5. Contact',
      paragraphs: [
        'Voltix est un projet de démonstration : aucune adresse e-mail ni aucun numéro de téléphone réel n’est proposé, et aucune commande réelle n’est traitée.',
      ],
    },
  ],
};
