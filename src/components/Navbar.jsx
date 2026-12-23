import { Link, NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiCode, FiLayers, FiHardDrive } from 'react-icons/fi';
export default function Navbar() {
  const { items, blocked } = useSelector((s) => s.paste);
  return (
    <>
      <header>
        <nav>
          <Link to="/" className="brand">
            <img alt="" src="./mark.svg" />
            SnippetDesk
          </Link>
          <div className="tabs">
            <NavLink to="/" end>
              <FiCode />
              Editor
            </NavLink>
            <NavLink to="/pastes">
              <FiLayers />
              Library <b>{items.length}</b>
            </NavLink>
          </div>
          <small>
            <FiHardDrive /> Local storage
          </small>
        </nav>
      </header>
      {blocked && (
        <p role="alert">
          Cannot read saved snippets. Check browser storage before saving.
        </p>
      )}
    </>
  );
}
