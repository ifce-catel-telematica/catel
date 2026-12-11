import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // O NixOS já injeta essa variável no ambiente
    url: process.env.DATABASE_URL,
  },
});
