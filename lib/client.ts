import { get, set, del } from 'idb-keyval';
export type Doc = {
  _id?: string;
  title: string;
  code: string;
  mode: string;
  category?: string;
  folder?: string;
  tags?: string;
  updated?: number;
  status?: string;
  author?: string;
  featured?: boolean;
  description?: string;
  icon?: string;
  body?: string;
  expires?: number;
};
export const starters: Record<string, string> = {
  React:
    "import React from 'react'\n\nexport default function App(){\n  const [n,set] = React.useState(0)\n  return <button onClick={()=>set(n+1)}>Clicked {n} times</button>\n}",
  TypeScript:
    'const double = (n: number): number => n * 2\nconsole.log(double(21))',
  JavaScript: 'const values = [3, 6, 9]\nconsole.log(values.map(x => x * 2))',
  HTML: '<style>h1 {color:teal}</style>\n<h1>Hello, world!</h1>\n<button onclick="this.textContent=\'Done\'">Click me</button>',
  CSS: '.card {background: #dcfce7; padding: 24px; border-radius: 14px;}\nh2 {color: teal}',
  Python: "print('Hello')",
  Java: 'class Main { }',
  Text: '',
};
export const ext: Record<string, string> = {
  React: 'jsx',
  TypeScript: 'ts',
  JavaScript: 'js',
  HTML: 'html',
  CSS: 'css',
  Python: 'py',
  Java: 'java',
  Text: 'txt',
};
export async function api(action: string, data: any = {}) {
  const r = await fetch('/api/data', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, action }),
  });
  const out = await r.json();
  if (!r.ok) throw Error(out.error || 'Request failed');
  return out;
}
export async function track(event: string, id?: string) {
  try {
    let visitor = localStorage.getItem('forge-visitor');
    if (!visitor) {
      visitor = crypto.randomUUID();
      localStorage.setItem('forge-visitor', visitor);
    }
    await api('event', { visitor, event, id });
  } catch {}
}
export const draftKey = (uid: string, id?: string) =>
  'forge:draft:' + uid + ':' + (id || 'new');
export const draft = { get, set, del };
export function download(d: Doc) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([d.code], { type: 'text/plain;charset=utf-8' }),
  );
  a.download =
    (d.title.replace(/[^a-zA-Z0-9_-]/g, '-') || 'snippet') + '.' + ext[d.mode];
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
