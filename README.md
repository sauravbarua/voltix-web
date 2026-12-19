# Voltix Web

**Français** · [English](README.en.md)

La boutique et l’espace d’administration de **Voltix**, un site e-commerce d’électronique en français. C’est un projet de portfolio réalisé avec Next.js, qui s’appuie sur le service séparé `voltix-api` (NestJS).

L’interface est en français et vouvoie les visiteurs. Le code, les commentaires et les commits sont en anglais.

## Fonctionnalités

**Boutique**

- Page d’accueil, catalogue par catégories et marques avec filtres, fiches produit avec variantes et avis
- Recherche et comparateur de produits
- Panier, commande et paiement avec Stripe (mode test uniquement)
- Pages statiques (à propos, livraison, mentions légales)

**Espace client**

- Inscription, connexion et gestion de session
- Historique et détail des commandes, avec annulation tant qu’elle est possible
- Profil et adresses

**Administration (`/admin`, rôle administrateur uniquement)**

- Tableau de bord avec les chiffres clés
- Produits, variantes, catégories et attributs, marques, images
- Mouvements de stock
- Commandes, avec changement de statut
- Modération des avis clients

## Technologies

| Domaine    | Choix                                                                     |
| ---------- | ------------------------------------------------------------------------- |
| Framework  | Next.js 16 (App Router, Turbopack), React 19                              |
| Langage    | TypeScript 6, mode strict                                                 |
| Styles     | Tailwind CSS 4, composants dans l’esprit shadcn, `lucide-react`, `sonner` |
| Validation | Zod 4 (chaque réponse de l’API est analysée avant usage)                  |
| Tests      | Vitest 5, Testing Library                                                 |
| Qualité    | ESLint 9, Prettier, Husky, lint-staged, commitlint                        |
| Outillage  | pnpm 12.29.0, Node.js 26.15.0 (versions figées)                           |

## Fonctionnement

- **Le navigateur n’appelle pas l’API directement.** Ses requêtes vont vers l’origine de cette application, et un proxy les transmet à l’API. Les composants serveur appellent l’API avec une URL absolue.
- **Une seule couche de requêtes.** `apiRequest` et `apiCommand` construisent l’URL, envoient du JSON ou du multipart, transforment les erreurs en `ApiError` typée et valident les réponses avec Zod.
- **Session.** Un petit magasin externe (`useSession`) garde l’utilisateur connecté. Une requête refusée en 401 hors de `/auth` le réinitialise, pour ne pas garder une session périmée.
- **Les listes** conservent filtres et page dans l’URL, chargent les données avec un `AbortController` et gèrent les états de chargement et d’erreur.
- **Accessibilité.** Lien d’évitement, repères nommés, et un hook partagé donne à chaque boîte de dialogue un piège à focus, la touche Échap, le blocage du défilement et le retour du focus.
- **L’administration** a sa propre structure (barre latérale, barre supérieure, tiroir sur mobile) et une garde qui redirige les visiteurs non connectés et refuse les comptes non administrateurs. L’éditeur de produit prévient avant de quitter la page avec des modifications non enregistrées.

## Démarrage

### Prérequis

- Node.js **26.15.0** (voir `.nvmrc`) et pnpm **12.29.0**
- Un `voltix-api` en fonctionnement (par défaut `http://localhost:4000`) avec sa base de données

### Installation et lancement

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Le site est alors servi sur <http://localhost:3000>. Pour utiliser l’administration, connectez-vous avec un compte qui a le rôle administrateur dans l’API.

### Variables d’environnement

Côté serveur uniquement. Ne les préfixez jamais par `NEXT_PUBLIC_`.

| Variable                | Obligatoire | Description                                                                         |
| ----------------------- | ----------- | ----------------------------------------------------------------------------------- |
| `API_URL`               | oui         | Adresse de `voltix-api` (le proxy du site l’appelle depuis le serveur)              |
| `SITE_URL`              | oui         | Adresse publique du site (métadonnées et liens absolus)                             |
| `CLOUDINARY_CLOUD_NAME` | non         | Nom du compte Cloudinary pour les images produit. Vide : des images de remplacement |

`.env.example` les liste, et un test le garde cohérent avec le schéma de `src/lib/env.ts`. Les vraies valeurs vont dans `.env.local`, ignoré par Git. Ne commitez jamais de secrets.

## Scripts

| Script               | Rôle                                                    |
| -------------------- | ------------------------------------------------------- |
| `pnpm dev`           | Lance le serveur de développement                       |
| `pnpm build`         | Construit la version de production                      |
| `pnpm start`         | Sert la version de production                           |
| `pnpm lint`          | ESLint, aucun avertissement toléré                      |
| `pnpm typecheck`     | `tsc --noEmit`                                          |
| `pnpm format`        | Formate le code avec Prettier                           |
| `pnpm format:check`  | Vérifie le formatage sans modifier les fichiers         |
| `pnpm test`          | Lance les tests une fois                                |
| `pnpm test:watch`    | Lance les tests en mode watch                           |
| `pnpm test:coverage` | Lance les tests avec un rapport de couverture           |
| `pnpm api:types`     | Régénère les types de l’API à partir de la spec OpenAPI |

## Structure du projet

```
src/
  app/          Routes (App Router) : boutique, compte, administration, proxy de l’API
  components/   Interface partagée : ui/ (boutons, pastilles), layout/, account/, admin/
  features/     Code par domaine : schémas, appels API, formatage, logique pure
  lib/          Client API, env, routes, hooks et utilitaires partagés
openapi/        La spec OpenAPI de l’API
```

## Qualité

- **Les tests** se trouvent à côté du code (`*.spec.ts`, `*.spec.tsx`). La logique pure tourne dans Node, les composants dans jsdom.
- **Hooks Git :** avant chaque commit, lint-staged lance ESLint et Prettier sur les fichiers indexés, et commitlint vérifie le message.
- **Les commits** suivent les [Conventional Commits](https://www.conventionalcommits.org/), avec des lignes de corps de moins de 100 caractères.
- **La CI** (`.github/workflows/ci.yml`) lance la vérification du formatage, le lint, le typecheck, les tests et le build à chaque push sur `main` et sur les pull requests.

## Dépôts liés

- `voltix-api` : l’API REST NestJS (PostgreSQL, Redis, Stripe)
- `voltix-deploy` : la configuration de déploiement (prévue)

## Remarques

- Les paiements fonctionnent uniquement en **mode test** Stripe. Utilisez les cartes de test de Stripe.
- C’est un projet de démonstration : les produits, les prix et les commandes ne sont pas réels.
