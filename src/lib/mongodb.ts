import { Db, MongoClient } from 'mongodb';

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  return Boolean(uri && !uri.includes('<user>') && !uri.includes('<password>'));
}

export async function getMongoDb(): Promise<Db | null> {
  if (!isMongoConfigured()) return null;

  const uri = process.env.MONGODB_URI!.trim();
  const dbName = process.env.MONGODB_DB?.trim() || 'legal_metrology';

  try {
    if (!globalThis._mongoClientPromise) {
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 4000,
        connectTimeoutMS: 4000,
      });
      globalThis._mongoClientPromise = client.connect();
    }
    const connected = await globalThis._mongoClientPromise;
    return connected.db(dbName);
  } catch (err) {
    globalThis._mongoClientPromise = undefined;
    console.warn('MongoDB connection unavailable, falling back to local storage:', (err as Error).message);
    return null;
  }
}
