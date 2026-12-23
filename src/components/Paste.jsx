import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCopy,
  FiLink,
  FiCode,
  FiSearch,
} from 'react-icons/fi';
import { languages, commit } from '../redux/PasteSlice';
import { copy, share, editURL, viewURL } from '../utils';
export default function Paste() {
  const items = useSelector((s) => s.paste.items);
  const dispatch = useDispatch();
  const [query, search] = useState(''),
    [lang, filter] = useState('');
  const results = items.filter(
    (p) =>
      (!lang || lang === p.language) &&
      (p.title + ' ' + p.content)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function remove(p) {
    if (
      confirm('Delete “' + p.title + '” and its draft from this browser?') &&
      dispatch(commit('delete', p))
    ) {
      try {
        sessionStorage.removeItem('snippet-draft:' + p._id);
      } catch {
        /* optional */
      }
    }
  }
  return (
    <>
      <div className="heading">
        <div>
          <div className="eyebrow">My snippets</div>
          <h1>Library</h1>
        </div>
        <Link className="primary" to="/">
          <FiPlus />
          New snippet
        </Link>
      </div>
      <div className="formrow">
        <label className="search">
          <FiSearch />
          <input
            aria-label="Search"
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="Search titles and code"
          />
        </label>
        <select
          aria-label="Filter by language"
          value={lang}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All languages</option>
          {Object.entries(languages).map(([v, [name]]) => (
            <option value={v} key={v}>
              {name}
            </option>
          ))}
        </select>
      </div>
      {!results.length && (
        <div className="empty">
          <FiCode />
          <h2>{items.length ? 'No matches' : 'Your library is empty'}</h2>
          {items.length ? (
            <button
              onClick={() => {
                search('');
                filter('');
              }}
            >
              Clear filters
            </button>
          ) : (
            <Link to="/">Create your first snippet →</Link>
          )}
        </div>
      )}
      <div className="grid">
        {results.map((p) => (
          <article key={p._id}>
            <Link to={viewURL(p._id)}>
              <small>{languages[p.language][0]}</small>
              <h2>{p.title || 'Untitled'}</h2>
              <pre>{p.content}</pre>
            </Link>
            <div className="actions">
              <small>
                {p.updatedAt || p.createdAt
                  ? new Date(p.updatedAt || p.createdAt).toLocaleDateString()
                  : 'Saved'}
              </small>
              <Link title="Edit" aria-label="Edit" to={editURL(p._id)}>
                <FiEdit2 />
              </Link>
              <button
                title="Copy code"
                aria-label="Copy code"
                onClick={() => copy(p.content)}
              >
                <FiCopy />
              </button>
              <button
                title="Share snapshot"
                aria-label="Share snapshot"
                onClick={() => share(p)}
              >
                <FiLink />
              </button>
              <button
                className="danger"
                title="Delete"
                aria-label="Delete"
                onClick={() => remove(p)}
              >
                <FiTrash2 />
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
