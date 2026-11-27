import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    // Automated tests always use their own database and never touch real data
    ...(env.NODE_ENV === 'test' ? { dbName: 'campusfix_test' } : {}),
  });
  console.log('MongoDB connected');
}