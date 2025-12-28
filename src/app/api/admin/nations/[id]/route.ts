import { NextRequest } from "next/server";

import { requireAdmin, jsonResponse, errorResponse } from "@/lib/admin";
import { NationsService } from "@/services";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const nation = await NationsService.getById(id);
  if (!nation) {
    return errorResponse("Nation not found", 404);
  }
  return jsonResponse(nation);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  const nation = await NationsService.update(id, body);
  if (!nation) {
    return errorResponse("Nation not found", 404);
  }
  return jsonResponse(nation);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const deleted = await NationsService.delete(id);
  if (!deleted) {
    return errorResponse("Nation not found", 404);
  }
  return jsonResponse({ success: true });
}

