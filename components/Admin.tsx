'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/client';
import { catalog } from '@/lib/catalog';
export default function Admin({ config, notify, open, reload }: any) {
  const [data, set] = useState<any>(),
    [tab, select] = useState('Reports'),
    [busy, wait] = useState(false);
  const [categories, edit] = useState((config.categories || []).join(', '));
  const [choices, choose] = useState<any>({
    featured: config.featured || [],
    hidden: config.hidden || [],
  });
  async function fetchData() {
    try {
      set(await api('overview'));
    } catch (e: any) {
      notify(e.message);
    }
  }
  useEffect(() => {
    fetchData();
  }, []);
  async function change(action: string, body: any) {
    wait(true);
    try {
      await api(action, body);
      await fetchData();
      await reload();
      notify('Updated');
    } catch (e: any) {
      notify(e.message);
    } finally {
      wait(false);
    }
  }
  if (!data) return <p>Loading reports…</p>;
  const names: any = Object.fromEntries(catalog.map((c) => [c._id, c.title]));
  return (
    <div className="admin">
      <h1>Administration</h1>
      <div className="row">
        {['Reports', 'Review queue', 'Members', 'Catalog'].map((t) => (
          <button
            key={t}
            className={tab === t ? 'active' : ''}
            onClick={() => select(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'Reports' && (
        <>
          <div className="stats">
            {[
              ['Members', data.users.length],
              [
                'Pending',
                data.queue.filter((x: any) => x.status === 'pending').length,
              ],
              [
                'Browsers today',
                data.traffic.find(
                  (x: any) => x._id === new Date().toISOString().slice(0, 10),
                )?.count || 0,
              ],
              [
                'Copies',
                data.metrics.reduce(
                  (a: number, m: any) => a + (m.copy || 0),
                  0,
                ),
              ],
            ].map(([k, n]) => (
              <div key={k} className="box">
                {k}
                <h1>{n}</h1>
              </div>
            ))}
          </div>
          <h3>Library activity · all time</h3>
          {data.metrics.length === 0 && <p>No events yet.</p>}
          {data.metrics.map((m: any) => (
            <div key={m._id} className="box row spread">
              <b>{names[m._id] || m._id}</b>
              <span>
                {m.open || 0} opens · {m.copy || 0} copies
              </span>
            </div>
          ))}
          <h3>Daily browsers · UTC</h3>
          {data.traffic.map((m: any) => (
            <p key={m._id}>
              {m._id} · {m.count}
            </p>
          ))}
        </>
      )}
      {tab === 'Review queue' && (
        <>
          {!data.queue.length && <p>No submissions yet.</p>}
          {data.queue.map((m: any) => (
            <div className="box" key={m._id}>
              <b>{m.title}</b> · {m.author} · {m.status}
              <details>
                <summary>Inspect source</summary>
                <pre>{m.code}</pre>
              </details>
              <div className="row">
                <button onClick={() => open(m)}>Open copy</button>
                {['Publish', 'Feature', 'Return to private'].map((s, i) => (
                  <button
                    key={s}
                    disabled={busy}
                    onClick={() =>
                      change('moderate', {
                        id: m._id,
                        updated: m.updated,
                        publish: i !== 2,
                        featured: i === 1,
                      })
                    }
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </>
      )}
      {tab === 'Members' &&
        data.users.map((u: any) => (
          <div key={u._id} className="box row spread">
            <span>
              {u.name} · {u.email} · {u.provider}
            </span>
            {u.role === 'admin' ? (
              <b>Administrator</b>
            ) : (
              <button
                disabled={busy}
                onClick={() =>
                  change('member', { id: u._id, block: !u.blocked })
                }
              >
                {u.blocked ? 'Enable' : 'Block'}
              </button>
            )}
          </div>
        ))}
      {tab === 'Catalog' && (
        <>
          <p>
            Add categories for the editor. Open a template and publish your own
            variant to customize the catalog.
          </p>
          <div className="row">
            <input
              placeholder="Custom categories, comma separated"
              value={categories}
              onChange={(e) => edit(e.target.value)}
            />
            <button
              className="primary"
              disabled={busy}
              onClick={() =>
                change('settings', {
                  ...choices,
                  categories: categories.split(','),
                })
              }
            >
              Save catalog
            </button>
          </div>
          {catalog.map((c) => (
            <div className="row box spread" key={c._id}>
              <button onClick={() => open(c)}>{c.title}</button>
              <div className="row">
                {['featured', 'hidden'].map((k) => (
                  <label key={k}>
                    <input
                      type="checkbox"
                      checked={choices[k].includes(c._id)}
                      onChange={(e) =>
                        choose({
                          ...choices,
                          [k]: e.target.checked
                            ? [...choices[k], c._id]
                            : choices[k].filter((v: string) => v !== c._id),
                        })
                      }
                    />
                    {k}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
