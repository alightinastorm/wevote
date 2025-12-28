import { NextRequest } from "next/server";

import { requireAdmin, jsonResponse, errorResponse } from "@/lib/admin";
import { PoliciesService } from "@/services";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const policies = await PoliciesService.getAll();
  return jsonResponse(policies);
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const { title, slug, description, summary, categoryId, nationId, status } = body;

  if (!title || !slug || !description || !nationId) {
    return errorResponse("title, slug, description, and nationId are required");
  }

  const policy = await PoliciesService.create({
    title,
    slug,
    description,
    summary,
    categoryId,
    nationId,
    status,
  });
  return jsonResponse(policy, 201);
}

