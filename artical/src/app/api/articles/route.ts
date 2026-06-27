import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Article from "@/models/Article";
import { authGuard } from "@/utils/auth";
import { indexArticle } from "@/lib/elastic";

export async function GET(req: NextRequest) {
  const { user, errorResponse } = authGuard(req);
  if (errorResponse) return errorResponse;

  try {
    await connectToDatabase();
    const articles = await Article.find({
      authorId: user!.userId,
      isDeleted: false,
    }).sort({ createdAt: -1 });

    return NextResponse.json({ articles }, { status: 200 });
  } catch (error: any) {
    console.error("Get articles error:", error);
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = authGuard(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json().catch(() => ({}));
    const { title, content } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required fields." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const article = await Article.create({
      title,
      content,
      authorId: user!.userId,
      isDeleted: false,
    });

    // Immediately index in Elasticsearch
    try {
      await indexArticle({
        id: article._id.toString(),
        title: article.title,
        content: article.content,
        authorId: article.authorId.toString(),
        isDeleted: false,
      });
    } catch (elasticError) {
      console.error(
        "Elasticsearch indexing failed, but article was saved in MongoDB:",
        elasticError
      );
    }

    return NextResponse.json(
      {
        message: "Article created successfully.",
        article: {
          id: article._id,
          title: article.title,
          content: article.content,
          authorId: article.authorId,
          createdAt: article.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Create article error:", error);
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}
