/*
 * Shows notes associated with a selected label and provides the associated
 * note actions.
 */
import { Tag } from 'lucide-react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { FormError } from '../components/AuthLayout.jsx';
import { NotesPage } from './NotesPage.jsx';

// Expose this value to the modules that import it.
export function LabelPage() {
  const { labelId } = useParams();
  const { labels } = useOutletContext();
  const label = labels.items?.find(({ id }) => String(id) === labelId);
  if (label) return <NotesPage key={label.id} label={label} />;
  if (labels.error) return <FormError error={labels.error} />;
  if (!labels.items) return <p className="loading-status" role="status">Loading labels…</p>;

  return (
    <div className="empty-panel">
      <span className="empty-icon"><Tag aria-hidden="true" /></span>
      <h1>Label not found</h1>
      <Link to="/">Back to notes</Link>
    </div>
  );
}
