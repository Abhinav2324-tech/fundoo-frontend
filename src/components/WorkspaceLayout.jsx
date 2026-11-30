/*
 * Provides the shared workspace structure, navigation, and children used by
 * the note screens.
 */
import { Archive, Bell, FileSpreadsheet, LogOut, Plus, StickyNote, Tag, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useLabels } from '../hooks/useLabels.js';
import { ManageLabelsDialog } from './LabelDialogs.jsx';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { Brand } from './Brand.jsx';
import { ReminderAlerts } from './ReminderAlerts.jsx';

// Expose this value to the modules that import it.
export function WorkspaceLayout() {
  const { user, token, signOut } = useAuth();
  const labels = useLabels(token);
  const [managingLabels, setManagingLabels] = useState(false);
  const initial = user.displayName.trim().charAt(0).toUpperCase();

  return (
    <div className="workspace">
      <aside className="workspace-sidebar">
        <Brand />
        <nav aria-label="Workspace">
          <NavLink to="/" end aria-label="Notes" title="Notes"><StickyNote size={20} aria-hidden="true" /> <span>Notes</span></NavLink>
          <NavLink to="/reminders" aria-label="Reminders" title="Reminders"><Bell size={20} aria-hidden="true" /> <span>Reminders</span></NavLink>
          <NavLink to="/archive" aria-label="Archive" title="Archive"><Archive size={20} aria-hidden="true" /> <span>Archive</span></NavLink>
          <NavLink to="/trash" aria-label="Trash" title="Trash"><Trash2 size={20} aria-hidden="true" /> <span>Trash</span></NavLink>
          <NavLink to="/imports" aria-label="Import notes" title="Import notes">
            <FileSpreadsheet size={20} aria-hidden="true" /> <span>Import notes</span>
          </NavLink>
        </nav>
        <div className="sidebar-labels">
          <div className="sidebar-label-heading">
            <h2>Labels</h2>
            <button className="icon-button" type="button" title="Manage labels" aria-label="Manage labels"
              onClick={() => setManagingLabels(true)}><Plus size={19} aria-hidden="true" /></button>
          </div>
          <nav aria-label="Labels">
            {labels.items?.map(({ id, name }) => (
              <NavLink key={id} to={'/labels/' + id} aria-label={name} title={name}>
                <Tag size={17} aria-hidden="true" /> <span>{name}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="account-box">
          <span className="avatar" aria-hidden="true">{initial}</span>
          <div className="account-name">{user.displayName}</div>
          <button className="icon-button" type="button" title="Sign out" aria-label="Sign out"
            onClick={() => signOut().catch(() => {})}>
            <LogOut size={19} aria-hidden="true" />
          </button>
        </div>
      </aside>
      <main className="workspace-main" id="main-content"><Outlet context={{ labels }} /></main>
      <ReminderAlerts key={user.id} token={token} accountId={user.id} />
      {managingLabels && <ManageLabelsDialog token={token} labels={labels} onDismiss={() => setManagingLabels(false)} />}
    </div>
  );
}
