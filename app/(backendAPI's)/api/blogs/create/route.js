import connectDB from "@/utils/connectDB";
import Blog from "@/models/blogModel";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { user, error } = await requireAuth(request, ["publisher"]);
    if (error) return error;

    await connectDB();

    const data = await request.json();

    const { title, content, status = "published" } = data;
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof content !== "string" ||
      !content.trim()
    )
      return NextResponse.json(
        { message: "Title and content are required" },
        { status: 400 },
      );

    if (!["draft", "published"].includes(status))
      return NextResponse.json(
        { message: "Invalid blog status" },
        { status: 400 },
      );
    const newBlog = await Blog.create({
      title: title.trim(),
      content: content.trim(),
      author: user._id,
      status,
    });

    const savedBlog = await Blog.findById(newBlog._id)
      .populate("author", "name")
      .lean();

    return NextResponse.json(
      { message: "Blog created successfully", blog: savedBlog },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating blog:", error);
    return NextResponse.json(
      { error: "Failed to create blog" },
      { status: 500 },
    );
  }
}
