import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Article from "@/models/Article";
import { authGuard } from "@/utils/auth";
import { updateElasticArticle, softDeleteElasticArticle } from "@/lib/elastic";
import { invalidateCachedSummary } from "@/lib/redis";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: RouteParams) {
  const { user, errorResponse } = authGuard(req);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    await connectToDatabase();
    const article = await Article.findById(id);

    if (!article || article.isDeleted) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }

    if (article.authorId.toString() !== user!.userId && user!.role !== "Admin") {
      return NextResponse.json(
        { error: "Forbidden. Access denied." },
        { status: 403 }
      );
    }

    return NextResponse.json({ article }, { status: 200 });
  } catch (error: any) {
    console.error("Get article error:", error);
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  const { user, errorResponse } = authGuard(req);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const { title, content } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required fields." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const article = await Article.findById(id);

    if (!article || article.isDeleted) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }

    if (article.authorId.toString() !== user!.userId) {
      return NextResponse.json(
        { error: "Forbidden. You are not the author of this article." },
        { status: 403 }
      );
    }

    article.title = title;
    article.content = content;
    await article.save();

    try {
      await updateElasticArticle(id, { title, content });
    } catch (elasticError) {
      console.error("Elasticsearch update failed on edit:", elasticError);
    }

    try {
      await invalidateCachedSummary(id);
    } catch (redisError) {
      console.error("Redis invalidation failed on edit:", redisError);
    }

    return NextResponse.json(
      { message: "Article updated successfully.", article },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Update article error:", error);
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const { user, errorResponse } = authGuard(req);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    await connectToDatabase();
    const article = await Article.findById(id);

    if (!article || article.isDeleted) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }

    if (article.authorId.toString() !== user!.userId) {
      return NextResponse.json(
        { error: "Forbidden. You are not the author of this article." },
        { status: 403 }
      );
    }

    article.isDeleted = true;
    await article.save();

    try {
      await softDeleteElasticArticle(id);
    } catch (elasticError) {
      console.error("Elasticsearch soft delete failed:", elasticError);
    }

    try {
      await invalidateCachedSummary(id);
    } catch (redisError) {
      console.error("Redis invalidation failed on delete:", redisError);
    }

    return NextResponse.json(
      { message: "Article deleted successfully." },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Delete article error:", error);
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}
