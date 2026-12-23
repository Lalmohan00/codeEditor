'use client';
import { useState, useEffect, useRef } from 'react';
import { signIn, signOut, getProviders } from 'next-auth/react';
import {
  Braces,
  Blocks,
  Code2,
  Folder,
  Globe,
  Star,
  Shield,
  Search,
  Moon,
  Sun,
  Plus,
  ArrowUpRight,
  Layers,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
  Menu,
  Heart,
  Monitor,
} from 'lucide-react';
import { catalog } from '@/lib/catalog';
import { api, track, Doc, starters, draft } from '@/lib/client';
import Admin from '@/components/Admin';
import Studio from '@/components/Studio';
const initial = { user: null, mine: [], published: [], config: {} };
function Art({ type, index }: any) {
  return (
    <div className={'art a' + (index % 6)} aria-hidden="true">
      <div className={'mock ' + type}>
        {type === 'chart' ? (
          <>
            <b>Overview</b>
            <div className="bars">
              {[20, 34, 26, 47, 39, 55, 46, 61].map((n) => (
                <i key={n} style={{ height: n }} />
              ))}
            </div>
          </>
        ) : type === 'table' ? (
          <>
            <div className="mockhead">
              <em />
              <em />
              <em />
            </div>
            {[1, 2, 3].map((n) => (
              <div key={n} className="mockrow">
                <i />
                <em />
                <em />
                <b />
              </div>
            ))}
          </>
        ) : type === 'form' ? (
          <>
            <b>Welcome back</b>
            <em />
            <em />
            <i />
          </>
        ) : type === 'nav' ? (
          <>
            <div className="mockhead">
              <i />
              <em />
              <em />
            </div>
            <div className="navmock">
              <div>
                <em />
                <em />
                <em />
              </div>
              <b />
            </div>
          </>
        ) : type === 'search' ? (
          <>
            <div className="row">
              <Search size={14} />
              <em />
            </div>
            <em />
            <em />
            <em />
          </>
        ) : type === 'page' ? (
          <>
            <b>Build together.</b>
            <em />
            <i />
          </>
        ) : type === 'board' ? (
          <div className="bars">
            {[1, 2, 3].map((n) => (
              <div key={n}>
                <em />
                <em />
                <i />
              </div>
            ))}
          </div>
        ) : (
          <>
            <Code2 size={26} />
            <em />
            <em />
            <i />
          </>
        )}
      </div>
    </div>
  );
}
export default function Page() {
  const [data, set] = useState<any>(initial),
    [section, go] = useState('Library'),
    [session, openSession] = useState<any>(null),
    [dark, theme] = useState(false),
    [mobile, menu] = useState(false);
  const [q, search] = useState(''),
    [cat, filter] = useState('All'),
    [page, turn] = useState(1),
    [favorites, fav] = useState<string[]>([]),
    [offline, local] = useState(false);
  const [auth, modal] = useState(''),
    [github, gh] = useState(false),
    [error, fail] = useState(''),
    [busy, wait] = useState(false),
    [message, note] = useState('');
  const timer = useRef<any>(null);
  const { user, config, mine, published } = data;
  function notify(text: string) {
    note(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => note(''), 4200);
  }
  function route(name: string) {
    go(name);
    openSession(null);
    search('');
    filter('All');
    turn(1);
    menu(false);
    window.scrollTo(0, 0);
  }
  async function load() {
    try {
      const next = await api('load');
      set(next);
      local(false);
      if (next.user) fav(next.user.favorites);
      return next;
    } catch (e: any) {
      local(true);
      if (e.message.includes('disabled')) notify(e.message);
      return null;
    }
  }
  function open(row: any, owned = false) {
    openSession({ row, owned, key: crypto.randomUUID() });
    menu(false);
    window.scrollTo(0, 0);
    if (row.body) track('open', row._id);
  }
  function playground() {
    open({ title: '', code: starters.React, mode: 'React' });
  }
  useEffect(() => {
    try {
      theme(localStorage.getItem('forge-theme') === 'dark');
      fav(JSON.parse(localStorage.getItem('forge-stars') || '[]'));
    } catch {}
    load();
    track('visit');
    getProviders()
      .then((r) => gh(!!r?.github))
      .catch(() => {});
    function handle() {
      if (location.hash.startsWith('#share/'))
        api('shared', { token: location.hash.slice(7) })
          .then((x) => open(x))
          .catch((e) => notify(e.message));
    }
    handle();
    window.addEventListener('hashchange', handle);
    return () => window.removeEventListener('hashchange', handle);
  }, []);
  async function toggle(id: string) {
    const on = !favorites.includes(id),
      next = on ? [...favorites, id] : favorites.filter((x) => x !== id);
    try {
      if (user) await api('favorite', { id, on });
      else localStorage.setItem('forge-stars', JSON.stringify(next));
      fav(next);
    } catch (e: any) {
      notify(e.message);
    }
  }
  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    wait(true);
    fail('');
    try {
      const f = Object.fromEntries(new FormData(e.currentTarget));
      if (auth === 'Register') await api('register', f);
      const r = await signIn('credentials', { ...f, redirect: false });
      if (!r?.ok)
        throw Error(
          'Sign-in failed. Check credentials, account access and MongoDB.',
        );
      const next = await load();
      if (!next?.user)
        throw Error('Session unavailable. Check your environment.');
      modal('');
      notify('Signed in');
    } catch (e: any) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  const tabs = [
    ['Library', Blocks],
    ['Playground', Code2],
    ['My vault', Folder],
    ['Favorites', Heart],
    ['Community', Globe],
    ...(user?.role === 'admin' ? [['Admin', Shield]] : []),
  ] as const;
  const built = catalog
    .filter((c) => !config.hidden?.includes(c._id))
    .sort(
      (a, b) =>
        Number(!!config.featured?.includes(b._id)) -
        Number(!!config.featured?.includes(a._id)),
    );
  const list: any[] =
    section === 'Library'
      ? built
      : section === 'Community'
        ? published
        : section === 'My vault'
          ? mine
          : [...built, ...published].filter((x) => favorites.includes(x._id));
  const field = section === 'My vault' ? 'folder' : 'category';
  const categories = Array.from(
    new Set(list.map((x) => x[field]).filter(Boolean)),
  ) as string[];
  const matches = list.filter(
    (x) =>
      (cat === 'All' || x[field] === cat) &&
      [
        x.title,
        x.description,
        x.tags,
        x.category,
        x.mode,
        section === 'My vault' ? x.code : '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(matches.length / 9)),
    current = Math.min(page, pages);
  function showLogin() {
    fail('');
    modal('Sign in');
  }
  async function importOld() {
    try {
      const old = JSON.parse(localStorage.getItem('pastes') || '[]');
      if (!old.length)
        return notify(
          'No SnippetDesk records on this origin. Import a JSON file instead.',
        );
      await transfer(old);
    } catch (e: any) {
      notify(e.message);
    }
  }
  async function transfer(rows: any[]) {
    if (
      !Array.isArray(rows) ||
      !rows.length ||
      rows.length > 100 ||
      rows.some(
        (x) =>
          !x ||
          typeof (x.code ?? x.content) !== 'string' ||
          !(x.code ?? x.content).trim(),
      )
    )
      return notify('Choose 1–100 valid snippets.');
    if (!confirm('Import ' + rows.length + ' snippets as new private copies?'))
      return;
    try {
      for (const r of rows) {
        const mode =
          Object.keys(starters).find(
            (m) =>
              m.toLowerCase() ===
              String(r.mode || r.language || 'javascript').toLowerCase(),
          ) || 'Text';
        await api('save', {
          title: r.title || 'Untitled',
          code: r.code ?? r.content,
          mode,
          folder: r.folder || 'Imported',
          tags: r.tags,
          category: r.category,
        });
      }
      notify('Imported');
    } finally {
      await load();
    }
  }
  return (
    <div className={'shell ' + (dark ? 'dark' : '')}>
      <aside className={mobile ? 'visible' : ''}>
        <button className="logo" onClick={() => route('Library')}>
          <span>
            <Braces />
          </span>
          DevForge
        </button>
        <small className="caps">Workspace</small>
        {tabs.map(([label, Icon]: any) => (
          <button
            key={label}
            className={
              (session ? 'Playground' : section) === label ? 'selected' : ''
            }
            onClick={() =>
              label === 'Playground' ? playground() : route(label)
            }
          >
            <Icon />
            {label}
            {label === 'Library' && <small>{built.length}</small>}
          </button>
        ))}
        <div className="grow" />
        <div className="asidefoot">
          <button
            onClick={() => {
              theme(!dark);
              localStorage.setItem('forge-theme', dark ? 'light' : 'dark');
            }}
          >
            {dark ? <Sun /> : <Moon />}
            {dark ? 'Light' : 'Dark'} mode
          </button>
          {user ? (
            <button onClick={() => signOut({ callbackUrl: location.origin })}>
              <LogOut />
              Sign out
            </button>
          ) : (
            <button onClick={showLogin}>
              <Folder />
              Sign in
            </button>
          )}
        </div>
      </aside>
      {mobile && (
        <button
          className="shade"
          aria-label="Close menu"
          onClick={() => menu(false)}
        />
      )}
      <main>
        <header>
          <button className="hamb" aria-label="Menu" onClick={() => menu(true)}>
            <Menu />
          </button>
          <div className="row">
            <Layers />
            <span>Workspace</span> / <b>{session ? 'Playground' : section}</b>
          </div>
          <div className="grow" />
          {offline ? (
            <button onClick={() => load()}>Local mode · Retry</button>
          ) : user ? (
            <span>{user.name}</span>
          ) : (
            <button onClick={showLogin}>Sign in</button>
          )}
          <button className="primary" onClick={playground}>
            <Plus />
            New snippet
          </button>
        </header>
        <div className="wrap">
          {session ? (
            <Studio
              key={session.key}
              {...session}
              user={user}
              notify={notify}
              login={showLogin}
              categories={Array.from(
                new Set([
                  ...catalog.map((c) => c.category),
                  ...(config.categories || []),
                ]),
              )}
              back={() => {
                history.replaceState(null, '', location.pathname);
                openSession(null);
              }}
              refresh={async (id: string) => {
                const next = await load();
                route('My vault');
                const item = next?.mine.find((m: any) => m._id === id);
                if (item) open(item, true);
              }}
            />
          ) : section === 'Admin' && user?.role === 'admin' ? (
            <Admin config={config} reload={load} notify={notify} open={open} />
          ) : (
            <>
              <div className="heading">
                <div>
                  <h1>
                    {section === 'Library' ? 'Component library' : section}
                  </h1>
                  <p>
                    {section === 'Library'
                      ? 'Preview working React components, customize them and copy the source.'
                      : section === 'Community'
                        ? 'Reviewed public snippets. Inspect code before running it.'
                        : section === 'Favorites'
                          ? 'Your bookmarked components and public snippets.'
                          : 'Private code, folders and version history.'}
                  </p>
                </div>
              </div>
              {section === 'My vault' && !user ? (
                <div className="box empty">
                  <h2>Save your work across devices</h2>
                  <p>
                    {offline
                      ? 'Connect MongoDB in .env and retry.'
                      : 'Sign in to create your personal vault.'}
                  </p>
                  <button className="primary" onClick={showLogin}>
                    Sign in
                  </button>
                </div>
              ) : (
                <>
                  {section === 'My vault' && (
                    <div className="row imports">
                      <button onClick={importOld}>Import SnippetDesk</button>
                      <label className="btn">
                        Import JSON
                        <input
                          type="file"
                          hidden
                          accept=".json"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (f)
                              try {
                                await transfer(JSON.parse(await f.text()));
                              } catch (err: any) {
                                notify(err.message);
                              }
                          }}
                        />
                      </label>
                      <button
                        onClick={() => {
                          const a = document.createElement('a');
                          a.href = URL.createObjectURL(
                            new Blob([JSON.stringify(mine, null, 2)], {
                              type: 'application/json',
                            }),
                          );
                          a.download = 'devforge.json';
                          a.click();
                          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
                        }}
                      >
                        Export JSON
                      </button>
                    </div>
                  )}
                  <div className="search">
                    <Search />
                    <input
                      type="search"
                      placeholder="Search by name, category or tag…"
                      value={q}
                      onChange={(e) => {
                        search(e.target.value);
                        turn(1);
                      }}
                    />
                    <small>{matches.length} results</small>
                  </div>
                  <div className="chips">
                    {['All', ...categories].map((t) => (
                      <button
                        className={cat === t ? 'active' : ''}
                        onClick={() => {
                          filter(t);
                          turn(1);
                        }}
                        key={t}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="grid">
                    {matches.slice((current - 1) * 9, current * 9).map((c) => (
                      <article key={c._id}>
                        <button
                          className="card"
                          onClick={() => open(c, section === 'My vault')}
                        >
                          {c.body ? (
                            <Art type={c.icon} index={catalog.indexOf(c)} />
                          ) : (
                            <pre>{c.code.slice(0, 280)}</pre>
                          )}
                          <div className="copy">
                            <small>
                              {c[field]} · {c.mode}{' '}
                              {c.status && ' · ' + c.status}{' '}
                              {(c.featured ||
                                config.featured?.includes(c._id)) &&
                                ' · Featured'}
                            </small>
                            <h3>{c.title}</h3>
                            <p>{c.description || c.tags || c.author}</p>
                            <strong>
                              {section === 'My vault'
                                ? 'Edit snippet'
                                : c.body
                                  ? 'Open playground'
                                  : 'Inspect source'}{' '}
                              <ArrowUpRight />
                            </strong>
                          </div>
                        </button>
                        {section !== 'My vault' && (
                          <button
                            className="favorite"
                            title="Favorite"
                            aria-label={'Favorite ' + c.title}
                            aria-pressed={favorites.includes(c._id)}
                            onClick={() => toggle(c._id)}
                          >
                            <Heart
                              fill={
                                favorites.includes(c._id)
                                  ? 'currentColor'
                                  : 'none'
                              }
                            />
                          </button>
                        )}
                      </article>
                    ))}
                  </div>
                  {!matches.length && (
                    <div className="empty box">No items here yet.</div>
                  )}
                  {pages > 1 && (
                    <div className="pager row">
                      <button
                        aria-label="Previous"
                        disabled={current === 1}
                        onClick={() => turn(current - 1)}
                      >
                        <ChevronLeft />
                      </button>
                      {Array.from({ length: pages }, (_, i) => i + 1)
                        .filter((n) => Math.abs(current - n) < 3)
                        .map((n) => (
                          <button
                            key={n}
                            className={current === n ? 'active' : ''}
                            onClick={() => {
                              turn(n);
                              window.scrollTo(0, 0);
                            }}
                          >
                            {n}
                          </button>
                        ))}
                      <button
                        aria-label="Next"
                        disabled={current === pages}
                        onClick={() => {
                          turn(current + 1);
                          window.scrollTo(0, 0);
                        }}
                      >
                        <ChevronRight />
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </main>
      {auth && (
        <div className="overlay">
          <form className="box login" onSubmit={login}>
            <div className="row spread">
              <h2>{auth}</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => modal('')}
              >
                <X />
              </button>
            </div>
            {auth === 'Register' && (
              <input name="name" placeholder="Name" required />
            )}
            <input type="email" name="email" placeholder="Email" required />
            <input
              type="password"
              name="password"
              placeholder="Password · 10+ characters"
              minLength={10}
              required
            />
            {error && <p role="alert">{error}</p>}
            <button disabled={busy} className="primary">
              {busy ? 'Please wait…' : auth}
            </button>
            {github && (
              <button type="button" onClick={() => signIn('github')}>
                Continue with GitHub
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                fail('');
                modal(auth === 'Register' ? 'Sign in' : 'Register');
              }}
            >
              {auth === 'Register' ? 'Use existing account' : 'Create account'}
            </button>
          </form>
        </div>
      )}
      {message && (
        <div role="status" className="toast">
          {message}
        </div>
      )}
    </div>
  );
}
