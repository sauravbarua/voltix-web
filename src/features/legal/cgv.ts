import type { LegalDocument } from './types';

export const cgv: LegalDocument = {
  title: 'Conditions générales de vente',
  updatedAt: '2026-12-01',
  sections: [
    {
      id: 's1',
      title: '1. Objet',
      paragraphs: [
        'Voltix est un site de démonstration : ce texte est un exemple et n’a aucune valeur contractuelle.',
        'Les présentes conditions régissent les ventes de produits proposés sur le site Voltix à des clients consommateurs résidant en France.',
      ],
    },
    {
      id: 's2',
      title: '2. Prix et paiement',
      paragraphs: [
        'Les prix sont indiqués en euros, toutes taxes comprises. Le paiement est exigible à la commande par carte bancaire, via le prestataire Stripe.',
        'La commande est confirmée dès réception du paiement. Une commande non payée expire au bout de 30 minutes et le stock réservé est libéré.',
      ],
    },
    {
      id: 's3',
      title: '3. Livraison',
      paragraphs: [
        'La livraison est assurée en France métropolitaine. Les frais sont de 4,90 € et offerts dès 50 € d’achat. Les délais indiqués sont donnés à titre estimatif.',
      ],
    },
    {
      id: 's4',
      title: '4. Droit de rétractation',
      paragraphs: [
        'Vous disposez de 14 jours à compter de la réception pour retourner un produit, sans avoir à justifier votre décision. Le remboursement intervient dans un délai de 14 jours après réception du colis.',
      ],
    },
    {
      id: 's5',
      title: '5. Garanties',
      paragraphs: [
        'Les produits bénéficient de la garantie légale de conformité de 2 ans et de la garantie contre les vices cachés, conformément au Code de la consommation.',
      ],
    },
  ],
};
