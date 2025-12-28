import { NextRequest } from "next/server";

import { requireAdmin, jsonResponse, errorResponse } from "@/lib/admin";
import { NationsService } from "@/services";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const nations = await NationsService.getAll();
  return jsonResponse(nations);
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const { name, code, slug, flagUrl } = body;

  if (!name || !code || !slug) {
    return errorResponse("name, code, and slug are required");
  }

  const nation = await NationsService.create({ name, code, slug, flagUrl });
  return jsonResponse(nation, 201);
}

