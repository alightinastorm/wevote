import { pgTable, text, timestamp, uuid, integer } from "drizzle-orm/pg-core";

import { nations } from "./nations";

export const policyCategories = pgTable("policy_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(), // e.g., "Healthcare", "Economy", "Immigration"
  slug: text("slug").notNull().unique(), // URL-friendly slug
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const policies = pgTable("policies", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(), // URL-friendly slug
  description: text("description").notNull(),
  summary: text("summary"), // Short summary for previews
  categoryId: uuid("category_id").references(() => policyCategories.id, {
    onDelete: "set null",
  }),
  nationId: uuid("nation_id")
    .notNull()
    .references(() => nations.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("proposed"), // proposed, active, rejected, expired
  upvotes: integer("upvotes").notNull().default(0),
  downvotes: integer("downvotes").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type PolicyCategory = typeof policyCategories.$inferSelect;
export type NewPolicyCategory = typeof policyCategories.$inferInsert;
export type Policy = typeof policies.$inferSelect;
export type NewPolicy = typeof policies.$inferInsert;
