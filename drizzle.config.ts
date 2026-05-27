import { defineConfig } from 'drizzle-kit';

// 本番/dev は Neon(Postgres)。DATABASE_URL は .env.local（server side のみ、O25）。
export default defineConfig({
  schema: './src/db/schema.ts',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? 'postgresql://localhost:5432/nazebako',
  },
  verbose: true,
  strict: true,
});
