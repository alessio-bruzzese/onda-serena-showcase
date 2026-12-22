# Onda Serena

Site web et outil de gestion pour une conciergerie de locations saisonnières sur la Côte Bleue.

**Site en ligne : [onda-serena.vercel.app](https://onda-serena.vercel.app)**

![Page d'accueil](docs/accueil.png)

> Ce dépôt est une version de présentation. Les données, coordonnées, documents clients et témoignages réels ont été retirés ou remplacés par des exemples.

## Fonctionnalités

**Site public**
- Présentation des services, blog et annonces de logements
- Formulaire d'envoi d'un guide par email, avec limitation du nombre de requêtes

**Espace client**
- Inscription par email ou avec Google
- Demande, suivi et annulation de réservations
- Gestion du profil

**Espace admin**
- Gestion des réservations, utilisateurs, services, articles et annonces
- Import d'une annonce Airbnb à partir de son URL
- Suivi des propriétaires et des séjours, calcul des commissions et factures PDF
- Newsletter, relances automatiques par email et export CSV/JSON

## Technologies

- **Next.js 16** (App Router, Server Actions), **React 19**, **TypeScript**
- **Tailwind CSS 4**, Radix UI, Framer Motion
- **Firebase** : Firestore et connexion Google
- **NextAuth** : sessions JWT et rôles `CLIENT` / `ADMIN`
- **Zod** et React Hook Form pour la validation
- **Resend** pour les emails, **@react-pdf/renderer** pour les factures
- Hébergement et tâche planifiée sur **Vercel**

## Organisation

```
src/
├── app/
│   ├── (marketing)/   pages publiques
│   ├── (auth)/        connexion et inscription
│   ├── (dashboard)/   espaces client et admin
│   └── api/           routes API et tâche planifiée
├── components/        composants React
├── lib/               authentification, emails, Firebase, validation
└── types/             types partagés
```

Le middleware protège les pages privées, et les actions admin revérifient le rôle côté serveur.

## Lancer le projet

Il faut Node.js 20.9 ou plus et un projet Firebase.

```bash
npm install
cp .env.example .env.local   # puis renseigner les valeurs
npm run dev
```

Les pages qui lisent Firestore, ainsi que `npm run build`, ont besoin d'une clé de compte de service Firebase valide.

Pour créer un admin : inscrivez-vous, puis passez le champ `role` de votre document `users` à `ADMIN` dans Firestore.

## Limites connues

- Pas encore de tests automatisés
- Quelques erreurs TypeScript et ESLint restent à corriger

## Droits

Code publié pour consultation. Tous droits réservés, y compris sur le nom et le logo Onda Serena.
