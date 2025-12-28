import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const nations = pgTable("nations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  code: text("code").notNull().unique(), // ISO 3166-1 alpha-2 code (e.g., "US", "FR")
  slug: text("slug").notNull().unique(), // URL-friendly slug (e.g., "united-states")
  flagUrl: text("flag_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Nation = typeof nations.$inferSelect;
export type NewNation = typeof nations.$inferInsert;
