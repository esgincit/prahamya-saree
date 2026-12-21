import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/api";
import { getAdminOrders } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  try {
    const orders = await getAdminOrders();
    return NextResponse.json({ orders });
  } catch (err) {
    console.error("[GET /api/admin/orders]", (err as Error).message);
    return NextResponse.json({ error: "Unable to load orders." }, { status: 500 });
  }
}
