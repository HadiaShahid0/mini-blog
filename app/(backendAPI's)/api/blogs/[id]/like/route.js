import connectDB from "@/lib/db";
import Blog from "@/models/blogModel";
import Like from "@/models/likeModel";
import Notification from "@/models/notificationModel";
import { getCurrentUser, requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

// GET: Get likes count and current user's like status
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { message: "Invalid blog ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const blog = await Blog.findOne({
      _id: id,
      status: "published",
    });

    if (!blog) {
      return NextResponse.json(
        { message: "Blog not found" },
        { status: 404 }
      );
    }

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

    return NextResponse.json(
      { likesCount, isLiked },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error fetching likes:", error);

    return NextResponse.json(
      { message: "Failed to fetch likes" },
      { status: 500 }
    );
  }
}

// POST: Like a blog
export async function POST(request, { params }) {
  try {
    const { user, error } = await requireAuth(request, ["user"]);
    if (error) return error;

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { message: "Invalid blog ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const blog = await Blog.findOne({
      _id: id,
      status: "published",
    });

    if (!blog) {
      return NextResponse.json(
        { message: "Blog not found" },
        { status: 404 }
      );
    }

    const existingLike = await Like.findOne({
      user: user._id,
      blog: id,
    });

    if (existingLike) {
      return NextResponse.json(
        { message: "You have already liked this blog" },
        { status: 409 }
      );
    }

    // Save like in MongoDB
    await Like.create({
      user: user._id,
      blog: id,
    });

    const likesCount = await Like.countDocuments({ blog: id });

    // Create notification for publisher
    try {
      const notification = await Notification.create({
        recipient: blog.author,
        sender: user._id,
        blog: id,
        type: "like",
        message: `${user.name} liked your blog "${blog.title}"`,
      });

      // Get notification details
      const notificationData = await Notification.findById(
        notification._id
      )
        .populate("sender", "name")
        .populate("blog", "title")
        .lean();

      // Send notification through Socket.IO
      const socketResponse = await fetch(
        "http://localhost:4001/notify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-socket-secret": process.env.SOCKET_INTERNAL_SECRET,
          },
          body: JSON.stringify({
            recipientId: blog.author.toString(),
            notification: notificationData,
          }),
        }
      );

      if (!socketResponse.ok) {
        console.error("Failed to send real-time notification");
      }

    } catch (notificationError) {
      console.error("Notification error:", notificationError);
    }

    return NextResponse.json(
      {
        message: "Blog liked successfully",
        isLiked: true,
        likesCount,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error liking blog:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { message: "You have already liked this blog" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Failed to like blog" },
      { status: 500 }
    );
  }
}

// DELETE: Unlike a blog
export async function DELETE(request, { params }) {
  try {
    const { user, error } = await requireAuth(request, ["user"]);
    if (error) return error;

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { message: "Invalid blog ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const deletedLike = await Like.findOneAndDelete({
      user: user._id,
      blog: id,
    });

    if (!deletedLike) {
      return NextResponse.json(
        { message: "You have not liked this blog" },
        { status: 404 }
      );
    }

    const likesCount = await Like.countDocuments({ blog: id });

    return NextResponse.json(
      {
        message: "Blog unliked successfully",
        isLiked: false,
        likesCount,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error unliking blog:", error);

    return NextResponse.json(
      { message: "Failed to unlike blog" },
      { status: 500 }
    );
  }
}