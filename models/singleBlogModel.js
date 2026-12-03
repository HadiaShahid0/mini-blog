import mongoose from "mongoose";

const singleBlogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

const SingleBlog =
  mongoose.models.SingleBlog || mongoose.model("SingleBlog", singleBlogSchema);
export default SingleBlog;
