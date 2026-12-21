import "server-only";
import { NextResponse } from "next/server";
import { getAdminUser } from "./auth";

/** Returns a 401 response when the caller is not a verified admin, otherwise null. */
export async function adminGuard(): Promise<NextResponse | null> {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 401 });
  }
  return null;
}

export function badRequest(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}
