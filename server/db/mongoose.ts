import mongoose from 'mongoose';

let isConnected = false;

export async function connectDB(): Promise<void> {
  if (isConnected) return;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('[MongoDB] MONGODB_URI is not set in .env — skipping MongoDB connection.');
    return;
  }

  try {
    await mongoose.connect(uri);
    isConnected = true;
    console.log('[MongoDB] Connected to MongoDB via Mongoose');
  } catch (err) {
    console.error('[MongoDB] Connection error:', err);
  }
}
