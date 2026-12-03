import jwt from "jsonwebtoken";
import connectDB from "@/lib/db";
import User from "@/models/userModel";
import { NextResponse } from "next/server";

export async function getCurrentUser(request) {
  try {
    const token = request.cookies.get("token")?.value;

    if (!token) return null;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    await connectDB();

    const user = await User.findById(decoded.userId).select("-password");

    return user;
  } catch (error) {
    console.error("Authentication error:", error.message);
    return null;
  }
}

export async function requireAuth(request, allowedRoles = []) {
  const user = await getCurrentUser(request);

  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { message: "Authentication required. Please login." },
        { status: 401 },
      ),
    };
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return {
      user: null,
      error: NextResponse.json(
        { message: "You are not authorized to perform this action." },
        { status: 403 },
      ),
    };
  }

  return { user, error: null };
}
