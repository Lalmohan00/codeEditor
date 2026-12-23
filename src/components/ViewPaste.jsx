import { useSelector, useDispatch } from 'react-redux';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiEdit2, FiSave } from 'react-icons/fi';
import { commit } from '../redux/PasteSlice';
import { readShared, editURL, viewURL } from '../utils';
import Code from './Code';
export default function ViewPaste() {
  const { id, token } = useParams();
  const items = useSelector((s) => s.paste.items);
  const dispatch = useDispatch(),
    navigate = useNavigate();
  const item = token ? readShared(token) : items.find((x) => x._id === id);
  if (!item)
    return (
      <div className="empty">
        <h2>Snippet unavailable</h2>
        <p>
          {token
            ? 'This link is incomplete or invalid.'
            : 'Local snippets open only in the browser where they were saved. Use Share to send a snapshot.'}
        </p>
        <Link to="/pastes">Open library →</Link>
      </div>
    );
  function save() {
    const record = {
      ...item,
      title: item.title.trim() || 'Shared snippet',
      _id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    if (dispatch(commit('create', record)))
      navigate(viewURL(record._id), { replace: true });
  }
  return (
    <>
      <div className="heading">
        <div>
          <div className="eyebrow">
            {token ? 'Shared snapshot' : 'Saved snippet'}
          </div>
          <h1>{item.title || 'Untitled'}</h1>
        </div>
        {token ? (
          <button className="primary" onClick={save}>
            <FiSave />
            Save a copy
          </button>
        ) : (
          <Link className="primary" to={editURL(id)}>
            <FiEdit2 />
            Edit snippet
          </Link>
        )}
      </div>
      <Code item={item} />
      <div className="below">
        <Link to="/pastes">← Library</Link>
        <Link to="/">New snippet +</Link>
      </div>
    </>
  );
}
