import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

// ─── In-Memory Store (replaces a real DB) ───────────────────────────────────

const users = [
  {
    id: '1',
    name: 'Alice Dupont',
    email: 'alice@example.com',
    password: bcrypt.hashSync('password123', 10),
    createdAt: new Date('2024-01-01').toISOString(),
  },
  {
    id: '2',
    name: 'Bob Martin',
    email: 'bob@example.com',
    password: bcrypt.hashSync('secret456', 10),
    createdAt: new Date('2024-02-15').toISOString(),
  },
];

const posts = [
  {
    id: '1',
    title: 'Introduction à GraphQL',
    body: 'GraphQL est un langage de requête pour votre API...',
    authorId: '1',
    published: true,
    createdAt: new Date('2024-03-01').toISOString(),
    updatedAt: new Date('2024-03-01').toISOString(),
  },
  {
    id: '2',
    title: 'Apollo Server avec Node.js',
    body: 'Apollo Server est la solution la plus populaire pour créer des APIs GraphQL...',
    authorId: '1',
    published: true,
    createdAt: new Date('2024-03-10').toISOString(),
    updatedAt: new Date('2024-03-10').toISOString(),
  },
  {
    id: '3',
    title: 'JWT Authentication',
    body: 'Sécuriser une API avec des JSON Web Tokens...',
    authorId: '2',
    published: false,
    createdAt: new Date('2024-04-01').toISOString(),
    updatedAt: new Date('2024-04-01').toISOString(),
  },
  {
    id: '4',
    title: 'DataLoader & problème N+1',
    body: 'Comment éviter le problème N+1 avec DataLoader...',
    authorId: '2',
    published: true,
    createdAt: new Date('2024-04-20').toISOString(),
    updatedAt: new Date('2024-04-20').toISOString(),
  },
  {
    id: '5',
    title: 'Pagination dans GraphQL',
    body: 'Implémenter la pagination offset-based et cursor-based...',
    authorId: '1',
    published: true,
    createdAt: new Date('2024-05-01').toISOString(),
    updatedAt: new Date('2024-05-01').toISOString(),
  },
];

const comments = [
  {
    id: '1',
    text: 'Excellent article, très clair !',
    authorId: '2',
    postId: '1',
    createdAt: new Date('2024-03-02').toISOString(),
  },
  {
    id: '2',
    text: 'Merci pour cet article sur Apollo Server.',
    authorId: '1',
    postId: '2',
    createdAt: new Date('2024-03-11').toISOString(),
  },
  {
    id: '3',
    text: 'Très utile pour mon projet !',
    authorId: '2',
    postId: '4',
    createdAt: new Date('2024-04-21').toISOString(),
  },
];

// ─── DB Operations ────────────────────────────────────────────────────────────

export const db = {
  // Users
  getUsers: () => users,
  getUserById: (id) => users.find((u) => u.id === id),
  getUserByEmail: (email) => users.find((u) => u.email === email),
  getUsersByIds: (ids) => ids.map((id) => users.find((u) => u.id === id)),

  // Posts
  getPosts: ({ page = 1, limit = 10 } = {}) => {
    const offset = (page - 1) * limit;
    const paginated = posts.slice(offset, offset + limit);
    return {
      data: paginated,
      total: posts.length,
      page,
      limit,
      totalPages: Math.ceil(posts.length / limit),
      hasNextPage: offset + limit < posts.length,
      hasPreviousPage: page > 1,
    };
  },
  getPostById: (id) => posts.find((p) => p.id === id),
  getPostsByAuthorIds: (authorIds) =>
    authorIds.map((id) => posts.filter((p) => p.authorId === id)),

  createPost: ({ title, body, published = false, authorId }) => {
    const post = {
      id: uuidv4(),
      title,
      body,
      published,
      authorId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    posts.push(post);
    return post;
  },

  updatePost: (id, input) => {
    const idx = posts.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error(`Post ${id} introuvable`);
    posts[idx] = { ...posts[idx], ...input, updatedAt: new Date().toISOString() };
    return posts[idx];
  },

  deletePost: (id) => {
    const idx = posts.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error(`Post ${id} introuvable`);
    const [deleted] = posts.splice(idx, 1);
    return deleted;
  },

  // Comments
  getCommentsByPostId: (postId) => comments.filter((c) => c.postId === postId),
  getCommentsByAuthorId: (authorId) => comments.filter((c) => c.authorId === authorId),
};
