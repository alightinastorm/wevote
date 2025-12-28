import { NextRequest } from "next/server";

import { requireAdmin, jsonResponse, errorResponse } from "@/lib/admin";
import { PartiesService } from "@/services";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const parties = await PartiesService.getAll();
  return jsonResponse(parties);
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const { name, slug, abbreviation, description, logoUrl, color, nationId } = body;

  if (!name || !slug || !nationId) {
    return errorResponse("name, slug, and nationId are required");
  }

  const party = await PartiesService.create({
    name,
    slug,
    abbreviation,
    description,
    logoUrl,
    color,
    nationId,
  });
  return jsonResponse(party, 201);
}

