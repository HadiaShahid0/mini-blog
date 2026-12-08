import connectDB from "@/lib/db";
import Blog from "@/models/blogModel";
import Like from "@/models/likeModel";
import { getCurrentUser, requireAuth } from "@/lib/auth";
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

    const likesCount = await Like.countDocuments({ blog: id });
    const user = await getCurrentUser(request);

    let isLiked = false;

    if (user && user.role === "user") {
      const existingLike = await Like.findOne({
        user: user._id,
        blog: id,
      });
      isLiked = Boolean(existingLike);
    }

    return NextResponse.json({ likesCount, isLiked }, { status: 200 });
  } catch (error) {
    console.error("Error fetching likes:", error);

    return NextResponse.json(
      { message: "Failed to fetch likes" },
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

    const blog = await Blog.findOne({
      _id: id,
      status: "published",
    });

    if (!blog)
      return NextResponse.json({ message: "Blog not found" }, { status: 404 });

    const existingLike = await Like.findOne({
      user: user._id,
      blog: id,
    });

    if (existingLike)
      return NextResponse.json(
        { message: "You have already liked this blog" },
        { status: 409 },
      );

    await Like.create({ user: user._id, blog: id });

    return NextResponse.json(
      { message: "Blog liked successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error liking blog:", error);
    if (error.code === 11000)
      return NextResponse.json(
        { message: "You have already liked this blog" },
        { status: 409 },
      );
    return NextResponse.json(
      { message: "Failed to like blog" },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { user, error } = await requireAuth(request, ["user"]);
    if (error) return error;

    const { id } = await params;

    if (!mongoose.isValidObjectId(id))
      return NextResponse.json({ message: "Invalid blog ID" }, { status: 400 });

    await connectDB();

    const deletedLike = await Like.findOneAndDelete({
      user: user._id,
      blog: id,
    });

    if (!deletedLike)
      return NextResponse.json(
        { message: "You have not liked this blog" },
        { status: 404 },
      );

    return NextResponse.json(
      { message: "Blog unliked successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error unliking blog:", error);
    return NextResponse.json(
      { message: "Failed to unlike blog" },
      { status: 500 },
    );
  }
}
