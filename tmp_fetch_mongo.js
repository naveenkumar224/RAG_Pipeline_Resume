const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGO_URI;
const dbName = process.env.MONGO_DB_NAME || 'DB_Resumes';
const collName = process.env.MONGO_COLLECTION || 'Resumes';

(async () => {
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000,
    tls: uri.startsWith('mongodb+srv://')
  });

  try {
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection(collName);

    const docs = await collection.find({}, {
      projection: {
        name: 1,
        email: 1,
        role: 1,
        company: 1,
        location: 1,
        skills: 1,
        text: 1,
        experienceSummary: 1,
        total_Experience: 1,
        relevant_Experience: 1
      }
    }).limit(3).toArray();

    console.log(JSON.stringify(docs, null, 2));
  } catch (err) {
    console.error('ERROR', err);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
})();
