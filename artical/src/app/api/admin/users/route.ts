import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { adminGuard } from "@/utils/auth";

export async function GET(req: NextRequest) {
  const { errorResponse } = adminGuard(req);
  if (errorResponse) return errorResponse;

  try {
    await connectToDatabase();
    const users = await User.find({}, "-password").sort({ createdAt: -1 });

    return NextResponse.json({ users }, { status: 200 });
  } catch (error: any) {
    console.error("Admin GET users error:", error);
    return NextResponse.json(
      { error: "Internal Server Error." },
      { status: 500 }
    );
  }
}
