import connectDB from "@/lib/db";
import Blog from "@/models/blogModel";
import Comment from "@/models/commentModel";
import { requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id))
      return NextResponse.json({ message: "Invalid blog ID" }, { status: 400 });

    await connectDB();
    const blog = await Blog.findOne({
      _id: id,
      status: "published",
    });

    if (!blog)
      return NextResponse.json({ message: "Blog not found" }, { status: 404 });

    const comments = await Comment.find({ blog: id })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      { message: "Comments fetched successfully", comments },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching comments:", error);
    return NextResponse.json(
      { message: "Failed to fetch comments" },
      { status: 500 },
    );
  }
}

export async function POST(request, { params }) {
  try {
    const { user, error } = await requireAuth(request, ["user"]);
    if (error) return error;

    const { id } = await params;

    if (!mongoose.isValidObjectId(id))
      return NextResponse.json({ message: "Invalid blog ID" }, { status: 400 });

    await connectDB();

    const blog = await Blog.findOne({ _id: id, status: "published" });

    if (!blog)
      return NextResponse.json({ message: "Blog not found" }, { status: 404 });

    const data = await request.json();
    const { content } = data;

    if (!content || typeof content !== "string" || !content.trim())
      return NextResponse.json(
        { message: "Content must be a non-empty string" },
        { status: 400 },
      );

    const comment = await Comment.create({
      user: user._id,
      blog: id,
      content: content.trim(),
    });

    const savedComment = await Comment.findById(comment._id)
      .populate("user", "name")
      .lean();

    return NextResponse.json(
      { message: "Comment added successfully", comment: savedComment },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error adding comment:", error);
    return NextResponse.json(
      { message: "Failed to add comment" },
      { status: 500 },
    );
  }
}
