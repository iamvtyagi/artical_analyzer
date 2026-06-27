import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Article from "@/models/Article";
import { authGuard } from "@/utils/auth";
import { getCachedSummary, setCachedSummary } from "@/lib/redis";
import { generateArticleSummary } from "@/lib/gemini";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, { params }: RouteParams) {
  const { user, errorResponse } = authGuard(req);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;

    // Check Redis Cache
    let cachedSummary: string | null = null;
    try {
      cachedSummary = await getCachedSummary(id);
    } catch (redisErr) {
      console.error("Redis read failed during summarization:", redisErr);
    }

    if (cachedSummary) {
      return NextResponse.json(
        { summary: cachedSummary, source: "cache" },
        { status: 200 }
      );
    }

    // Fetch Article from MongoDB
    await connectToDatabase();
    const article = await Article.findById(id);

    if (!article || article.isDeleted) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }

    // Access authorization check
    if (article.authorId.toString() !== user!.userId && user!.role !== "Admin") {
      return NextResponse.json(
        { error: "Forbidden. Access denied." },
        { status: 403 }
      );
    }

    // Call Gemini API
    let summaryText: string;
    try {
      summaryText = await generateArticleSummary(article.content);
    } catch (geminiErr: any) {
      return NextResponse.json(
        { error: geminiErr.message || "Gemini API Failure." },
        { status: 502 }
      );
    }

    // Store in Redis Cache (fails silently if Redis is down)
    try {
      await setCachedSummary(id, summaryText);
    } catch (redisErr) {
      console.error("Redis write failed during summarization:", redisErr);
    }

    return NextResponse.json(
      { summary: summaryText, source: "api" },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Summarization endpoint error:", error);
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}
