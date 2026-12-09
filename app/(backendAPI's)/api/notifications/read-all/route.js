import connectDB from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Notification from "@/models/notificationModel";
import { NextResponse } from "next/server";

export async function PATCH(request) {
  try {
    const { user, error } = await requireAuth(request, ["publisher"]);

    if (error) return error;
    await connectDB();
    await Notification.updateMany(
      { recipient: user._id, isRead: false },
      { $set: { isRead: true } },
    );
    return NextResponse.json(
      {
        message: "All notifications marked as read successully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Mark all notifications as read error", error);
    return NextResponse.json(
      { message: "Unable to update notifications" },
      { status: 500 },
    );
  }
}
