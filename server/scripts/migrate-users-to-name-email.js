/**
 * Migrates existing users from old schema (username, password) to new schema (name, email, password).
 * - name = previous username
 * - email = username (sanitized) + '@migrated.local' for uniqueness
 * Run once: node scripts/migrate-users-to-name-email.js
 * Requires .env with MONGODB_URI.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

async function migrate() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const db = mongoose.connection.db;
  const collection = db.collection('users');

  const oldUsers = await collection.find({ username: { $exists: true }, email: { $exists: false } }).toArray();
  if (oldUsers.length === 0) {
    console.log('No users to migrate (all already have name/email or collection is empty).');
    await mongoose.disconnect();
    return;
  }

  try {
    await collection.dropIndex('username_1');
    console.log('Dropped old unique index on username (so $unset does not conflict).');
  } catch (e) {
    if (e.code !== 27 && e.codeName !== 'IndexNotFound') throw e;
  }

  console.log(`Found ${oldUsers.length} user(s) to migrate.`);

  for (const user of oldUsers) {
    const username = user.username;
    if (!username) continue;
    const name = String(username).trim() || 'User';
    const sanitized = String(username).replace(/@/g, '_').toLowerCase();
    let email = `${sanitized}@migrated.local`;

    try {
      await collection.updateOne(
        { _id: user._id },
        {
          $set: { name, email },
          $unset: { username: '' },
        }
      );
    } catch (err) {
      if (err.code === 11000) {
        email = `${sanitized}_${user._id.toString()}@migrated.local`;
        await collection.updateOne(
          { _id: user._id },
          { $set: { name, email }, $unset: { username: '' } }
        );
      } else throw err;
    }
    console.log(`  Migrated: "${username}" → name="${name}", email="${email}"`);
  }

  console.log('Migration complete. Users can log in with email and their existing password.');
  console.log('Migrated accounts use email like: <username>@migrated.local');
  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
