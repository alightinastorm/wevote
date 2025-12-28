import { redirect, notFound } from "next/navigation";

import { PoliticiansService, PartiesService, PresidentsService, PoliciesService, NationsService } from "@/services";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function SlugRedirectPage({ params }: Props) {
  const { slug } = await params;

  // Try to find the entity by slug in each table
  // Priority: politicians > presidents > parties > policies > nations

  const politician = await PoliticiansService.getBySlug(slug);
  if (politician) {
    redirect(`/vote/politician/${politician.id}`);
  }

  const president = await PresidentsService.getBySlug(slug);
  if (president) {
    redirect(`/vote/president/${president.id}`);
  }

  const party = await PartiesService.getBySlug(slug);
  if (party) {
    redirect(`/vote/party/${party.id}`);
  }

  const policy = await PoliciesService.getBySlug(slug);
  if (policy) {
    redirect(`/vote/policy/${policy.id}`);
  }

  const nation = await NationsService.getBySlug(slug);
  if (nation) {
    redirect(`/nation/${nation.id}`);
  }

  // No entity found with this slug
  notFound();
}

