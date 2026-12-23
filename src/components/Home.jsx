import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { FiSave, FiPlus, FiArrowUpRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { commit, languages, clean } from '../redux/PasteSlice';
import { viewURL } from '../utils';
import Code from './Code';
const blank = { title: '', content: '', language: 'javascript' };
const demo = {
  title: 'Group by category',
  language: 'javascript',
  content: `// Group records by a shared property
function groupBy(items, key) {
  const groups = new Map();

  for (const item of items) {
    const value = item[key];
    if (!groups.has(value)) groups.set(value, []);
    groups.get(value).push(item);
  }

  return groups;
}

const tasks = [{ status: "open" }, { status: "done" }];
console.log(groupBy(tasks, "status"));`,
};
function draft(key, original) {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) return clean(JSON.parse(raw));
  } catch {
    /* Editing still works with storage blocked. */
  }
  return original;
}
function Editor({ original, id }) {
  const key = 'snippet-draft:' + (id || 'new');
  const [item, set] = useState(() => draft(key, original));
  const [warning, warn] = useState(false);
  const navigate = useNavigate(),
    dispatch = useDispatch();
  const dirty = ['title', 'content', 'language'].some(
    (k) => item[k] !== original[k],
  );
  function change(update) {
    const next = { ...item, ...update };
    set(next);
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
  }
  function reset() {
    if (dirty && !confirm('Discard your unsaved changes?')) return;
    try {
      sessionStorage.removeItem(key);
    } catch {
      /* optional */
    }
    set(original);
    warn(false);
  }
  function save() {
    if (!item.title.trim()) return toast.error('Enter a title.');
    if (!item.content.trim()) return toast.error('Enter some code.');
    const now = new Date().toISOString();
    const record = {
      ...original,
      ...item,
      title: item.title.trim(),
      _id: id || crypto.randomUUID(),
      createdAt: original.createdAt || now,
      updatedAt: now,
    };
    if (dispatch(commit(id ? 'edit' : 'create', record))) {
      try {
        sessionStorage.removeItem(key);
      } catch {
        /* optional */
      }
      navigate(viewURL(record._id));
    }
  }
  useEffect(() => {
    function shortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        save();
      }
    }
    window.addEventListener('keydown', shortcut, true);
    return () => window.removeEventListener('keydown', shortcut, true);
  });
  return (
    <>
      <div className="heading">
        <div>
          <div className="eyebrow">Workspace</div>
          <h1>{id ? 'Edit snippet' : 'New snippet'}</h1>
        </div>
        <button className="primary" onClick={save}>
          <FiSave />
          {id ? 'Save changes' : 'Save snippet'}
        </button>
      </div>
      <div className="formrow">
        <label>
          Title
          <input
            placeholder="Give your snippet a name"
            value={item.title}
            maxLength={140}
            onChange={(e) => change({ title: e.target.value })}
          />
        </label>
        <label>
          Language
          <select
            value={item.language}
            onChange={(e) => change({ language: e.target.value })}
          >
            {Object.entries(languages).map(([v, [name]]) => (
              <option key={v} value={v}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Code item={item} onChange={(content) => change({ content })} />
      <div className="below">
        <small>
          {warning
            ? 'Draft storage unavailable'
            : dirty
              ? 'Draft kept in this tab'
              : 'Ctrl / ⌘ + S to save'}
        </small>
        {!id && !item.content && !item.title ? (
          <button onClick={() => change(demo)}>
            <FiPlus />
            Load example
          </button>
        ) : (
          <button onClick={reset} disabled={!dirty}>
            {id ? 'Revert changes' : 'Clear draft'}
          </button>
        )}
      </div>
    </>
  );
}
export default function Home() {
  const [params] = useSearchParams();
  const id = params.get('pasteId');
  const items = useSelector((s) => s.paste.items);
  const original = id ? items.find((x) => x._id === id) : blank;
  if (!original)
    return <Link to="/pastes">Snippet unavailable. Return to library.</Link>;
  return (
    <>
      <Editor key={id || 'new'} id={id} original={original} />
      {items.length > 0 && (
        <section className="recent">
          <h2>Recently saved</h2>
          {items.slice(0, 3).map((p) => (
            <Link key={p._id} to={viewURL(p._id)}>
              {p.title || 'Untitled'} <FiArrowUpRight />
            </Link>
          ))}
        </section>
      )}
    </>
  );
}
