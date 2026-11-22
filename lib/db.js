import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
// The existing database is spelled this way on purpose; don't "fix" it.
// Shared with lib/auth.js so both clients use the same database.
export const DB_NAME = "conginitionx";

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local"
  );
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectToDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      dbName: DB_NAME,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  console.log("Successfully connected To MONGO_DB");

  return cached.conn;
}

// export async function connectToDB(){
//   if (mongoose.connections[0].readyState) return;
//   await mongoose.connect(MONGODB_URI, {
//     dbName,
//   });
// };
