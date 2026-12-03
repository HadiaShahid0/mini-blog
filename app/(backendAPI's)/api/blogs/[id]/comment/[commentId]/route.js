import conenctDB from "@/lib/db";
import Comment from "@/models/commentModel";
import { requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";

export async function DELETE(request, { params }) {
  try {
    const { user, error } = await requireAuth(request, ["user"]);
    if (error) return error;

    const { id } = await params;

    if (!mongoose.isValidObjectId(id))
      return NextResponse.json(
        { message: "Invalid comment Id" },
        { status: 400 },
      );

    await connectDB();

    const deletedComment = await Comment.findOneAndDelete({
      _id: id,
      user: user._id,
    });

    if (!deletedComment)
      return NextResponse.json(
        { message: "Comment not found or you are not authorized to delete it" },
        { status: 404 },
      );

    return NextResponse.json(
      { message: "Comment deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error deleting comment:", error);

    return NextResponse.json(
      { message: "Failed to delete comment" },
      { status: 500 },
    );
  }
}
