import mongoose from "mongoose";
import connectDB from "./lib/db.js";

// Import all models to register them with Mongoose
import "./models/blogModel.js";
import "./models/commentModel.js";
import "./models/likeModel.js";
import "./models/notificationModel.js";
import "./models/singleBlogModel.js";
import "./models/userModel.js";

async function initializeDB() {
  try {
    await connectDB();

    const modelNames = mongoose.modelNames();

    for (const modelName of modelNames) {
      const Model = mongoose.model(modelName);
      const collectionName = Model.collection.collectionName;

      const exists = await mongoose.connection.db
        .listCollections({ name: collectionName })
        .hasNext();

      if (!exists) {
        await Model.createCollection();
        console.log(`Created: ${collectionName}`);
      } else {
        console.log(`Already exists: ${collectionName}`);
      }
    }

    console.log("Database initialization completed!");
  } catch (error) {
    console.error("Initialization error:", error);
  } finally {
    await mongoose.disconnect();
  }
}

initializeDB();