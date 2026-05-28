import DataLoader from 'dataloader';
import { db } from '../models/store.js';

/**
 * BONUS 2 — DataLoader pour éviter le problème N+1
 *
 * Problème N+1 sans DataLoader :
 *   Pour 10 posts, GraphQL ferait 10 requêtes DB séparées pour récupérer
 *   l'auteur de chaque post (Post.author).
 *
 * Solution avec DataLoader :
 *   Les IDs sont collectés (batched) pendant un tick d'event loop,
 *   puis envoyés en UNE SEULE requête groupée.
 *   Le cache évite de recharger le même utilisateur deux fois.
 */

/**
 * Crée un DataLoader pour les utilisateurs
 * Batch function : reçoit un tableau d'IDs, retourne les users dans le même ordre
 */
export function createUserLoader() {
  return new DataLoader(async (userIds) => {
    console.log(`[DataLoader] Batch load users: [${userIds.join(', ')}]`);
    // Un seul appel DB pour tous les IDs
    const users = db.getUsersByIds(userIds);
    return users;
  });
}

/**
 * Crée un DataLoader pour les posts par auteur
 * Utilisé pour résoudre User.posts en évitant N+1
 */
export function createPostsByAuthorLoader() {
  return new DataLoader(async (authorIds) => {
    console.log(`[DataLoader] Batch load posts by authors: [${authorIds.join(', ')}]`);
    // Retourne un tableau de tableaux de posts (un par authorId)
    return db.getPostsByAuthorIds(authorIds);
  });
}

/**
 * Crée tous les loaders — appelé une fois par requête GraphQL (dans le contexte)
 */
export function createLoaders() {
  return {
    userLoader: createUserLoader(),
    postsByAuthorLoader: createPostsByAuthorLoader(),
  };
}
