import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { typeDefs } from './schema/typeDefs.js';
import { resolvers } from './resolvers/resolvers.js';
import { extractToken, verifyToken } from './middleware/auth.js';
import { createLoaders } from './utils/dataloader.js';
import { db } from './models/store.js';

// ─── Apollo Server ────────────────────────────────────────────────────────────

const server = new ApolloServer({
  typeDefs,
  resolvers,

  // Formatage des erreurs (cache les stack traces en production)
  formatError: (formattedError, error) => {
    if (process.env.NODE_ENV === 'production') {
      return { message: formattedError.message };
    }
    return formattedError;
  },
});

// ─── Start ────────────────────────────────────────────────────────────────────

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },

  /**
   * Context — exécuté à chaque requête
   * Injecte : currentUser (JWT décodé) + loaders (DataLoader instances)
   */
  context: async ({ req }) => {
    // 1. Extraire et vérifier le JWT
    const token = extractToken(req);
    const payload = token ? verifyToken(token) : null;

    // 2. Charger l'utilisateur depuis le store
    const currentUser = payload ? db.getUserById(payload.userId) : null;

    // 3. Créer des DataLoaders frais par requête (cache isolé)
    const loaders = createLoaders();

    return { currentUser, loaders };
  },
});

console.log(`
╔══════════════════════════════════════════════════════╗
║          🚀  GraphQL Blog API — Apollo Server         ║
╠══════════════════════════════════════════════════════╣
║  Endpoint  :  ${url}                       ║
║  Sandbox   :  ${url} (ouvrir dans le navigateur)  ║
╠══════════════════════════════════════════════════════╣
║  Comptes de test :                                   ║
║    alice@example.com / password123                   ║
║    bob@example.com   / secret456                     ║
╚══════════════════════════════════════════════════════╝
`);
