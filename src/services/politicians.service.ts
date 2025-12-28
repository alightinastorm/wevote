import { eq, desc, sql } from "drizzle-orm";

import { db } from "@/db";
import { politicians, nations, parties, type Politician, type NewPolitician } from "@/db/schema";

export type PoliticianWithRelations = Politician & {
  nation: { name: string; code: string };
  party: { name: string; abbreviation: string | null } | null;
};
export type PoliticianWithScore = Politician & { score: number };

export const PoliticiansService = {
  async getAll(): Promise<Politician[]> {
    return db.select().from(politicians).orderBy(politicians.name);
  },

  async getByNation(nationId: string): Promise<Politician[]> {
    return db.select().from(politicians).where(eq(politicians.nationId, nationId)).orderBy(politicians.name);
  },

  async getByParty(partyId: string): Promise<Politician[]> {
    return db.select().from(politicians).where(eq(politicians.partyId, partyId)).orderBy(politicians.name);
  },

  async getById(id: string): Promise<Politician | undefined> {
    const result = await db.select().from(politicians).where(eq(politicians.id, id)).limit(1);
    return result[0];
  },

  async getBySlug(slug: string): Promise<Politician | undefined> {
    const result = await db.select().from(politicians).where(eq(politicians.slug, slug)).limit(1);
    return result[0];
  },

  async getByIdWithRelations(id: string): Promise<PoliticianWithRelations | undefined> {
    const result = await db
      .select({
        id: politicians.id,
        name: politicians.name,
        slug: politicians.slug,
        title: politicians.title,
        bio: politicians.bio,
        imageUrl: politicians.imageUrl,
        birthDate: politicians.birthDate,
        nationId: politicians.nationId,
        partyId: politicians.partyId,
        upvotes: politicians.upvotes,
        downvotes: politicians.downvotes,
        createdAt: politicians.createdAt,
        updatedAt: politicians.updatedAt,
        nation: {
          name: nations.name,
          code: nations.code,
        },
        party: {
          name: parties.name,
          abbreviation: parties.abbreviation,
        },
      })
      .from(politicians)
      .innerJoin(nations, eq(politicians.nationId, nations.id))
      .leftJoin(parties, eq(politicians.partyId, parties.id))
      .where(eq(politicians.id, id))
      .limit(1);
    return result[0];
  },

  async getTopByNation(nationId: string, limit = 10): Promise<PoliticianWithScore[]> {
    const result = await db
      .select({
        id: politicians.id,
        name: politicians.name,
        slug: politicians.slug,
        title: politicians.title,
        bio: politicians.bio,
        imageUrl: politicians.imageUrl,
        birthDate: politicians.birthDate,
        nationId: politicians.nationId,
        partyId: politicians.partyId,
        upvotes: politicians.upvotes,
        downvotes: politicians.downvotes,
        createdAt: politicians.createdAt,
        updatedAt: politicians.updatedAt,
        score: sql<number>`${politicians.upvotes} - ${politicians.downvotes}`.as("score"),
      })
      .from(politicians)
      .where(eq(politicians.nationId, nationId))
      .orderBy(desc(sql`${politicians.upvotes} - ${politicians.downvotes}`))
      .limit(limit);
    return result;
  },

  async create(data: NewPolitician): Promise<Politician> {
    const result = await db.insert(politicians).values(data).returning();
    return result[0];
  },

  async update(id: string, data: Partial<NewPolitician>): Promise<Politician | undefined> {
    const result = await db
      .update(politicians)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(politicians.id, id))
      .returning();
    return result[0];
  },

  async incrementUpvotes(id: string): Promise<Politician | undefined> {
    const result = await db
      .update(politicians)
      .set({ upvotes: sql`${politicians.upvotes} + 1`, updatedAt: new Date() })
      .where(eq(politicians.id, id))
      .returning();
    return result[0];
  },

  async decrementUpvotes(id: string): Promise<Politician | undefined> {
    const result = await db
      .update(politicians)
      .set({ upvotes: sql`GREATEST(${politicians.upvotes} - 1, 0)`, updatedAt: new Date() })
      .where(eq(politicians.id, id))
      .returning();
    return result[0];
  },

  async incrementDownvotes(id: string): Promise<Politician | undefined> {
    const result = await db
      .update(politicians)
      .set({ downvotes: sql`${politicians.downvotes} + 1`, updatedAt: new Date() })
      .where(eq(politicians.id, id))
      .returning();
    return result[0];
  },

  async decrementDownvotes(id: string): Promise<Politician | undefined> {
    const result = await db
      .update(politicians)
      .set({ downvotes: sql`GREATEST(${politicians.downvotes} - 1, 0)`, updatedAt: new Date() })
      .where(eq(politicians.id, id))
      .returning();
    return result[0];
  },

  async delete(id: string): Promise<boolean> {
    const result = await db.delete(politicians).where(eq(politicians.id, id)).returning();
    return result.length > 0;
  },
};
