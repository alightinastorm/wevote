import { NextRequest } from "next/server";

import { requireAdmin, jsonResponse, errorResponse } from "@/lib/admin";
import { PresidentsService } from "@/services";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const president = await PresidentsService.getById(id);
  if (!president) {
    return errorResponse("President not found", 404);
  }
  return jsonResponse(president);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  const president = await PresidentsService.update(id, body);
  if (!president) {
    return errorResponse("President not found", 404);
  }
  return jsonResponse(president);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const deleted = await PresidentsService.delete(id);
  if (!deleted) {
    return errorResponse("President not found", 404);
  }
  return jsonResponse({ success: true });
}

