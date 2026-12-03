
const { MongoClient } = require('mongodb');

async function checkDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('MONGODB_URI secret is missing');
    process.exit(1);
  }

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 15000
  });

  try {
    await client.connect();

    const db = client.db('banehbaba');
    await db.command({ ping: 1 });

    console.log('MongoDB connection successful');
  } catch (error) {
    console.error('MongoDB connection failed');
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

checkDatabase();

