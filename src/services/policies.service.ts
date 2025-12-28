import { eq, desc, sql } from "drizzle-orm";

import { db } from "@/db";
import {
  policies,
  policyCategories,
  nations,
  type Policy,
  type NewPolicy,
  type PolicyCategory,
  type NewPolicyCategory,
} from "@/db/schema";

export type PolicyWithRelations = Policy & {
  nation: { name: string; code: string };
  category: { name: string } | null;
};
export type PolicyWithScore = Policy & { score: number };

export const PolicyCategoriesService = {
  async getAll(): Promise<PolicyCategory[]> {
    return db.select().from(policyCategories).orderBy(policyCategories.name);
  },

  async getById(id: string): Promise<PolicyCategory | undefined> {
    const result = await db.select().from(policyCategories).where(eq(policyCategories.id, id)).limit(1);
    return result[0];
  },

  async create(data: NewPolicyCategory): Promise<PolicyCategory> {
    const result = await db.insert(policyCategories).values(data).returning();
    return result[0];
  },

  async delete(id: string): Promise<boolean> {
    const result = await db.delete(policyCategories).where(eq(policyCategories.id, id)).returning();
    return result.length > 0;
  },
};

export const PoliciesService = {
  async getAll(): Promise<Policy[]> {
    return db.select().from(policies).orderBy(desc(policies.createdAt));
  },

  async getByNation(nationId: string): Promise<Policy[]> {
    return db.select().from(policies).where(eq(policies.nationId, nationId)).orderBy(desc(policies.createdAt));
  },

  async getByCategory(categoryId: string): Promise<Policy[]> {
    return db.select().from(policies).where(eq(policies.categoryId, categoryId)).orderBy(desc(policies.createdAt));
  },

  async getById(id: string): Promise<Policy | undefined> {
    const result = await db.select().from(policies).where(eq(policies.id, id)).limit(1);
    return result[0];
  },

  async getBySlug(slug: string): Promise<Policy | undefined> {
    const result = await db.select().from(policies).where(eq(policies.slug, slug)).limit(1);
    return result[0];
  },

  async getByIdWithRelations(id: string): Promise<PolicyWithRelations | undefined> {
    const result = await db
      .select({
        id: policies.id,
        title: policies.title,
        slug: policies.slug,
        description: policies.description,
        summary: policies.summary,
        categoryId: policies.categoryId,
        nationId: policies.nationId,
        status: policies.status,
        upvotes: policies.upvotes,
        downvotes: policies.downvotes,
        createdAt: policies.createdAt,
        updatedAt: policies.updatedAt,
        nation: {
          name: nations.name,
          code: nations.code,
        },
        category: {
          name: policyCategories.name,
        },
      })
      .from(policies)
      .innerJoin(nations, eq(policies.nationId, nations.id))
      .leftJoin(policyCategories, eq(policies.categoryId, policyCategories.id))
      .where(eq(policies.id, id))
      .limit(1);
    return result[0];
  },

  async getTopByNation(nationId: string, limit = 10): Promise<PolicyWithScore[]> {
    const result = await db
      .select({
        id: policies.id,
        title: policies.title,
        slug: policies.slug,
        description: policies.description,
        summary: policies.summary,
        categoryId: policies.categoryId,
        nationId: policies.nationId,
        status: policies.status,
        upvotes: policies.upvotes,
        downvotes: policies.downvotes,
        createdAt: policies.createdAt,
        updatedAt: policies.updatedAt,
        score: sql<number>`${policies.upvotes} - ${policies.downvotes}`.as("score"),
      })
      .from(policies)
      .where(eq(policies.nationId, nationId))
      .orderBy(desc(sql`${policies.upvotes} - ${policies.downvotes}`))
      .limit(limit);
    return result;
  },

  async create(data: NewPolicy): Promise<Policy> {
    const result = await db.insert(policies).values(data).returning();
    return result[0];
  },

  async update(id: string, data: Partial<NewPolicy>): Promise<Policy | undefined> {
    const result = await db
      .update(policies)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(policies.id, id))
      .returning();
    return result[0];
  },

  async incrementUpvotes(id: string): Promise<Policy | undefined> {
    const result = await db
      .update(policies)
      .set({ upvotes: sql`${policies.upvotes} + 1`, updatedAt: new Date() })
      .where(eq(policies.id, id))
      .returning();
    return result[0];
  },

  async decrementUpvotes(id: string): Promise<Policy | undefined> {
    const result = await db
      .update(policies)
      .set({ upvotes: sql`GREATEST(${policies.upvotes} - 1, 0)`, updatedAt: new Date() })
      .where(eq(policies.id, id))
      .returning();
    return result[0];
  },

  async incrementDownvotes(id: string): Promise<Policy | undefined> {
    const result = await db
      .update(policies)
      .set({ downvotes: sql`${policies.downvotes} + 1`, updatedAt: new Date() })
      .where(eq(policies.id, id))
      .returning();
    return result[0];
  },

  async decrementDownvotes(id: string): Promise<Policy | undefined> {
    const result = await db
      .update(policies)
      .set({ downvotes: sql`GREATEST(${policies.downvotes} - 1, 0)`, updatedAt: new Date() })
      .where(eq(policies.id, id))
      .returning();
    return result[0];
  },

  async delete(id: string): Promise<boolean> {
    const result = await db.delete(policies).where(eq(policies.id, id)).returning();
    return result.length > 0;
  },
};
