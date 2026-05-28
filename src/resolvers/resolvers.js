import bcrypt from 'bcryptjs';
import { db } from '../models/store.js';
import { generateToken, requireAuth, requireOwnership } from '../middleware/auth.js';

export const resolvers = {
  // ─── Custom Scalar ─────────────────────────────────────────────────────────
  DateTime: {
    // Passe les chaînes ISO directement (string → string)
    __serialize: (value) => value,
    __parseValue: (value) => value,
    __parseLiteral: (ast) => ast.value,
  },

  // ─── Query Resolvers ───────────────────────────────────────────────────────
  Query: {
    /**
     * users — Retourne tous les utilisateurs
     */
    users: () => {
      return db.getUsers();
    },

    /**
     * user(id) — Retourne un utilisateur par ID
     */
    user: (_, { id }) => {
      const user = db.getUserById(id);
      if (!user) throw new Error(`Utilisateur ${id} introuvable`);
      return user;
    },

    /**
     * posts(page, limit) — BONUS 1 : Pagination offset-based
     * Retourne un objet PostConnection avec métadonnées de pagination
     */
    posts: (_, { page = 1, limit = 10 }) => {
      if (page < 1) throw new Error('page doit être >= 1');
      if (limit < 1 || limit > 100) throw new Error('limit doit être entre 1 et 100');
      return db.getPosts({ page, limit });
    },

    /**
     * post(id) — Retourne un post par ID
     */
    post: (_, { id }) => {
      const post = db.getPostById(id);
      if (!post) throw new Error(`Post ${id} introuvable`);
      return post;
    },

    /**
     * me — Retourne l'utilisateur authentifié (JWT requis)
     */
    me: (_, __, context) => {
      return requireAuth(context);
    },
  },

  // ─── Mutation Resolvers ────────────────────────────────────────────────────
  Mutation: {
    /**
     * login — Authentifie un utilisateur et retourne un JWT
     */
    login: async (_, { email, password }) => {
      const user = db.getUserByEmail(email);
      if (!user) {
        throw new Error('Email ou mot de passe incorrect');
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        throw new Error('Email ou mot de passe incorrect');
      }

      const token = generateToken(user);
      return { token, user };
    },

    /**
     * createPost — Crée un post (JWT requis)
     */
    createPost: (_, { input }, context) => {
      const currentUser = requireAuth(context);
      return db.createPost({ ...input, authorId: currentUser.id });
    },

    /**
     * updatePost — Met à jour un post (JWT requis + propriétaire uniquement)
     */
    updatePost: (_, { id, input }, context) => {
      requireAuth(context);
      const post = db.getPostById(id);
      if (!post) throw new Error(`Post ${id} introuvable`);
      requireOwnership(context, post.authorId, 'post');
      return db.updatePost(id, input);
    },

    /**
     * deletePost — Supprime un post (JWT requis + propriétaire uniquement)
     */
    deletePost: (_, { id }, context) => {
      requireAuth(context);
      const post = db.getPostById(id);
      if (!post) throw new Error(`Post ${id} introuvable`);
      requireOwnership(context, post.authorId, 'post');
      return db.deletePost(id);
    },
  },

  // ─── Type Resolvers ────────────────────────────────────────────────────────

  /**
   * Post — résoudre les champs calculés
   */
  Post: {
    /**
     * BONUS 2 — DataLoader anti-N+1
     * Sans DataLoader : 1 requête DB par post → N requêtes pour N posts
     * Avec DataLoader : 1 seule requête groupée pour tous les auteurs
     */
    author: (post, _, { loaders }) => {
      return loaders.userLoader.load(post.authorId);
    },

    comments: (post) => {
      return db.getCommentsByPostId(post.id);
    },
  },

  /**
   * User — résoudre les champs calculés
   */
  User: {
    posts: (user, _, { loaders }) => {
      return loaders.postsByAuthorLoader.load(user.id);
    },

    comments: (user) => {
      return db.getCommentsByAuthorId(user.id);
    },
  },

  /**
   * Comment — résoudre les relations
   */
  Comment: {
    author: (comment, _, { loaders }) => {
      return loaders.userLoader.load(comment.authorId);
    },

    post: (comment) => {
      return db.getPostById(comment.postId);
    },
  },
};
