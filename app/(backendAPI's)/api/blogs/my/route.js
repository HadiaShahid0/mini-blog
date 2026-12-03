import connectDB from "@/lib/db";
import Blog from "@/models/blogModel";
import { requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { user, error } = await requireAuth(request, ["publisher"]);
    if (error) return error;

    await connectDB();

    const blogs = await Blog.find({ author: user._id })
      .populate("author", "name")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      { message: "Blogs fetched successfully", blogs },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching publisher blogs:", error);
    return NextResponse.json(
      { message: "Failed to fetch your blogs" },
      { status: 500 },
    );
  }
}
