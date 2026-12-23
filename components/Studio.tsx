'use client';
import dynamic from 'next/dynamic';
import { useState, useEffect, useRef } from 'react';
import {
  Copy,
  Download,
  Play,
  Save,
  History,
  Link2,
  Trash2,
  Plus,
  ArrowLeft,
  RotateCcw,
} from 'lucide-react';
import { colors, source } from '@/lib/catalog';
import {
  api,
  track,
  draft,
  draftKey,
  Doc,
  download,
  starters,
} from '@/lib/client';
const Code = dynamic(() => import('./Code'), {
  ssr: false,
  loading: () => <p>Loading editor…</p>,
});
let bundle: Promise<string> | undefined;
async function page(d: Doc) {
  const js = await (bundle ??= fetch('/runtime.js').then((r) => {
    if (!r.ok) throw Error('Preview runtime unavailable');
    return r.text();
  }));
  const payload = JSON.stringify({ code: d.code, mode: d.mode }).replaceAll(
    '<',
    '\\u003c',
  );
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'"><style>body{font:15px system-ui;color:#17283d;background:#fff;margin:14px;overflow-wrap:anywhere}pre{background:#142338;color:#9ff4d7;padding:14px;white-space:pre-wrap;border-radius:8px}button{cursor:pointer}</style></head><body><div id="root"></div><pre id="output" hidden></pre><script type="application/json" id="payload">${payload}</script><script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
}
export default function Studio({
  row,
  owned,
  user,
  notify,
  back,
  refresh,
  login,
  categories,
}: any) {
  const built = !!row.body;
  const uid = user?.id || 'guest';
  const [doc, update] = useState<Doc>({
    ...row,
    _id: owned ? row._id : undefined,
    code: built ? source(row) : row.code,
  });
  const [preview, show] = useState(''),
    [frame, tick] = useState(0),
    [busy, wait] = useState(false),
    [revision, revisions] = useState<Doc[]>([]),
    [share, link] = useState(''),
    [savedDraft, offer] = useState<any>(null),
    [info, help] = useState(false),
    [dirty, mark] = useState(false);
  const [color, pick] = useState(colors[0]),
    [size, limit] = useState(4),
    [radius, round] = useState(10),
    [columns, cols] = useState(['Name', 'Team', 'Status']);
  const [publishing, publish] = useState(false),
    [view, tab] = useState('Split');
  const key = draftKey(uid, doc._id || row._id);
  const snapshot = useRef(doc);
  const playable = !['Python', 'Java', 'Text'].includes(doc.mode);
  function edit(p: Partial<Doc>) {
    const next = { ...snapshot.current, ...p };
    snapshot.current = next;
    update(next);
    mark(true);
    draft
      .set(key, next)
      .catch(() => notify('Draft storage unavailable. Download a copy.'));
  }
  async function run(d = doc) {
    if (['Python', 'Java', 'Text'].includes(d.mode)) return;
    try {
      show(await page(d));
      tick((n) => n + 1);
      if (view === 'Code') tab('Split');
    } catch {
      bundle = undefined;
      notify('Could not open preview');
    }
  }
  useEffect(() => {
    if (built) run(doc);
    draft
      .get(key)
      .then((d) => {
        if (d && d.code !== doc.code) offer(d);
      })
      .catch(() => {});
  }, []);
  function customize(a: string, n: number, r: number, c: string[]) {
    if (!c.length) return notify('Keep at least one column');
    if (
      doc.code !== source(row, color, size, columns) &&
      !confirm('Regenerate the example and replace your manual code edits?')
    )
      return;
    pick(a);
    limit(n);
    round(r);
    cols(c);
    const code = source(row, a, n, c);
    edit({ code, mode: 'React' });
    run({ ...doc, code, mode: 'React' });
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify('Copied');
      if (built && value === doc.code) track('copy', row._id);
    } catch {
      prompt('Copy this value', value);
    }
  }
  async function request(fn: () => Promise<void>) {
    wait(true);
    try {
      await fn();
    } catch (e: any) {
      notify(e.message);
    } finally {
      wait(false);
    }
  }
  async function save(fork = false) {
    if (!user) return login();
    if (!doc.title.trim() || !doc.code.trim())
      return notify('Enter a title and code');
    if (
      !fork &&
      doc._id &&
      doc.status === 'published' &&
      !confirm(
        'Saving removes the current publication and revokes existing links. Continue?',
      )
    )
      return;
    await request(async () => {
      const res = await api('save', {
        ...doc,
        body: undefined,
        id: fork ? '' : doc._id,
        publish: publishing,
      });
      await draft.del(key).catch(() => {});
      mark(false);
      notify(
        publishing
          ? user.role === 'admin'
            ? 'Published'
            : 'Sent for review'
          : 'Saved privately',
      );
      await refresh(res._id);
    });
  }
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!busy) save();
      }
    };
    window.addEventListener('keydown', handler, true);
    return () => window.removeEventListener('keydown', handler, true);
  });
  return (
    <div className="studio">
      <div className="row spread">
        <button onClick={back}>
          <ArrowLeft />
          Back
        </button>
        <div className="row">
          <button onClick={() => help(!info)}>Usage guide</button>
          <button onClick={() => copy(doc.code)}>
            <Copy />
            Copy
          </button>
          <button
            title="Download file"
            aria-label="Download file"
            onClick={() => download(doc)}
          >
            <Download />
          </button>
          <button
            className="primary"
            disabled={!playable}
            onClick={() => run()}
          >
            <Play />
            Run
          </button>
        </div>
      </div>
      {info && (
        <section className="box">
          React examples export a default component. Copy into App.jsx of a
          React project. The CSS is embedded. The preview supports React imports
          only. TypeScript strips types without type checking. CSS targets
          .card, h2, p and button. Network calls are disabled. Only run code you
          trust. Drafts stay in this browser.
        </section>
      )}
      {savedDraft && (
        <div className="box row">
          Unsaved draft found.
          <button
            onClick={() => {
              const { code, title, mode } = savedDraft;
              edit({ code, title, mode });
              offer(null);
            }}
          >
            Restore draft
          </button>
          <button
            onClick={() => {
              draft.del(key);
              offer(null);
            }}
          >
            Discard
          </button>
        </div>
      )}
      <div className="row">
        <input
          className="titleInput"
          aria-label="Snippet title"
          placeholder="Snippet title"
          value={doc.title}
          onChange={(e) => edit({ title: e.target.value })}
        />
        <select
          aria-label="Language"
          value={doc.mode}
          onChange={(e) => {
            edit({ mode: e.target.value });
            show('');
          }}
        >
          {Object.keys(starters).map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <button
          onClick={() => {
            if (confirm('Replace current code with a language example?')) {
              edit({ code: starters[doc.mode] });
              show('');
            }
          }}
        >
          <RotateCcw />
          Starter
        </button>
      </div>
      {built && (
        <div className="box row">
          <b>Customize</b>
          {colors.map((c) => (
            <button
              key={c}
              aria-label={c}
              className="swatch"
              style={{ background: c }}
              aria-pressed={color === c}
              onClick={() => customize(c, size, radius, columns)}
            />
          ))}
          <label>
            Corners{' '}
            <select
              value={radius}
              onChange={(e) => customize(color, size, +e.target.value, columns)}
            >
              {[0, 6, 10, 18].map((r) => (
                <option key={r} value={r}>
                  {r}px
                </option>
              ))}
            </select>
          </label>
          {row._id === 'ui-1' && (
            <>
              <label>
                Rows{' '}
                <select
                  value={size}
                  onChange={(e) =>
                    customize(color, +e.target.value, radius, columns)
                  }
                >
                  {[3, 4, 6, 12].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              {['Name', 'Team', 'Status'].map((c) => (
                <label key={c}>
                  <input
                    type="checkbox"
                    checked={columns.includes(c)}
                    onChange={() =>
                      customize(
                        color,
                        size,
                        radius,
                        columns.includes(c)
                          ? columns.filter((v) => v !== c)
                          : [...columns, c],
                      )
                    }
                  />
                  {c}
                </label>
              ))}
            </>
          )}
        </div>
      )}
      <div className="row spread">
        <div className="row">
          {['Code', 'Split', 'Preview'].map((t) => (
            <button
              key={t}
              className={view === t ? 'active' : ''}
              onClick={() => tab(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <small>
          {dirty
            ? 'Unsaved changes · Ctrl / ⌘ + S'
            : doc.status || 'Editable copy'}
        </small>
      </div>
      <div className={view === 'Split' ? 'panes' : 'single'}>
        {view !== 'Preview' && (
          <div className="code">
            <Code
              mode={doc.mode}
              code={doc.code}
              change={(code: string) => edit({ code })}
            />
          </div>
        )}
        {view !== 'Code' &&
          (preview && playable ? (
            <iframe
              sandbox="allow-scripts"
              referrerPolicy="no-referrer"
              key={frame}
              title="Live preview"
              srcDoc={preview}
            />
          ) : (
            <div className="box empty">
              {playable
                ? 'Review the code, then click Run to preview.'
                : 'Editor only. Download to run locally.'}
            </div>
          ))}
      </div>
      <section className="box">
        <h3>Save to vault</h3>
        <div className="row fields">
          <input
            placeholder="Folder"
            value={doc.folder || ''}
            onChange={(e) => edit({ folder: e.target.value })}
          />
          <input
            placeholder="Tags, comma separated"
            value={doc.tags || ''}
            onChange={(e) => edit({ tags: e.target.value })}
          />
          <input
            list="categories"
            placeholder="Category"
            value={doc.category || ''}
            onChange={(e) => edit({ category: e.target.value })}
          />
          <datalist id="categories">
            {categories.map((x: string) => (
              <option key={x}>{x}</option>
            ))}
          </datalist>
        </div>
        <div className="row">
          <label>
            <input
              type="checkbox"
              checked={publishing}
              onChange={(e) => publish(e.target.checked)}
            />
            {user?.role === 'admin'
              ? 'Publish publicly'
              : 'Submit for public review'}
          </label>
          <button disabled={busy} className="primary" onClick={() => save()}>
            <Save />
            {!user
              ? 'Sign in to save'
              : publishing
                ? 'Save and submit'
                : 'Save privately'}
          </button>
          {doc._id && (
            <>
              <button disabled={busy} onClick={() => save(true)}>
                <Plus />
                Fork
              </button>
              <button
                onClick={() =>
                  request(async () => {
                    const rows = await api('history', { id: doc._id });
                    revisions(rows);
                    if (!rows.length) notify('No older versions');
                  })
                }
              >
                <History />
                Versions
              </button>
              <button
                disabled={busy}
                onClick={() => {
                  if (confirm('Delete this snippet and its history?'))
                    request(async () => {
                      await api('delete', { id: doc._id });
                      await draft.del(key).catch(() => {});
                      refresh();
                    });
                }}
              >
                <Trash2 />
                Delete
              </button>
            </>
          )}
        </div>
        {doc._id && (
          <div className="row">
            <Link2 />
            Share saved version{' '}
            {[
              [60, '1 hour'],
              [1440, '1 day'],
              [10080, '7 days'],
              [0, 'Revoke'],
            ].map(([minutes, label]) => (
              <button
                disabled={busy || (dirty && !!minutes)}
                key={label}
                onClick={() =>
                  request(async () => {
                    const r = await api('share', { id: doc._id, minutes });
                    const url = r.token
                      ? location.origin + '/#share/' + r.token
                      : '';
                    link(url);
                    if (url) copy(url);
                    else notify('Link revoked');
                  })
                }
              >
                {label}
              </button>
            ))}
            {share && (
              <input
                readOnly
                value={share}
                onFocus={(e) => e.target.select()}
              />
            )}
          </div>
        )}
        {revision.map((v) => (
          <div className="row" key={v.updated}>
            {v.title} · {new Date(v.updated!).toLocaleString()}
            <button
              onClick={() => {
                const { code, title, tags, category, folder, mode } = v;
                edit({ code, title, tags, category, folder, mode });
                show('');
                revisions([]);
                notify('Restored to editor. Save to keep changes.');
              }}
            >
              Restore
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
