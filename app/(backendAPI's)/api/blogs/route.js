import connectDB from "@/lib/db";
import Blog from "@/models/blogModel";
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    await connectDB();

    const blogs = await Blog.find({ status: "published" })
      .populate("author", "name")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(blogs, { status: 200 });
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return NextResponse.json(
      { error: "Failed to fetch blogs" },
      { status: 500 },
    );
  }
}


export async function POST(request) {
  try {
    // Check authentication and publisher role
    const { user, error } = await requireAuth(request, ["publisher"]);

    if (error) return error;

    await connectDB();

    const data = await request.json();

    const { title, content, status = "published" } = data;

    // Validate title and content
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return NextResponse.json(
        { message: "Title and content are required" },
        { status: 400 },
      );
    }

    // Validate blog status
    if (!["draft", "published"].includes(status)) {
      return NextResponse.json(
        { message: "Invalid blog status" },
        { status: 400 },
      );
    }

    // Create blog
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
      {
        message: "Blog created successfully",
        blog: savedBlog,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating blog:", error);

    return NextResponse.json(
      { message: "Failed to create blog" },
      { status: 500 },
    );
  }
}
