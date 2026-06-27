import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Article from "@/models/Article";
import { adminGuard } from "@/utils/auth";

export async function GET(req: NextRequest) {
  const { errorResponse } = adminGuard(req);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const titleQuery = searchParams.get("title");
    const authorFilter = searchParams.get("authorId");

    await connectToDatabase();

    const queryFilter: any = { isDeleted: false };

    if (titleQuery && titleQuery.trim() !== "") {
      queryFilter.title = { $regex: titleQuery.trim(), $options: "i" };
    }

    if (authorFilter && authorFilter.trim() !== "") {
      queryFilter.authorId = authorFilter.trim();
    }

    const articles = await Article.find(queryFilter)
      .populate("authorId", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json({ articles }, { status: 200 });
  } catch (error: any) {
    console.error("Admin GET articles error:", error);
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}
