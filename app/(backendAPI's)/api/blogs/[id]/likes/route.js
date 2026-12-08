import connectDB from "@/lib/db";
import Blog from "@/models/blogModel";
import Like from "@/models/likeModel";
import { requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

export async function GET(request, { params }) {
  try {
    const { user, error } = await requireAuth(request, ["publisher"]);

    if (error) return error;
    const { id } = await params;

    if (!mongoose.isValidObjectId(id))
      return NextResponse.json({ message: "Invalid blog ID" }, { status: 400 });

    await connectDB();

    const blog = await Blog.findOne({ _id: id, author: user._id });
    
    if (!blog)
      return NextResponse.json(
        { message: "Blog not found or access denied" },
        { status: 404 },
      );

    const likes = await Like.find({ blog: id })
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        message: "Likes fetched successfully",
        totalLikes: likes.length,
        likes,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching blog likes", error);
    return NextResponse.json(
      { message: "Failted to fetch blog likes" },
      { status: 500 },
    );
  }
}
