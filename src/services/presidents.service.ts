import { eq, desc, sql, and } from "drizzle-orm";

import { db } from "@/db";
import { presidents, nations, parties, type President, type NewPresident } from "@/db/schema";

export type PresidentWithRelations = President & {
  nation: { name: string; code: string };
  party: { name: string; abbreviation: string | null } | null;
};
export type PresidentWithScore = President & { score: number };

export const PresidentsService = {
  async getAll(): Promise<President[]> {
    return db.select().from(presidents).orderBy(presidents.name);
  },

  async getByNation(nationId: string): Promise<President[]> {
    return db.select().from(presidents).where(eq(presidents.nationId, nationId)).orderBy(desc(presidents.termStart));
  },

  async getCurrentByNation(nationId: string): Promise<President | undefined> {
    const result = await db
      .select()
      .from(presidents)
      .where(and(eq(presidents.nationId, nationId), eq(presidents.isCurrent, true)))
      .limit(1);
    return result[0];
  },

  async getAllCurrent(): Promise<President[]> {
    return db.select().from(presidents).where(eq(presidents.isCurrent, true)).orderBy(presidents.name);
  },

  async getById(id: string): Promise<President | undefined> {
    const result = await db.select().from(presidents).where(eq(presidents.id, id)).limit(1);
    return result[0];
  },

  async getBySlug(slug: string): Promise<President | undefined> {
    const result = await db.select().from(presidents).where(eq(presidents.slug, slug)).limit(1);
    return result[0];
  },

  async getByIdWithRelations(id: string): Promise<PresidentWithRelations | undefined> {
    const result = await db
      .select({
        id: presidents.id,
        name: presidents.name,
        slug: presidents.slug,
        title: presidents.title,
        bio: presidents.bio,
        imageUrl: presidents.imageUrl,
        birthDate: presidents.birthDate,
        termStart: presidents.termStart,
        termEnd: presidents.termEnd,
        isCurrent: presidents.isCurrent,
        nationId: presidents.nationId,
        partyId: presidents.partyId,
        upvotes: presidents.upvotes,
        downvotes: presidents.downvotes,
        createdAt: presidents.createdAt,
        updatedAt: presidents.updatedAt,
        nation: {
          name: nations.name,
          code: nations.code,
        },
        party: {
          name: parties.name,
          abbreviation: parties.abbreviation,
        },
      })
      .from(presidents)
      .innerJoin(nations, eq(presidents.nationId, nations.id))
      .leftJoin(parties, eq(presidents.partyId, parties.id))
      .where(eq(presidents.id, id))
      .limit(1);
    return result[0];
  },

  async getTopByNation(nationId: string, limit = 10): Promise<PresidentWithScore[]> {
    const result = await db
      .select({
        id: presidents.id,
        name: presidents.name,
        slug: presidents.slug,
        title: presidents.title,
        bio: presidents.bio,
        imageUrl: presidents.imageUrl,
        birthDate: presidents.birthDate,
        termStart: presidents.termStart,
        termEnd: presidents.termEnd,
        isCurrent: presidents.isCurrent,
        nationId: presidents.nationId,
        partyId: presidents.partyId,
        upvotes: presidents.upvotes,
        downvotes: presidents.downvotes,
        createdAt: presidents.createdAt,
        updatedAt: presidents.updatedAt,
        score: sql<number>`${presidents.upvotes} - ${presidents.downvotes}`.as("score"),
      })
      .from(presidents)
      .where(eq(presidents.nationId, nationId))
      .orderBy(desc(sql`${presidents.upvotes} - ${presidents.downvotes}`))
      .limit(limit);
    return result;
  },

  async create(data: NewPresident): Promise<President> {
    const result = await db.insert(presidents).values(data).returning();
    return result[0];
  },

  async update(id: string, data: Partial<NewPresident>): Promise<President | undefined> {
    const result = await db
      .update(presidents)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(presidents.id, id))
      .returning();
    return result[0];
  },

  async incrementUpvotes(id: string): Promise<President | undefined> {
    const result = await db
      .update(presidents)
      .set({ upvotes: sql`${presidents.upvotes} + 1`, updatedAt: new Date() })
      .where(eq(presidents.id, id))
      .returning();
    return result[0];
  },

  async decrementUpvotes(id: string): Promise<President | undefined> {
    const result = await db
      .update(presidents)
      .set({ upvotes: sql`GREATEST(${presidents.upvotes} - 1, 0)`, updatedAt: new Date() })
      .where(eq(presidents.id, id))
      .returning();
    return result[0];
  },

  async incrementDownvotes(id: string): Promise<President | undefined> {
    const result = await db
      .update(presidents)
      .set({ downvotes: sql`${presidents.downvotes} + 1`, updatedAt: new Date() })
      .where(eq(presidents.id, id))
      .returning();
    return result[0];
  },

  async decrementDownvotes(id: string): Promise<President | undefined> {
    const result = await db
      .update(presidents)
      .set({ downvotes: sql`GREATEST(${presidents.downvotes} - 1, 0)`, updatedAt: new Date() })
      .where(eq(presidents.id, id))
      .returning();
    return result[0];
  },

  async delete(id: string): Promise<boolean> {
    const result = await db.delete(presidents).where(eq(presidents.id, id)).returning();
    return result.length > 0;
  },
};
