import { MongoClient, type Db } from "mongodb";

let client: MongoClient | undefined;
let db: Db | undefined;

/** Local dev default when MONGODB_URI is unset (matches .env.example). */
const DEFAULT_MONGODB_URI = "mongodb://127.0.0.1:27017/bljobsite";

export function getMongoUri(): string {
  const uri =
    process.env.MONGODB_URI ??
    (process.env.NODE_ENV !== "production" ? DEFAULT_MONGODB_URI : undefined);
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }
  return uri;
}

export async function getDb(): Promise<Db> {
  if (db) return db;
  client = new MongoClient(getMongoUri());
  await client.connect();
  db = client.db();
  return db;
}

export async function closeDb(): Promise<void> {
  await client?.close();
  client = undefined;
  db = undefined;
}