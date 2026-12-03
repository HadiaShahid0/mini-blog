import connectDB from "@/lib/db";
import Notification from "@/models/notificationModel";
import { requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { user, error } = await requireAuth(request, ["publisher"]);

    if (error) return error;

    await connectDB();

    const notifications = await Notification.find({ recipient: user._id })
      .populate("sender", "name")
      .populate("blog", "title")
      .sort({ createdAt: -1 })
      .lean();

    const unreadCount = await Notification.countDocuments({
      recipient: user._id,
      isRead: false,
    });

    return NextResponse.json(
      {
        message: "Notifications fetched successfully",
        notifications,
        unreadCount,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching notifications:", error);

    return NextResponse.json(
      { message: "Failed to fetch notifications" },
      { status: 500 },
    );
  }
}
