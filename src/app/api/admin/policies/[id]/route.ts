import { NextRequest } from "next/server";

import { requireAdmin, jsonResponse, errorResponse } from "@/lib/admin";
import { PoliciesService } from "@/services";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const policy = await PoliciesService.getById(id);
  if (!policy) {
    return errorResponse("Policy not found", 404);
  }
  return jsonResponse(policy);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  const policy = await PoliciesService.update(id, body);
  if (!policy) {
    return errorResponse("Policy not found", 404);
  }
  return jsonResponse(policy);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const deleted = await PoliciesService.delete(id);
  if (!deleted) {
    return errorResponse("Policy not found", 404);
  }
  return jsonResponse({ success: true });
}

