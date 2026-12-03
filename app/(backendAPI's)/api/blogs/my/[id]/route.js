import connectDB from "@/lib/db";
import Blog from "@/models/blogModel";
import { requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

export async function GET(request, { params }) {
  try {
    const { user, error } = await requireAuth(request, ["publisher"]);

    if (error) return error;

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid blog ID" }, { status: 400 });
    }

    await connectDB();

    // Find the blog belonging to the logged-in publisher.
    // This also allows publishers to edit their drafts.
    const blog = await Blog.findOne({
      _id: id,
      author: user._id,
    })
      .populate("author", "name")
      .lean();

    if (!blog) {
      return NextResponse.json(
        { message: "Blog not found or you are not authorized to access it." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Blog retrieved successfully",
        blog,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get publisher blog error:", error);

    return NextResponse.json(
      { message: "Failed to retrieve blog" },
      { status: 500 },
    );
  }
}
