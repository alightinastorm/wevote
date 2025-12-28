import { NextRequest } from "next/server";

import { requireAdmin, jsonResponse, errorResponse } from "@/lib/admin";
import { PoliticiansService } from "@/services";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const politicians = await PoliticiansService.getAll();
  return jsonResponse(politicians);
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const { name, slug, title, bio, imageUrl, birthDate, nationId, partyId } = body;

  if (!name || !slug || !nationId) {
    return errorResponse("name, slug, and nationId are required");
  }

  const politician = await PoliticiansService.create({
    name,
    slug,
    title,
    bio,
    imageUrl,
    birthDate,
    nationId,
    partyId,
  });
  return jsonResponse(politician, 201);
}

