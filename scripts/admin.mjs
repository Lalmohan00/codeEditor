import mongoose from 'mongoose';
const email = process.argv[2]?.trim().toLowerCase();
if (!email || !email.includes('@'))
  throw Error('Use npm run admin -- your-registered-email');
await mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
});
try {
  const result = await mongoose.connection.db
    .collection('members')
    .updateOne({ email, provider: 'credentials' }, { $set: { role: 'admin' } });
  if (!result.matchedCount)
    throw Error('Register a password account with this address first.');
  console.log('Admin access enabled. Refresh the app.');
} finally {
  await mongoose.disconnect();
}
