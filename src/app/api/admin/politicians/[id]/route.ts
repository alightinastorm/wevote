import { NextRequest } from "next/server";

import { requireAdmin, jsonResponse, errorResponse } from "@/lib/admin";
import { PoliticiansService } from "@/services";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const politician = await PoliticiansService.getById(id);
  if (!politician) {
    return errorResponse("Politician not found", 404);
  }
  return jsonResponse(politician);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  const politician = await PoliticiansService.update(id, body);
  if (!politician) {
    return errorResponse("Politician not found", 404);
  }
  return jsonResponse(politician);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const deleted = await PoliticiansService.delete(id);
  if (!deleted) {
    return errorResponse("Politician not found", 404);
  }
  return jsonResponse({ success: true });
}

