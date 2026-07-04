import { defineConfig } from "prisma/config";

// Load environment variables from .env file using native Node.js feature
try {
  process.loadEnvFile();
} catch (e) {
  // Ignore if .env doesn't exist
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.DATABASE_URL || "postgresql://placeholder:placeholder@localhost:5432/db",
  },
  migrations: {
    seed: "npx tsx prisma/seed.ts",
  },
});
