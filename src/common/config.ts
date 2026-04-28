import * as dotenv from 'dotenv';

dotenv.config();

const NODE_ENV = process.env['NODE_ENV'] ?? 'development';
const PORT = Number(process.env['PORT']) || 4000;
const JWT_SECRET_KEY = process.env['JWT_SECRET_KEY'] ?? 'secret-key';
const USE_FASTIFY = process.env['USE_FASTIFY'] === 'true';
const DATABASE_URL =
  process.env['DATABASE_URL'] ??
  'postgresql://postgres:postgres@localhost:5432/blog_db?schema=public';
const POSTGRES_HOST = process.env['POSTGRES_HOST'] ?? 'localhost';
const POSTGRES_PORT = Number(process.env['POSTGRES_PORT']) || 5432;
const POSTGRES_DB = process.env['POSTGRES_DB'] ?? 'blog_db';
const POSTGRES_USER = process.env['POSTGRES_USER'] ?? 'postgres';
const POSTGRES_PASSWORD = process.env['POSTGRES_PASSWORD'] ?? 'postgres';
const PGADMIN_DEFAULT_EMAIL = process.env['PGADMIN_DEFAULT_EMAIL'] ?? 'admin@example.com';
const PGADMIN_DEFAULT_PASSWORD = process.env['PGADMIN_DEFAULT_PASSWORD'] ?? 'admin';

export {
  DATABASE_URL,
  JWT_SECRET_KEY,
  NODE_ENV,
  PGADMIN_DEFAULT_EMAIL,
  PGADMIN_DEFAULT_PASSWORD,
  PORT,
  POSTGRES_DB,
  POSTGRES_HOST,
  POSTGRES_PASSWORD,
  POSTGRES_PORT,
  POSTGRES_USER,
  USE_FASTIFY,
};
