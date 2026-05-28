import jwt from 'jsonwebtoken';

export const JWT_SECRET = process.env.JWT_SECRET || 'graphql_blog_super_secret_key_2024';
export const JWT_EXPIRES_IN = '7d';

/**
 * Génère un token JWT pour un utilisateur
 */
export function generateToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Vérifie et décode un token JWT
 * Retourne le payload ou null si invalide
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

/**
 * Extrait le token du header Authorization: Bearer <token>
 */
export function extractToken(req) {
  const authHeader = req?.headers?.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return null;
}

/**
 * Guard — lance une erreur si l'utilisateur n'est pas authentifié
 */
export function requireAuth(context) {
  if (!context.currentUser) {
    throw new Error('🔒 Non authentifié — fournissez un token JWT valide (Authorization: Bearer <token>)');
  }
  return context.currentUser;
}

/**
 * Guard — vérifie que l'utilisateur est le propriétaire d'une ressource
 */
export function requireOwnership(context, ownerId, resourceName = 'ressource') {
  const user = requireAuth(context);
  if (user.id !== ownerId) {
    throw new Error(`🚫 Accès refusé — vous n'êtes pas l'auteur de cette ${resourceName}`);
  }
  return user;
}
