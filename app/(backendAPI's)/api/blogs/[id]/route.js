import connectDB from "@/lib/db";
import Blog from "@/models/blogModel";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAuth } from "@/lib/auth";
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id))
      return NextResponse.json({ error: "Invalid blog ID" }, { status: 400 });

    await connectDB();

    const blog = await Blog.findOne({ _id: id, status: "published" })
      .populate("author", "name")
      .lean();

    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    return NextResponse.json(blog, { status: 200 });
  } catch (error) {
    console.error("Error fetching blog:", error);
    return NextResponse.json(
      { error: "Failed to fetch blog" },
      { status: 500 },
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const { user, error } = await requireAuth(request, ["publisher"]);

    if (error) return error;

    const { id } = await params;

    if (!mongoose.isValidObjectId(id))
      return NextResponse.json({ error: "Invalid blog ID" }, { status: 400 });

    await connectDB();

    const data = await request.json();

    const { title, content, status } = data;

    if (
      (title && (typeof title !== "string" || !title.trim())) ||
      (content && (typeof content !== "string" || !content.trim()))
    )
      return NextResponse.json(
        { error: "Title and content must be non-empty strings" },
        { status: 400 },
      );

    if (status && !["draft", "published"].includes(status))
      return NextResponse.json(
        { error: "Invalid blog status" },
        { status: 400 },
      );

    const updatedBlog = await Blog.findOneAndUpdate(
      { _id: id, author: user.id },
      {
        $set: {
          title: title.trim(),
          content: content.trim(),
          ...(status !== undefined && { status }),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("author", "name");

    if (!updatedBlog)
      return NextResponse.json(
        { error: "Blog not found or you are not the author" },
        { status: 404 },
      );

    return NextResponse.json(
      { message: "Blog updated successfully", blog: updatedBlog },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error updating blog:", error);
    return NextResponse.json(
      { error: "Failed to update blog" },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { user, error } = await requireAuth(request, ["publisher"]);

    if (error) return error;

    const { id } = await params;

    if (!mongoose.isValidObjectId(id))
      return NextResponse.json({ error: "Invalid blog ID" }, { status: 400 });
    await connectDB();

    const deletedBlog = await Blog.findOneAndDelete({
      _id: id,
      author: user.id,
    });

    if (!deletedBlog)
      return NextResponse.json(
        { error: "Blog not found or you are not the author" },
        { status: 404 },
      );

    return NextResponse.json(
      { message: "Blog deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error deleting blog:", error);
    return NextResponse.json(
      { error: "Failed to delete blog" },
      { status: 500 },
    );
  }
}
