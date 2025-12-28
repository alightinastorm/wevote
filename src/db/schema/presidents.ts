import { pgTable, text, timestamp, uuid, integer, date, boolean } from "drizzle-orm/pg-core";

import { nations } from "./nations";
import { parties } from "./parties";

export const presidents = pgTable("presidents", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(), // URL-friendly slug (e.g., "joe-biden")
  title: text("title").notNull().default("President"), // e.g., "President", "Prime Minister", "Chancellor"
  bio: text("bio"),
  imageUrl: text("image_url"),
  birthDate: date("birth_date"),
  termStart: date("term_start"),
  termEnd: date("term_end"),
  isCurrent: boolean("is_current").notNull().default(false),
  nationId: uuid("nation_id")
    .notNull()
    .references(() => nations.id, { onDelete: "cascade" }),
  partyId: uuid("party_id").references(() => parties.id, {
    onDelete: "set null",
  }),
  upvotes: integer("upvotes").notNull().default(0),
  downvotes: integer("downvotes").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type President = typeof presidents.$inferSelect;
export type NewPresident = typeof presidents.$inferInsert;
