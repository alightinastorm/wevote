import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { auth } from "./auth";

export async function requireAdmin() {
  const headersList = await headers();
  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }), session: null };
  }

  // In local dev, all users are admin by default
  // In production, check the role
  const isAdmin =
    process.env.NODE_ENV === "development" || (session.user as { role?: string }).role === "admin";

  if (!isAdmin) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }), session: null };
  }

  return { error: null, session };
}

export function jsonResponse<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

