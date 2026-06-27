const mongoose = require('mongoose');
const Listing = require('./model/listing');

const MONGO_URL = process.env.ATLASDB_URL;

async function migrate() {
  if (!MONGO_URL) {
    throw new Error('ATLASDB_URL is required in environment variables.');
  }
  await mongoose.connect(MONGO_URL);
  console.log('Connected to DB for migration');
  const docs = await Listing.find({}).lean();
  for (const doc of docs) {
    const updates = {};
    const unset = {};
    if (doc.descripition && !doc.description) {
      updates.description = doc.descripition;
      unset.descripition = '';
    }
    if (doc.countary && !doc.country) {
      updates.country = doc.countary;
      unset.countary = '';
    }
    if (Object.keys(updates).length) {
      await Listing.updateOne({ _id: doc._id }, { $set: updates, $unset: unset });
      console.log('Migrated', String(doc._id));
    }
  }
  await mongoose.disconnect();
  console.log('Migration complete');
}

migrate().catch(err => {
  console.error(err);
  process.exit(1);
});
