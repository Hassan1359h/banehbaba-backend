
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
    console.error('Error type:', error.name);
    console.error('Error code:', error.code || 'not provided');

    const safeMessage = String(error.message || '')
      .replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, '[HIDDEN]');

    console.error('Details:', safeMessage);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

checkDatabase();
