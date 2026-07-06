import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Prisma CLI (migrate, studio) uses this URL.
    // Use your DIRECT (non-pooled) Neon URL here — migrations need a direct connection.
    url: env("DIRECT_URL"),
  },
});