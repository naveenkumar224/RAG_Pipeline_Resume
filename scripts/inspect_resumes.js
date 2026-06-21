const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env' });

const uri = process.env.MONGO_URI;
const dbName = process.env.MONGO_DB_NAME;
const colName = process.env.MONGO_COLLECTION;

if (!uri) {
  console.error('MONGO_URI missing');
  process.exit(1);
}

(async () => {
  const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  await client.connect();
  const db = client.db(dbName);
  const col = db.collection(colName);

  const one = await col.findOne({}, { projection: { _id: 0 } });
  const countAll = await col.countDocuments();
  const countFilterTotal = await col.countDocuments({
    $expr: {
      $gte: [
        { $convert: { input: '$total_Experience', to: 'double', onError: 0, onNull: 0 } },
        4
      ]
    }
  });
  const countFilterRelevant = await col.countDocuments({
    $expr: {
      $gte: [
        { $convert: { input: '$relevant_Experience', to: 'double', onError: 0, onNull: 0 } },
        4
      ]
    }
  });
  const countAnyExperienceField = await col.countDocuments({
    $or: [
      { total_Experience: { $exists: true } },
      { totalExperience: { $exists: true } },
      { yearsExperience: { $exists: true } },
      { experienceYears: { $exists: true } },
      { relevant_Experience: { $exists: true } },
      { relevantExperience: { $exists: true } }
    ]
  });

  console.log('countAll=', countAll);
  console.log('countAnyExperienceField=', countAnyExperienceField);
  console.log('countFilter total_Experience>=4=', countFilterTotal);
  console.log('countFilter relevant_Experience>=4=', countFilterRelevant);
  console.log('oneDocKeys=', Object.keys(one || {}).sort());
  console.log('sampleFields=', JSON.stringify({
    role: one?.role,
    company: one?.company,
    skills: one?.skills,
    total_Experience: one?.total_Experience,
    relevant_Experience: one?.relevant_Experience,
    experienceSummary: one?.experienceSummary
  }, null, 2));
  await client.close();
})();
