import { eq, desc, sql } from "drizzle-orm";

import { db } from "@/db";
import { parties, nations, type Party, type NewParty } from "@/db/schema";

export type PartyWithNation = Party & { nation: { name: string; code: string } };
export type PartyWithScore = Party & { score: number };

export const PartiesService = {
  async getAll(): Promise<Party[]> {
    return db.select().from(parties).orderBy(parties.name);
  },

  async getByNation(nationId: string): Promise<Party[]> {
    return db.select().from(parties).where(eq(parties.nationId, nationId)).orderBy(parties.name);
  },

  async getById(id: string): Promise<Party | undefined> {
    const result = await db.select().from(parties).where(eq(parties.id, id)).limit(1);
    return result[0];
  },

  async getBySlug(slug: string): Promise<Party | undefined> {
    const result = await db.select().from(parties).where(eq(parties.slug, slug)).limit(1);
    return result[0];
  },

  async getByIdWithNation(id: string): Promise<PartyWithNation | undefined> {
    const result = await db
      .select({
        id: parties.id,
        name: parties.name,
        slug: parties.slug,
        abbreviation: parties.abbreviation,
        description: parties.description,
        logoUrl: parties.logoUrl,
        color: parties.color,
        nationId: parties.nationId,
        upvotes: parties.upvotes,
        downvotes: parties.downvotes,
        createdAt: parties.createdAt,
        updatedAt: parties.updatedAt,
        nation: {
          name: nations.name,
          code: nations.code,
        },
      })
      .from(parties)
      .innerJoin(nations, eq(parties.nationId, nations.id))
      .where(eq(parties.id, id))
      .limit(1);
    return result[0];
  },

  async getTopByNation(nationId: string, limit = 10): Promise<PartyWithScore[]> {
    const result = await db
      .select({
        id: parties.id,
        name: parties.name,
        slug: parties.slug,
        abbreviation: parties.abbreviation,
        description: parties.description,
        logoUrl: parties.logoUrl,
        color: parties.color,
        nationId: parties.nationId,
        upvotes: parties.upvotes,
        downvotes: parties.downvotes,
        createdAt: parties.createdAt,
        updatedAt: parties.updatedAt,
        score: sql<number>`${parties.upvotes} - ${parties.downvotes}`.as("score"),
      })
      .from(parties)
      .where(eq(parties.nationId, nationId))
      .orderBy(desc(sql`${parties.upvotes} - ${parties.downvotes}`))
      .limit(limit);
    return result;
  },

  async create(data: NewParty): Promise<Party> {
    const result = await db.insert(parties).values(data).returning();
    return result[0];
  },

  async update(id: string, data: Partial<NewParty>): Promise<Party | undefined> {
    const result = await db
      .update(parties)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(parties.id, id))
      .returning();
    return result[0];
  },

  async incrementUpvotes(id: string): Promise<Party | undefined> {
    const result = await db
      .update(parties)
      .set({ upvotes: sql`${parties.upvotes} + 1`, updatedAt: new Date() })
      .where(eq(parties.id, id))
      .returning();
    return result[0];
  },

  async decrementUpvotes(id: string): Promise<Party | undefined> {
    const result = await db
      .update(parties)
      .set({ upvotes: sql`GREATEST(${parties.upvotes} - 1, 0)`, updatedAt: new Date() })
      .where(eq(parties.id, id))
      .returning();
    return result[0];
  },

  async incrementDownvotes(id: string): Promise<Party | undefined> {
    const result = await db
      .update(parties)
      .set({ downvotes: sql`${parties.downvotes} + 1`, updatedAt: new Date() })
      .where(eq(parties.id, id))
      .returning();
    return result[0];
  },

  async decrementDownvotes(id: string): Promise<Party | undefined> {
    const result = await db
      .update(parties)
      .set({ downvotes: sql`GREATEST(${parties.downvotes} - 1, 0)`, updatedAt: new Date() })
      .where(eq(parties.id, id))
      .returning();
    return result[0];
  },

  async delete(id: string): Promise<boolean> {
    const result = await db.delete(parties).where(eq(parties.id, id)).returning();
    return result.length > 0;
  },
};
