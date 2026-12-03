import connectDB from "@/lib/db";
import User from "@/models/userModel";
import { requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { user, error } = await requireAuth(request,["user", "publisher"]);

    if (error) return error;

    return NextResponse.json(
      {
        message: "Profile retrieved successfully",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get profile error", error);
    return NextResponse.json(
      { message: "Something went wrong while retrieving your profile" },
      { status: 500 },
    );
  }
}

export async function PATCH(request) {
  try {
    const { user, error } = await requireAuth(request,["user", "publisher"]);

    if (error) return error;

    const { name, email } = await request.json();

    if (name !== undefined) {
      if (typeof name !== string)
        return NextResponse.json(
          { message: "Name cannot be empty" },
          { status: 400 },
        );
    }

    if (email !== undefined) {
      if (typeof email !== string)
        return NextResponse.json(
          { message: "Please provide a valid email address" },
          { status: 400 },
        );
    }
    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+[^\s@]+\/[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { message: "Please provide a valid email address" },
        { status: 400 },
      );
    }
    await connectDB();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: user._id },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "This email address is already registered" },
        { status: 409 },
      );
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (email !== undefined) updateData.email = email.trim().toLowerCase();

    if (Object.keys(updateData).length === 0)
      return NextResponse.json(
        { message: "Please provide atleast one field to update" },
        { status: 400 },
      );

    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    return NextResponse.json(
      {
        message: "Profile updated successfully",
        user: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          createdAt: updatedUser.createdAt,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update profile error", error);

    if (error.code === 11000)
      return NextResponse.json(
        { message: "This email address is already registered" },
        { status: 409 },
      );
    return NextResponse.json(
      { message: "Something went wrong while updating your profile" },
      { status: 500 },
    );
  }
}
