export const typeDefs = `#graphql

  # ─── Scalars ──────────────────────────────────────────────────────────────────

  scalar DateTime

  # ─── Types ────────────────────────────────────────────────────────────────────

  type User {
    id: ID!
    name: String!
    email: String!
    posts: [Post!]!
    comments: [Comment!]!
    createdAt: DateTime!
  }

  type Post {
    id: ID!
    title: String!
    body: String!
    published: Boolean!
    author: User!          # resolved via DataLoader (Bonus 2 — anti N+1)
    comments: [Comment!]!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Comment {
    id: ID!
    text: String!
    author: User!
    post: Post!
    createdAt: DateTime!
  }

  # ─── Pagination (Bonus 1) ──────────────────────────────────────────────────

  type PostConnection {
    data: [Post!]!
    total: Int!
    page: Int!
    limit: Int!
    totalPages: Int!
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
  }

  # ─── Auth ─────────────────────────────────────────────────────────────────────

  type AuthPayload {
    token: String!
    user: User!
  }

  # ─── Inputs ───────────────────────────────────────────────────────────────────

  input PostInput {
    title: String!
    body: String!
    published: Boolean
  }

  input PostUpdateInput {
    title: String
    body: String
    published: Boolean
  }

  # ─── Queries ──────────────────────────────────────────────────────────────────

  type Query {
    "Retourne tous les utilisateurs"
    users: [User!]!

    "Retourne un utilisateur par ID"
    user(id: ID!): User

    "Retourne les posts avec pagination (Bonus 1)"
    posts(page: Int, limit: Int): PostConnection!

    "Retourne un post par ID"
    post(id: ID!): Post

    "Retourne l'utilisateur connecté (JWT requis)"
    me: User
  }

  # ─── Mutations ────────────────────────────────────────────────────────────────

  type Mutation {
    "Authentification — retourne un JWT"
    login(email: String!, password: String!): AuthPayload!

    "Créer un post [JWT requis]"
    createPost(input: PostInput!): Post!

    "Mettre à jour un post [JWT requis — auteur uniquement]"
    updatePost(id: ID!, input: PostUpdateInput!): Post!

    "Supprimer un post [JWT requis — auteur uniquement]"
    deletePost(id: ID!): Post!
  }
`;
