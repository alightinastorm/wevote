import { NextRequest } from "next/server";

import { requireAdmin, jsonResponse, errorResponse } from "@/lib/admin";
import { PresidentsService } from "@/services";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const presidents = await PresidentsService.getAll();
  return jsonResponse(presidents);
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const { name, slug, title, bio, imageUrl, birthDate, termStart, termEnd, isCurrent, nationId, partyId } =
    body;

  if (!name || !slug || !nationId) {
    return errorResponse("name, slug, and nationId are required");
  }

  const president = await PresidentsService.create({
    name,
    slug,
    title,
    bio,
    imageUrl,
    birthDate,
    termStart,
    termEnd,
    isCurrent,
    nationId,
    partyId,
  });
  return jsonResponse(president, 201);
}

