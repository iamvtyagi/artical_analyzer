import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "super_secret_jwt_key_1234567890";

export interface JWTPayload {
  userId: string;
  role: string;
}

export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error: any) {
    if (error.name === "TokenExpiredError") {
      throw new Error("Expired JWT");
    }
    throw new Error("Invalid JWT");
  }
}

export async function getAuthenticatedUser(req: NextRequest): Promise<JWTPayload | null> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.split(" ")[1];
  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}

export function authGuard(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Missing or malformed authentication token." },
        { status: 401 }
      ),
    };
  }

  const token = authHeader.split(" ")[1];
  try {
    const user = verifyToken(token);
    return { user, errorResponse: null };
  } catch (error: any) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: error.message || "Unauthorized" },
        { status: 401 }
      ),
    };
  }
}

export function adminGuard(req: NextRequest) {
  const { user, errorResponse } = authGuard(req);
  if (errorResponse) {
    return { user: null, errorResponse };
  }

  if (user?.role !== "Admin") {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Forbidden. Admin privileges required." },
        { status: 403 }
      ),
    };
  }

  return { user, errorResponse: null };
}
