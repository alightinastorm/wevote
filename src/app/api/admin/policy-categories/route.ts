import { NextRequest } from "next/server";

import { requireAdmin, jsonResponse, errorResponse } from "@/lib/admin";
import { PolicyCategoriesService } from "@/services";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const categories = await PolicyCategoriesService.getAll();
  return jsonResponse(categories);
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const { name, slug, description } = body;

  if (!name || !slug) {
    return errorResponse("name and slug are required");
  }

  const category = await PolicyCategoriesService.create({ name, slug, description });
  return jsonResponse(category, 201);
}

