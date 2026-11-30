/*
 * Provides the shared workspace structure, navigation, and children used by
 * the note screens.
 */
import { Archive, LogOut, StickyNote, Trash2 } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { Brand } from './Brand.jsx';

// Expose this value to the modules that import it.
export function WorkspaceLayout() {
  const { user, signOut } = useAuth();
  const initial = user.displayName.trim().charAt(0).toUpperCase();

  return (
    <div className="workspace">
      <aside className="workspace-sidebar">
        <Brand />
        <nav aria-label="Workspace">
          <NavLink to="/" end aria-label="Notes" title="Notes"><StickyNote size={20} aria-hidden="true" /> <span>Notes</span></NavLink>
          <NavLink to="/archive" aria-label="Archive" title="Archive"><Archive size={20} aria-hidden="true" /> <span>Archive</span></NavLink>
          <NavLink to="/trash" aria-label="Trash" title="Trash"><Trash2 size={20} aria-hidden="true" /> <span>Trash</span></NavLink>
        </nav>
        <div className="account-box">
          <span className="avatar" aria-hidden="true">{initial}</span>
          <div className="account-name">{user.displayName}</div>
          <button className="icon-button" type="button" title="Sign out" aria-label="Sign out"
            onClick={() => signOut().catch(() => {})}>
            <LogOut size={19} aria-hidden="true" />
          </button>
        </div>
      </aside>
      <main className="workspace-main" id="main-content"><Outlet /></main>
    </div>
  );
}
