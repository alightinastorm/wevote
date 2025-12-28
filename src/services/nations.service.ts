import { eq } from "drizzle-orm";

import { db } from "@/db";
import { nations, type Nation, type NewNation } from "@/db/schema";

export const NationsService = {
  async getAll(): Promise<Nation[]> {
    return db.select().from(nations).orderBy(nations.name);
  },

  async getById(id: string): Promise<Nation | undefined> {
    const result = await db.select().from(nations).where(eq(nations.id, id)).limit(1);
    return result[0];
  },

  async getByCode(code: string): Promise<Nation | undefined> {
    const result = await db.select().from(nations).where(eq(nations.code, code)).limit(1);
    return result[0];
  },

  async getBySlug(slug: string): Promise<Nation | undefined> {
    const result = await db.select().from(nations).where(eq(nations.slug, slug)).limit(1);
    return result[0];
  },

  async create(data: NewNation): Promise<Nation> {
    const result = await db.insert(nations).values(data).returning();
    return result[0];
  },

  async update(id: string, data: Partial<NewNation>): Promise<Nation | undefined> {
    const result = await db
      .update(nations)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(nations.id, id))
      .returning();
    return result[0];
  },

  async delete(id: string): Promise<boolean> {
    const result = await db.delete(nations).where(eq(nations.id, id)).returning();
    return result.length > 0;
  },
};
