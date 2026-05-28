# 🚀 GraphQL Blog API

API GraphQL complète avec Apollo Server (Node.js) + Bonus Lighthouse (Laravel).

---

## 📁 Structure du projet

```
graphql-blog/
├── src/
│   ├── index.js                    ← Point d'entrée Apollo Server
│   ├── schema/
│   │   └── typeDefs.js             ← Schéma GraphQL (SDL)
│   ├── resolvers/
│   │   └── resolvers.js            ← Tous les resolvers
│   ├── models/
│   │   └── store.js                ← Store in-memory (simule une DB)
│   ├── middleware/
│   │   └── auth.js                 ← JWT (génération, vérification, guards)
│   └── utils/
│       └── dataloader.js           ← DataLoader anti-N+1 (Bonus 2)
├── laravel-lighthouse/             ← Bonus 3 : Laravel + Lighthouse
│   ├── graphql/schema.graphql
│   ├── app/Models/
│   ├── app/GraphQL/Mutations/
│   └── database/migrations/
├── SANDBOX_QUERIES.graphql         ← Toutes les requêtes de test
├── package.json
└── README.md
```

---

## ⚡ Démarrage rapide (Node.js)

### Prérequis
- Node.js >= 18

### Installation

```bash
npm install
npm start
# ou en mode watch :
npm run dev
```

L'API sera disponible sur **http://localhost:4000**
Apollo Sandbox s'ouvre automatiquement dans le navigateur.

---

## 🔐 Authentification JWT

### 1. Obtenir un token

```graphql
mutation Login {
  login(email: "alice@example.com", password: "password123") {
    token
    user { id name }
  }
}
```

### 2. Utiliser le token

Dans Apollo Sandbox → onglet **Headers** :
```json
{
  "Authorization": "Bearer eyJhbGci..."
}
```

### Comptes de test
| Email | Mot de passe |
|-------|-------------|
| alice@example.com | password123 |
| bob@example.com | secret456 |

---

## 📋 Opérations disponibles

### Queries

| Operation | Auth | Description |
|-----------|------|-------------|
| `users` | ❌ | Liste tous les utilisateurs |
| `user(id)` | ❌ | Utilisateur par ID |
| `posts(page, limit)` | ❌ | Posts paginés |
| `post(id)` | ❌ | Post par ID |
| `me` | ✅ JWT | Utilisateur connecté |

### Mutations

| Operation | Auth | Description |
|-----------|------|-------------|
| `login(email, password)` | ❌ | Authentification → JWT |
| `createPost(input)` | ✅ JWT | Créer un post |
| `updatePost(id, input)` | ✅ JWT + propriétaire | Modifier un post |
| `deletePost(id)` | ✅ JWT + propriétaire | Supprimer un post |

---

## 🎯 Bonus 1 — Pagination

La query `posts` accepte `page` et `limit` :

```graphql
query {
  posts(page: 1, limit: 3) {
    data {
      id
      title
      author { name }
    }
    total         # nombre total de posts
    page          # page courante
    totalPages    # nombre total de pages
    hasNextPage   # true si page suivante disponible
    hasPreviousPage
  }
}
```

---

## 🚀 Bonus 2 — DataLoader (anti N+1)

### Le problème sans DataLoader

Pour une query `posts` retournant 5 posts, chaque `Post.author` déclenche
une requête DB séparée → **6 requêtes** (1 posts + 5 authors).

### La solution avec DataLoader

```
Post 1 → author(id: "1") ─┐
Post 2 → author(id: "2") ─┤─→ [batch] getUsersByIds(["1","2","1","2","1"])
Post 3 → author(id: "1") ─┤       ↓
Post 4 → author(id: "2") ─┤   1 seule requête DB
Post 5 → author(id: "1") ─┘
```

Les IDs sont collectés pendant le tick d'event loop, puis envoyés en **une seule requête groupée**. Le cache évite de recharger le même utilisateur deux fois.

**Voir dans la console** : lancez `TestDataLoaderN1` dans le Sandbox et observez les logs :
```
[DataLoader] Batch load users: [1, 2]  ← UN seul batch pour 5 posts !
```

---

## 🐘 Bonus 3 — Laravel Lighthouse

### Installation

```bash
composer create-project laravel/laravel lighthouse-blog
cd lighthouse-blog
composer require nuwave/lighthouse
composer require laravel/sanctum

# Copier les fichiers du dossier laravel-lighthouse/
php artisan migrate
php artisan db:seed
```

### Configuration

Dans `config/auth.php`, utiliser le guard Sanctum pour l'API GraphQL :
```php
'defaults' => [
    'guard' => 'sanctum',
    'passwords' => 'users',
],
```

### Avantages Lighthouse vs Apollo

| Fonctionnalité | Apollo (Node.js) | Lighthouse (Laravel) |
|----------------|-----------------|---------------------|
| DataLoader | Manuel | **Automatique** via `@belongsTo` |
| Pagination | Manuel | **Natif** via `@paginate` |
| Auth guard | Manuel (`requireAuth`) | **Directive** `@guard` |
| CRUD simple | Manuel | **Directive** `@create`, `@update`, `@delete` |

---

## 🧪 Tests dans Apollo Sandbox

Ouvrir **http://localhost:4000** puis copier-coller les requêtes depuis `SANDBOX_QUERIES.graphql`.

### Ordre recommandé pour les tests :

1. `LoginAlice` → copier le token
2. Configurer le header `Authorization: Bearer <token>`
3. `GetAllPosts` → vérifier la liste
4. `TestDataLoaderN1` → observer les logs DataLoader
5. `GetPostsPage1` + `GetPostsPage2` → tester la pagination
6. `CreatePost` → créer un post
7. `UpdatePost` → modifier le post créé
8. `DeletePost` → supprimer
9. `CreatePostSansToken` → vérifier l'erreur 🔒
10. `LoginBob` + `DeletePostAutreUser(id:"1")` → vérifier l'erreur 🚫

---

## 🛠 Technologies

- **Apollo Server 4** — Serveur GraphQL
- **GraphQL.js 16** — Core GraphQL
- **jsonwebtoken** — Génération/vérification JWT
- **bcryptjs** — Hash des mots de passe
- **DataLoader** — Batching et cache (anti-N+1)
- **uuid** — Génération d'IDs
- **Laravel 11 + Lighthouse 6** (Bonus 3)
