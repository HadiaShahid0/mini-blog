import connectDB from "@/lib/db";
import Notification from "@/models/notificationModel";
import { requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

export async function PATCH(request, { params }) {
  try {
    const { user, error } = await requireAuth(request, ["publisher"]);

    if (error) return error;

    const { id } = await params;

    if (!mongoose.isValidObjectId(id))
      return NextResponse.json(
        { message: "Invalid notification ID" },
        { status: 400 },
      );

    await connectDB();

    const notification = await Notification.findOneAndUpdate(
      { _id: id, recipient: user._id },
      { $set: { isRead: true } },
      { new: true },
    )
      .populate("sender", "name")
      .popuplate("blog", "title");

    if (!notification)
      return NextResponse.json(
        { message: "Notification not found" },
        { status: 404 },
      );

    return NextResponse.json(
      { message: "Notification mark as read", notification },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error updating notification", error);
    return NextResponse.json(
      { message: "Failted to update notification" },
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
      return NextResponse.json(
        { message: "Invalid notification ID" },
        { status: 400 },
      );

    await connectDB();

    const deletedNotification = await Notification.findOneAndDELETE({
      _id: id,
      recipient: user._id,
    });

    if (!deletedNotification)
      return NextResponse.json(
        { message: "Notification not found" },
        { status: 404 },
      );

    return NextResponse.json(
      { message: "Notification deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error deleting notification", error);
    return NextResponse.json(
      { message: "Failted to delete notification" },
      { status: 500 },
    );
  }
}
