import type { Config } from "drizzle-kit";

export default {
  dialect: "mysql",
  schema: "./shared/schema-mysql.ts",
  out: "./migrations-mysql",
  dbCredentials: {
    url: process.env.CUSTOM_DATABASE_URL!,
  },
} satisfies Config;