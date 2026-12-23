import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { build } from 'esbuild';
if (!process.env.NEXTAUTH_SECRET && !process.env.CI && !process.env.VERCEL) {
  if (!fs.existsSync('.env')) fs.copyFileSync('.env.example', '.env');
  const file = fs.readFileSync('.env', 'utf8');
  if (/^NEXTAUTH_SECRET=[ \t]*\r?$/m.test(file))
    fs.writeFileSync(
      '.env',
      file.replace(
        /^NEXTAUTH_SECRET=[ \t]*\r?$/m,
        'NEXTAUTH_SECRET=' + randomBytes(40).toString('hex'),
      ),
    );
}
await build({
  entryPoints: ['scripts/runtime.js'],
  bundle: true,
  minify: true,
  outfile: 'public/runtime.js',
  define: { 'process.env.NODE_ENV': '"production"' },
  platform: 'browser',
  legalComments: 'inline',
});
