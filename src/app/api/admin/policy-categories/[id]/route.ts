import { NextRequest } from "next/server";

import { requireAdmin, jsonResponse, errorResponse } from "@/lib/admin";
import { PolicyCategoriesService } from "@/services";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const category = await PolicyCategoriesService.getById(id);
  if (!category) {
    return errorResponse("Policy category not found", 404);
  }
  return jsonResponse(category);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const deleted = await PolicyCategoriesService.delete(id);
  if (!deleted) {
    return errorResponse("Policy category not found", 404);
  }
  return jsonResponse({ success: true });
}

