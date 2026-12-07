
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB;

async function run() {
  if (!uri || !dbName) {
    throw new Error('MongoDB environment variables are missing');
  }

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000
  });

  try {
    await client.connect();

    console.log('MongoDB Connected Successfully!');

    const db = client.db(dbName);

    console.log('Database:', db.databaseName);

    const collections = await db.listCollections().toArray();

    console.log('\nCollections:');

    for (const item of collections) {
      const count = await db
        .collection(item.name)
        .countDocuments();

      console.log(`${item.name}: ${count} records`);
    }

    console.log('\nAdmin Accounts:',
      await db.collection('admin_users').countDocuments()
    );

    console.log('Alumni Registrations:',
      await db.collection('alumni_registrations').countDocuments()
    );

    console.log('Website Data:',
      await db.collection('alokdia_data').countDocuments()
    );

  } catch (error) {
    console.error('MongoDB Error:', error.message);
  } finally {
    await client.close();
  }
}

run();



// const { MongoClient } = require('mongodb');

// const uri = process.env.MONGODB_URI;
// const dbName = process.env.MONGODB_DB;

// if (!uri || !dbName) {
//   console.error('Set MONGODB_URI and MONGODB_DB before running this test.');
//   process.exit(1);
// }

// const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });

// async function run() {
//   try {
//     await client.connect();
//     console.log('SUCCESS: Connected to MongoDB successfully!');
//     const db = client.db(dbName);
    
//     console.log('\n--- 1. DATABASE COLLECTIONS ---');
//     const cols = await db.listCollections().toArray();
//     for (const c of cols) {
//       const count = await db.collection(c.name).countDocuments();
//       console.log('  - ' + c.name + ': ' + count + ' records');
//     }

//     console.log('\n--- 2. ADMIN ACCOUNTS ---');
//     const users = await db.collection('admin_users').find().toArray();
//     users.forEach(u => console.log('  - Username: ' + u.username + ' | Role: ' + u.role + ' | Status: ' + u.status));

//     console.log('\n--- 3. ALUMNI REGISTRATIONS ---');
//     const alumni = await db.collection('alumni_registrations').find().toArray();
//     if (alumni.length === 0) {
//       console.log('  No alumni registered yet.');
//     } else {
//       alumni.forEach(a => console.log('  - Name: ' + a.name + ' | Batch: ' + a.batch + ' | Section: ' + (a.section || 'N/A') + ' | Phone: ' + a.phone));
//     }

//     console.log('\n--- 4. DATA OVERRIDES (NOTICES, EVENTS, ETC.) ---');
//     const dataItems = await db.collection('alokdia_data').find().toArray();
//     dataItems.forEach(d => console.log('  - Key: ' + d._id + ' (Updated: ' + (d.updatedAt ? new Date(d.updatedAt).toLocaleString() : 'N/A') + ')'));

//   } catch (err) {
//     console.error('Connection error:', err.message);
//   } finally {
//     await client.close();
//   }
// }

// run();
