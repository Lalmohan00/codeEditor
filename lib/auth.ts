import type { NextAuthOptions } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Github from 'next-auth/providers/github';
import bcrypt from 'bcryptjs';
import { db, allow } from './db';
import { randomUUID } from 'node:crypto';
export const auth: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: 'jwt', maxAge: 86400 * 7 },
  providers: [
    Credentials({
      name: 'Email',
      credentials: { email: {}, password: {} },
      async authorize(c) {
        const identity = c?.email?.trim().toLowerCase();
        if (
          !identity ||
          !c?.password ||
          !(await allow('login:' + identity, 12))
        )
          return null;
        const user = await (
          await db()
        )
          .collection<any>('members')
          .findOne({ provider: 'credentials', identity });
        if (
          !user ||
          user.blocked ||
          !(await bcrypt.compare(c.password, user.password))
        )
          return null;
        return { id: user._id, name: user.name, email: user.email };
      },
    }),
    ...(process.env.GITHUB_ID && process.env.GITHUB_SECRET
      ? [
          Github({
            clientId: process.env.GITHUB_ID,
            clientSecret: process.env.GITHUB_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (account?.provider === 'github') {
        const m = await (
          await db()
        )
          .collection<any>('members')
          .findOneAndUpdate(
            { provider: 'github', identity: account.providerAccountId },
            {
              $setOnInsert: {
                _id: randomUUID(),
                email: user.email || '',
                name: user.name || 'GitHub member',
                role: 'user',
                blocked: false,
                created: Date.now(),
              },
            },
            { upsert: true, returnDocument: 'after' },
          );
        if (!m || m.blocked) throw Error('Account disabled');
        token.sub = m._id;
      } else if (user) token.sub = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) Object.assign(session.user, { id: token.sub });
      return session;
    },
  },
};
