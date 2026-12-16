import { NextResponse } from "next/server";
import {
  backendFetch,
  type BackendCategory,
  type BackendMake,
} from "@/lib/backend";

export async function GET() {
  try {
    const [makesRes, catsRes] = await Promise.all([
      backendFetch("/catalogue/makes"),
      backendFetch("/catalogue/categories"),
    ]);

    const makesData: { items: BackendMake[] } = makesRes.ok
      ? await makesRes.json()
      : { items: [] };
    const catsData: { items: BackendCategory[] } = catsRes.ok
      ? await catsRes.json()
      : { items: [] };

    return NextResponse.json({
      makes: makesData.items,
      categories: catsData.items,
      connected: makesRes.ok && catsRes.ok,
    });
  } catch {
    return NextResponse.json(
      { makes: [], categories: [], connected: false },
      { status: 502 }
    );
  }
}
