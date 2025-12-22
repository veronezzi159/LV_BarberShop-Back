import mongoose from 'mongoose';
require('dotenv').config();

export async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI || "");
    console.log("conectado")
  } catch (err) {
    console.error(" MongoDB connection error:", err);
    process.exit(1);
  }
}