// @ts-nocheck
const config = require('./src/config').default;
const { connectToMongo, closeMongo } = require('./src/repositories/mongo');
(async () => {
  try {
    const client = await connectToMongo();
    const db = client.db(config.mongoDbName);
    console.log('dbName', config.mongoDbName);
    const cols = await db.listCollections().toArray();
    console.log('collections', JSON.stringify(cols.map(c => c.name), null, 2));
    for (const col of cols) {
      const c = db.collection(col.name);
      const count = await c.countDocuments();
      console.log('col', col.name, 'count', count);
      if (count > 0) {
        const sample = await c.find({}).limit(3).toArray();
        console.log('sample', col.name, JSON.stringify(sample, null, 2));
      }
    }
  } catch (err) {
    console.error(err);
    process.exit(1);
  } finally {
    await closeMongo();
  }
})();
