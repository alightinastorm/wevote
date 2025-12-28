import { pgTable, text, timestamp, uuid, integer } from "drizzle-orm/pg-core";

import { nations } from "./nations";

export const parties = pgTable("parties", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(), // URL-friendly slug (e.g., "republican-party")
  abbreviation: text("abbreviation"), // e.g., "GOP", "DNC"
  description: text("description"),
  logoUrl: text("logo_url"),
  color: text("color"), // hex color for UI representation
  nationId: uuid("nation_id")
    .notNull()
    .references(() => nations.id, { onDelete: "cascade" }),
  upvotes: integer("upvotes").notNull().default(0),
  downvotes: integer("downvotes").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Party = typeof parties.$inferSelect;
export type NewParty = typeof parties.$inferInsert;
