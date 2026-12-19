import type { LegalDocument } from './types';

export const privacy: LegalDocument = {
  title: 'Politique de confidentialité',
  updatedAt: '2026-12-01',
  sections: [
    {
      id: 's1',
      title: '1. Données collectées',
      paragraphs: [
        'Voltix est un site de démonstration : ce texte est un exemple et n’a aucune valeur contractuelle.',
        'Lorsque vous créez un compte ou passez une commande, nous enregistrons votre nom, votre adresse e-mail, votre numéro de téléphone, vos adresses de livraison et l’historique de vos commandes et de vos avis.',
      ],
    },
    {
      id: 's2',
      title: '2. Utilisation des données',
      paragraphs: [
        'Ces données servent à gérer votre compte, préparer et livrer vos commandes, vous envoyer les e-mails liés à votre compte et à vos commandes, et émettre vos factures.',
        'Elles ne sont ni vendues ni utilisées à des fins publicitaires.',
      ],
    },
    {
      id: 's3',
      title: '3. Prestataires',
      paragraphs: [
        'Le paiement par carte bancaire est traité par Stripe : le numéro de votre carte n’est jamais transmis à Voltix ni conservé par lui.',
        'Les images des produits sont diffusées par Cloudinary, et les e-mails sont envoyés par un service de messagerie.',
      ],
    },
    {
      id: 's4',
      title: '4. Cookies et stockage local',
      paragraphs: [
        'Un cookie de session vous garde connecté. Un cookie de panier conserve votre panier si vous n’avez pas de compte.',
        'Votre navigateur garde aussi, sans les envoyer à Voltix, un repère indiquant que vous avez un panier et la liste des produits à comparer.',
        'Ces éléments sont nécessaires au fonctionnement du site : aucun cookie de mesure d’audience ou de publicité n’est utilisé.',
      ],
    },
    {
      id: 's5',
      title: '5. Conservation',
      paragraphs: [
        'Les données de votre compte sont conservées tant qu’il est ouvert. Les factures et les commandes sont conservées pendant la durée légale.',
      ],
    },
    {
      id: 's6',
      title: '6. Vos droits',
      paragraphs: [
        'Vous pouvez consulter et modifier vos informations depuis votre compte. Vous disposez aussi d’un droit d’accès, de rectification, d’effacement et d’opposition, que vous pouvez exercer auprès de l’éditeur du site.',
        'Vous pouvez adresser une réclamation à la CNIL.',
      ],
    },
  ],
};
