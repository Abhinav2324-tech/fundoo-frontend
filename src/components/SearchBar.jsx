/*
 * Renders the query input and reports changes to the surrounding workspace.
 */
import { Search, X } from 'lucide-react';

// Expose this value to the modules that import it.
export function SearchBar({ value, onChange }) {
  return (
    <div className="search-bar" role="search">
      <Search size={20} aria-hidden="true" />
      <input type="search" placeholder="Search notes" aria-label="Search notes"
        value={value} maxLength={200} onChange={(event) => onChange(event.target.value)} />
      {value && <button type="button" className="icon-button" aria-label="Clear search"
        onClick={() => onChange('')}><X size={18} aria-hidden="true" /></button>}
    </div>
  );
}
