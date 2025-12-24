import { eq, and } from "drizzle-orm";

import { db } from "@/db";
import {
  politicianVotes,
  partyVotes,
  presidentVotes,
  policyVotes,
  type PoliticianVote,
  type PartyVote,
  type PresidentVote,
  type PolicyVote,
} from "@/db/schema";
import { PoliticiansService } from "./politicians.service";
import { PartiesService } from "./parties.service";
import { PresidentsService } from "./presidents.service";
import { PoliciesService } from "./policies.service";

type VoteValue = 1 | -1;

export const VotesService = {
  // Politician votes
  async getPoliticianVote(userId: string, politicianId: string): Promise<PoliticianVote | undefined> {
    const result = await db
      .select()
      .from(politicianVotes)
      .where(and(eq(politicianVotes.userId, userId), eq(politicianVotes.politicianId, politicianId)))
      .limit(1);
    return result[0];
  },

  async votePolitician(userId: string, politicianId: string, value: VoteValue): Promise<PoliticianVote> {
    const existingVote = await this.getPoliticianVote(userId, politicianId);

    if (existingVote) {
      // If same vote value, do nothing
      if (existingVote.value === value) {
        return existingVote;
      }

      // Update the vote counts on the politician
      if (existingVote.value === 1) {
        await PoliticiansService.decrementUpvotes(politicianId);
      } else {
        await PoliticiansService.decrementDownvotes(politicianId);
      }

      if (value === 1) {
        await PoliticiansService.incrementUpvotes(politicianId);
      } else {
        await PoliticiansService.incrementDownvotes(politicianId);
      }

      // Update the vote
      const result = await db
        .update(politicianVotes)
        .set({ value, updatedAt: new Date() })
        .where(eq(politicianVotes.id, existingVote.id))
        .returning();
      return result[0];
    }

    // New vote
    if (value === 1) {
      await PoliticiansService.incrementUpvotes(politicianId);
    } else {
      await PoliticiansService.incrementDownvotes(politicianId);
    }

    const result = await db.insert(politicianVotes).values({ userId, politicianId, value }).returning();
    return result[0];
  },

  async removePoliticianVote(userId: string, politicianId: string): Promise<boolean> {
    const existingVote = await this.getPoliticianVote(userId, politicianId);
    if (!existingVote) return false;

    // Decrement the appropriate count
    if (existingVote.value === 1) {
      await PoliticiansService.decrementUpvotes(politicianId);
    } else {
      await PoliticiansService.decrementDownvotes(politicianId);
    }

    const result = await db.delete(politicianVotes).where(eq(politicianVotes.id, existingVote.id)).returning();
    return result.length > 0;
  },

  // Party votes
  async getPartyVote(userId: string, partyId: string): Promise<PartyVote | undefined> {
    const result = await db
      .select()
      .from(partyVotes)
      .where(and(eq(partyVotes.userId, userId), eq(partyVotes.partyId, partyId)))
      .limit(1);
    return result[0];
  },

  async voteParty(userId: string, partyId: string, value: VoteValue): Promise<PartyVote> {
    const existingVote = await this.getPartyVote(userId, partyId);

    if (existingVote) {
      if (existingVote.value === value) {
        return existingVote;
      }

      if (existingVote.value === 1) {
        await PartiesService.decrementUpvotes(partyId);
      } else {
        await PartiesService.decrementDownvotes(partyId);
      }

      if (value === 1) {
        await PartiesService.incrementUpvotes(partyId);
      } else {
        await PartiesService.incrementDownvotes(partyId);
      }

      const result = await db
        .update(partyVotes)
        .set({ value, updatedAt: new Date() })
        .where(eq(partyVotes.id, existingVote.id))
        .returning();
      return result[0];
    }

    if (value === 1) {
      await PartiesService.incrementUpvotes(partyId);
    } else {
      await PartiesService.incrementDownvotes(partyId);
    }

    const result = await db.insert(partyVotes).values({ userId, partyId, value }).returning();
    return result[0];
  },

  async removePartyVote(userId: string, partyId: string): Promise<boolean> {
    const existingVote = await this.getPartyVote(userId, partyId);
    if (!existingVote) return false;

    if (existingVote.value === 1) {
      await PartiesService.decrementUpvotes(partyId);
    } else {
      await PartiesService.decrementDownvotes(partyId);
    }

    const result = await db.delete(partyVotes).where(eq(partyVotes.id, existingVote.id)).returning();
    return result.length > 0;
  },

  // President votes
  async getPresidentVote(userId: string, presidentId: string): Promise<PresidentVote | undefined> {
    const result = await db
      .select()
      .from(presidentVotes)
      .where(and(eq(presidentVotes.userId, userId), eq(presidentVotes.presidentId, presidentId)))
      .limit(1);
    return result[0];
  },

  async votePresident(userId: string, presidentId: string, value: VoteValue): Promise<PresidentVote> {
    const existingVote = await this.getPresidentVote(userId, presidentId);

    if (existingVote) {
      if (existingVote.value === value) {
        return existingVote;
      }

      if (existingVote.value === 1) {
        await PresidentsService.decrementUpvotes(presidentId);
      } else {
        await PresidentsService.decrementDownvotes(presidentId);
      }

      if (value === 1) {
        await PresidentsService.incrementUpvotes(presidentId);
      } else {
        await PresidentsService.incrementDownvotes(presidentId);
      }

      const result = await db
        .update(presidentVotes)
        .set({ value, updatedAt: new Date() })
        .where(eq(presidentVotes.id, existingVote.id))
        .returning();
      return result[0];
    }

    if (value === 1) {
      await PresidentsService.incrementUpvotes(presidentId);
    } else {
      await PresidentsService.incrementDownvotes(presidentId);
    }

    const result = await db.insert(presidentVotes).values({ userId, presidentId, value }).returning();
    return result[0];
  },

  async removePresidentVote(userId: string, presidentId: string): Promise<boolean> {
    const existingVote = await this.getPresidentVote(userId, presidentId);
    if (!existingVote) return false;

    if (existingVote.value === 1) {
      await PresidentsService.decrementUpvotes(presidentId);
    } else {
      await PresidentsService.decrementDownvotes(presidentId);
    }

    const result = await db.delete(presidentVotes).where(eq(presidentVotes.id, existingVote.id)).returning();
    return result.length > 0;
  },

  // Policy votes
  async getPolicyVote(userId: string, policyId: string): Promise<PolicyVote | undefined> {
    const result = await db
      .select()
      .from(policyVotes)
      .where(and(eq(policyVotes.userId, userId), eq(policyVotes.policyId, policyId)))
      .limit(1);
    return result[0];
  },

  async votePolicy(userId: string, policyId: string, value: VoteValue): Promise<PolicyVote> {
    const existingVote = await this.getPolicyVote(userId, policyId);

    if (existingVote) {
      if (existingVote.value === value) {
        return existingVote;
      }

      if (existingVote.value === 1) {
        await PoliciesService.decrementUpvotes(policyId);
      } else {
        await PoliciesService.decrementDownvotes(policyId);
      }

      if (value === 1) {
        await PoliciesService.incrementUpvotes(policyId);
      } else {
        await PoliciesService.incrementDownvotes(policyId);
      }

      const result = await db
        .update(policyVotes)
        .set({ value, updatedAt: new Date() })
        .where(eq(policyVotes.id, existingVote.id))
        .returning();
      return result[0];
    }

    if (value === 1) {
      await PoliciesService.incrementUpvotes(policyId);
    } else {
      await PoliciesService.incrementDownvotes(policyId);
    }

    const result = await db.insert(policyVotes).values({ userId, policyId, value }).returning();
    return result[0];
  },

  async removePolicyVote(userId: string, policyId: string): Promise<boolean> {
    const existingVote = await this.getPolicyVote(userId, policyId);
    if (!existingVote) return false;

    if (existingVote.value === 1) {
      await PoliciesService.decrementUpvotes(policyId);
    } else {
      await PoliciesService.decrementDownvotes(policyId);
    }

    const result = await db.delete(policyVotes).where(eq(policyVotes.id, existingVote.id)).returning();
    return result.length > 0;
  },

  // Get all votes for a user
  async getUserVotes(userId: string) {
    const [politicians, parties, presidents, policies] = await Promise.all([
      db.select().from(politicianVotes).where(eq(politicianVotes.userId, userId)),
      db.select().from(partyVotes).where(eq(partyVotes.userId, userId)),
      db.select().from(presidentVotes).where(eq(presidentVotes.userId, userId)),
      db.select().from(policyVotes).where(eq(policyVotes.userId, userId)),
    ]);

    return { politicians, parties, presidents, policies };
  },
};
