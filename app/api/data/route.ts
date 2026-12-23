import { getServerSession } from 'next-auth';
import { auth } from '@/lib/auth';
import { db, allow, hash } from '@/lib/db';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
export const dynamic = 'force-dynamic';
const reply = (v: any, status = 200) =>
  Response.json(v, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
const fail = (error: string, status = 400) => reply({ error }, status);
const text = (s: unknown, n = 100) =>
  typeof s === 'string' ? s.trim().slice(0, n) : '';
const exposed = {
  title: 1,
  mode: 1,
  code: 1,
  tags: 1,
  category: 1,
  updated: 1,
  featured: 1,
  author: 1,
};
const modes = [
  'React',
  'TypeScript',
  'JavaScript',
  'HTML',
  'CSS',
  'Python',
  'Java',
  'Text',
];
export async function POST(req: Request) {
  if (
    req.headers.get('sec-fetch-site') === 'cross-site' ||
    !req.headers.get('content-type')?.startsWith('application/json')
  )
    return fail('Invalid request', 403);
  try {
    const body = await req.text();
    if (body.length > 180000) return fail('Request too large', 413);
    const x = JSON.parse(body);
    const action = text(x.action),
      id = text(x.id);
    const database = await db();
    const col = (name: string) => database.collection<any>(name);
    const members = col('members'),
      notes = col('notes'),
      stats = col('stats'),
      views = col('views'),
      settings = col('settings');
    const now = Date.now();
    const ip =
      req.headers.get('x-real-ip') ||
      req.headers.get('x-forwarded-for')?.split(',')[0] ||
      'local';
    if (action === 'register') {
      const email = text(x.email, 254).toLowerCase(),
        name = text(x.name, 60);
      if (
        !name ||
        !/^\S+@\S+\.\S+$/.test(email) ||
        typeof x.password !== 'string' ||
        x.password.length < 10 ||
        Buffer.byteLength(x.password) > 72
      )
        return fail('Use a valid name, email and a password of 10–72 bytes.');
      if (!(await allow('register:' + ip, 6)))
        return fail('Wait a minute before registering again.', 429);
      await members.insertOne({
        _id: randomUUID(),
        identity: email,
        provider: 'credentials',
        email,
        name,
        password: await bcrypt.hash(x.password, 12),
        role: 'user',
        created: now,
        blocked: false,
        favorites: [],
      });
      return reply({ ok: true });
    }
    if (action === 'shared') {
      const doc = await notes.findOne(
        { share: hash(text(x.token)), expires: { $gt: now } },
        { projection: exposed },
      );
      return doc ? reply(doc) : fail('Link is expired or revoked.', 404);
    }
    if (action === 'event') {
      const visitor = text(x.visitor);
      if (
        !/^[a-f0-9-]{36}$/.test(visitor) ||
        !(await allow('event:' + ip, 180))
      )
        return reply({});
      const day = new Date().toISOString().slice(0, 10);
      if (x.event === 'visit')
        await views.updateOne(
          { _id: day + hash(visitor) },
          { $setOnInsert: { day, until: new Date(now + 31 * 86400000) } },
          { upsert: true },
        );
      if (['copy', 'open'].includes(x.event) && /^[a-z0-9-]{1,60}$/.test(id))
        await stats.updateOne(
          { _id: id },
          { $inc: { [x.event]: 1 } },
          { upsert: true },
        );
      return reply({});
    }
    const session = await getServerSession(auth);
    const uid = (session?.user as any)?.id;
    const user =
      typeof uid === 'string' ? await members.findOne({ _id: uid }) : null;
    if (user?.blocked)
      return fail('Account disabled. Sign out to continue.', 403);
    const admin = user?.role === 'admin';
    if (action === 'load') {
      const [published, mine, config] = await Promise.all([
        notes
          .find({ status: 'published' }, { projection: exposed })
          .sort({ featured: -1, updated: -1 })
          .limit(300)
          .toArray(),
        user
          ? notes
              .find({ owner: uid }, { projection: { history: 0, share: 0 } })
              .sort({ updated: -1 })
              .toArray()
          : [],
        settings.findOne({ _id: 'library' }),
      ]);
      return reply({
        user: user
          ? {
              id: uid,
              name: user.name,
              role: user.role,
              favorites: user.favorites || [],
            }
          : null,
        mine,
        published,
        config: config || {},
      });
    }
    if (!user) return fail('Sign in to continue.', 401);
    const owned = { _id: id, owner: uid };
    if (action === 'favorite') {
      if (!id) return fail('Choose a component.');
      await members.updateOne(
        { _id: uid },
        x.on
          ? { $addToSet: { favorites: id } }
          : ({ $pull: { favorites: id } } as any),
      );
      return reply({});
    }
    if (action === 'save') {
      const title = text(x.title, 100),
        mode = text(x.mode),
        code = x.code;
      if (
        !title ||
        !modes.includes(mode) ||
        typeof code !== 'string' ||
        !code.trim() ||
        code.length > 100000
      )
        return fail('Add a title and code up to 100,000 characters.');
      const fields = {
        title,
        mode,
        code,
        tags: text(x.tags, 240),
        category: text(x.category, 50) || 'General',
        folder: text(x.folder, 60) || 'Personal',
        status: x.publish ? (admin ? 'published' : 'pending') : 'private',
        author: user.name,
        updated: now,
      };
      if (!id) {
        const _id = randomUUID();
        await notes.insertOne({
          _id,
          ...fields,
          owner: uid,
          created: now,
          history: [],
          featured: false,
        });
        return reply({ _id });
      }
      const current = await notes.findOne(owned);
      if (!current) return fail('Snippet unavailable.', 404);
      if (current.updated !== x.updated)
        return fail('This snippet changed. Refresh before editing.', 409);
      const {
        title: t,
        mode: m,
        code: c,
        tags,
        folder,
        category,
        updated,
      } = current;
      const result = await notes.updateOne(
        { ...owned, updated },
        {
          $set: {
            ...fields,
            featured: false,
            history: [
              { title: t, mode: m, code: c, tags, folder, category, updated },
              ...current.history,
            ].slice(0, 10),
          },
          $unset: { share: '', expires: '' },
        },
      );
      return result.matchedCount
        ? reply({ _id: id })
        : fail('Edit conflict. Refresh and retry.', 409);
    }
    if (action === 'history') {
      const doc = await notes.findOne(owned);
      return doc ? reply(doc.history) : fail('Not found', 404);
    }
    if (action === 'delete') {
      const result = await notes.deleteOne(owned);
      return result.deletedCount ? reply({}) : fail('Not found', 404);
    }
    if (action === 'share') {
      const minutes = [60, 1440, 10080].includes(x.minutes) ? x.minutes : 0;
      const token = randomUUID();
      const result = await notes.updateOne(
        owned,
        minutes
          ? { $set: { share: hash(token), expires: now + minutes * 60000 } }
          : { $unset: { share: '', expires: '' } },
      );
      return result.matchedCount
        ? reply({ token: minutes ? token : '' })
        : fail('Not found', 404);
    }
    if (!admin) return fail('Admin access required.', 403);
    if (action === 'overview') {
      const [users, queue, metrics, traffic] = await Promise.all([
        members
          .find(
            {},
            {
              projection: {
                email: 1,
                name: 1,
                role: 1,
                provider: 1,
                blocked: 1,
              },
            },
          )
          .sort({ created: -1 })
          .toArray(),
        notes
          .find(
            { status: { $in: ['pending', 'published'] } },
            { projection: { ...exposed, status: 1 } },
          )
          .sort({ updated: -1 })
          .toArray(),
        stats.find({}).sort({ copy: -1 }).toArray(),
        views
          .aggregate([
            { $group: { _id: '$day', count: { $sum: 1 } } },
            { $sort: { _id: -1 } },
            { $limit: 30 },
          ])
          .toArray(),
      ]);
      return reply({ users, queue, metrics, traffic });
    }
    if (action === 'member') {
      const result = await members.updateOne(
        { _id: id, role: 'user' },
        { $set: { blocked: !!x.block } },
      );
      return result.matchedCount
        ? reply({})
        : fail('Only regular accounts can be changed.');
    }
    if (action === 'moderate') {
      const result = await notes.updateOne(
        {
          _id: id,
          updated: x.updated,
          status: { $in: ['pending', 'published'] },
        },
        {
          $set: {
            status: x.publish ? 'published' : 'private',
            featured: !!x.publish && !!x.featured,
          },
        },
      );
      return result.matchedCount
        ? reply({})
        : fail('Submission changed. Reload the review queue.', 409);
    }
    if (action === 'settings') {
      const values = (a: any) =>
        Array.isArray(a)
          ? Array.from(
              new Set(
                a
                  .slice(0, 80)
                  .map((v) => text(v, 60))
                  .filter(Boolean),
              ),
            )
          : [];
      await settings.updateOne(
        { _id: 'library' },
        {
          $set: {
            hidden: values(x.hidden),
            featured: values(x.featured),
            categories: values(x.categories),
          },
        },
        { upsert: true },
      );
      return reply({});
    }
    return fail('Unknown action');
  } catch (err: any) {
    if (err.code === 11000)
      return fail('Already registered or duplicate record.', 409);
    return fail(
      'Database unavailable. Check the server MongoDB configuration.',
      503,
    );
  }
}
