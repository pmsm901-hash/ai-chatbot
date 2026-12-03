// Import mongoose package
import mongoose from "mongoose";

// Create database connection function
const connectDB = async () => {
    try {
        // Connect to MongoDB using connection string
        await mongoose.connect(process.env.MONGODB_URI);

        // Display successful connection message
        console.log("MongoDB connected successfully");

    } catch (error) {
        // Display database connection error
        console.log("MongoDB connection error:", error.message);

        // Stop application if database connection fails
        process.exit(1);
    }
};

// Export database connection function
export default connectDB;