import { NextRequest } from "next/server";

import { requireAdmin, jsonResponse, errorResponse } from "@/lib/admin";
import { PartiesService } from "@/services";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const party = await PartiesService.getById(id);
  if (!party) {
    return errorResponse("Party not found", 404);
  }
  return jsonResponse(party);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  const party = await PartiesService.update(id, body);
  if (!party) {
    return errorResponse("Party not found", 404);
  }
  return jsonResponse(party);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const deleted = await PartiesService.delete(id);
  if (!deleted) {
    return errorResponse("Party not found", 404);
  }
  return jsonResponse({ success: true });
}

