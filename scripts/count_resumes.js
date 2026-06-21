const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env' });

const mongoUri = process.env.MONGO_URI;
const dbName = process.env.MONGO_DB_NAME || process.env.MONGO_DB || 'test';
const collectionName = process.env.MONGO_COLLECTION || 'resumes';

if (!mongoUri) {
  console.error('MONGO_URI not found in .env');
  process.exit(2);
}

async function main() {
  const client = new MongoClient(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
  try {
    await client.connect();
    const db = client.db(dbName);
    const count = await db.collection(collectionName).countDocuments();
    console.log(JSON.stringify({ db: dbName, collection: collectionName, count }));
  } catch (err) {
    console.error('ERROR:', err && err.message ? err.message : err);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

main();
