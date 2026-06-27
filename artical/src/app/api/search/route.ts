import { NextRequest, NextResponse } from "next/server";
import { searchElasticArticles } from "@/lib/elastic";
import { authGuard } from "@/utils/auth";

export async function GET(req: NextRequest) {
  const { errorResponse } = authGuard(req);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");

    if (!query || query.trim() === "") {
      return NextResponse.json({ results: [] }, { status: 200 });
    }

    const results = await searchElasticArticles(query.trim());

    return NextResponse.json({ results }, { status: 200 });
  } catch (error: any) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { error: "Search query failed. Please verify Elasticsearch status." },
      { status: 500 }
    );
  }
}
