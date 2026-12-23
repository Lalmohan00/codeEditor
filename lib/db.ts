import mongoose from 'mongoose';
import { createHash } from 'node:crypto';
const conn = globalThis as typeof globalThis & {
  forge?: Promise<typeof mongoose>;
};
export async function db() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw Error('MongoDB not configured');
  if (!conn.forge)
    conn.forge = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 3500, maxPoolSize: 8 })
      .then(async (m) => {
        const database = m.connection.db!;
        await Promise.all([
          database
            .collection('members')
            .createIndex({ provider: 1, identity: 1 }, { unique: true }),
          database.collection('notes').createIndex({ owner: 1, updated: -1 }),
          database.collection('notes').createIndex({ status: 1, updated: -1 }),
          database
            .collection('limits')
            .createIndex({ until: 1 }, { expireAfterSeconds: 0 }),
          database
            .collection('views')
            .createIndex({ until: 1 }, { expireAfterSeconds: 0 }),
        ]);
        return m;
      })
      .catch((err) => {
        delete conn.forge;
        throw err;
      });
  return (await conn.forge).connection.db!;
}
export const hash = (s: string) => createHash('sha256').update(s).digest('hex');
export async function allow(key: string, max: number) {
  const limits = (await db()).collection<any>('limits');
  const r = await limits.findOneAndUpdate(
    { _id: hash(key + ':' + Math.floor(Date.now() / 60000)) },
    { $inc: { n: 1 }, $setOnInsert: { until: new Date(Date.now() + 120000) } },
    { upsert: true, returnDocument: 'after' },
  );
  return r && r.n <= max;
}
