require('ts-node/register');

const config = require('./src/config').default;
const { connectToMongo, closeMongo } = require('./src/repositories/mongo');

(async () => {
  try {
    const client = await connectToMongo();
    const db = client.db(config.mongoDbName);
    const count = await db.collection('Embeded_TC').countDocuments();
    console.log(count);
  } catch (error) {
    console.error('ERROR', error);
    process.exit(1);
  } finally {
    await closeMongo();
  }
})();
