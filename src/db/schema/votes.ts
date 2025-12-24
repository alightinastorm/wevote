import { pgTable, text, timestamp, uuid, integer, uniqueIndex } from "drizzle-orm/pg-core";

import { user } from "./auth";
import { politicians } from "./politicians";
import { parties } from "./parties";
import { presidents } from "./presidents";
import { policies } from "./policies";

// Enum-like type for voteable entity types
export type VoteableType = "politician" | "party" | "president" | "policy";

// Generic votes table - each user can have ONE vote per entity
export const votes = pgTable(
  "votes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    entityType: text("entity_type").notNull().$type<VoteableType>(), // 'politician', 'party', 'president', 'policy'
    entityId: uuid("entity_id").notNull(),
    value: integer("value").notNull(), // 1 for upvote, -1 for downvote
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    // Each user can only vote once per entity
    uniqueIndex("unique_user_entity_vote").on(table.userId, table.entityType, table.entityId),
  ]
);

// Separate tables for tracking votes with proper foreign keys (for data integrity)
// These mirror the generic votes table but with proper FK constraints

export const politicianVotes = pgTable(
  "politician_votes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    politicianId: uuid("politician_id")
      .notNull()
      .references(() => politicians.id, { onDelete: "cascade" }),
    value: integer("value").notNull(), // 1 for upvote, -1 for downvote
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("unique_user_politician_vote").on(table.userId, table.politicianId)]
);

export const partyVotes = pgTable(
  "party_votes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    partyId: uuid("party_id")
      .notNull()
      .references(() => parties.id, { onDelete: "cascade" }),
    value: integer("value").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("unique_user_party_vote").on(table.userId, table.partyId)]
);

export const presidentVotes = pgTable(
  "president_votes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    presidentId: uuid("president_id")
      .notNull()
      .references(() => presidents.id, { onDelete: "cascade" }),
    value: integer("value").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("unique_user_president_vote").on(table.userId, table.presidentId)]
);

export const policyVotes = pgTable(
  "policy_votes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    policyId: uuid("policy_id")
      .notNull()
      .references(() => policies.id, { onDelete: "cascade" }),
    value: integer("value").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("unique_user_policy_vote").on(table.userId, table.policyId)]
);

// Type exports
export type Vote = typeof votes.$inferSelect;
export type NewVote = typeof votes.$inferInsert;
export type PoliticianVote = typeof politicianVotes.$inferSelect;
export type PartyVote = typeof partyVotes.$inferSelect;
export type PresidentVote = typeof presidentVotes.$inferSelect;
export type PolicyVote = typeof policyVotes.$inferSelect;
