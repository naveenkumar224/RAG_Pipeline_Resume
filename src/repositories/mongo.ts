import { MongoClient, Db } from 'mongodb';
import config from '../config';

let client: MongoClient | null = null;

export async function connectToMongo(): Promise<MongoClient> {
  if (client) {
    return client;
  }
  const options: any = {
    serverSelectionTimeoutMS: 10000,
  };

  const shouldUseTls = config.mongoTls || config.mongoUri.startsWith('mongodb+srv://');
  if (shouldUseTls) {
    options.tls = true;
  }

  if (config.mongoTlsAllowInvalidCertificates) {
    options.tlsAllowInvalidCertificates = true;
  }

  client = new MongoClient(config.mongoUri, options);
  try {
    await client.connect();
  } catch (err) {
    // rethrow after logging for clarity
    // eslint-disable-next-line no-console
    console.error('MongoClient.connect error:', err);
    throw err;
  }
  return client;
}

export function getDb(): Db {
  if (!client) throw new Error('Mongo client not connected');
  return client.db(config.mongoDbName);
}

export async function pingDb(): Promise<{ ok: number }> {
  const c = await connectToMongo();
  const db = c.db(config.mongoDbName);
  // Use command ping for a lightweight check
  return db.command({ ping: 1 }) as Promise<{ ok: number }>;
}

export async function closeMongo(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
  }
}
