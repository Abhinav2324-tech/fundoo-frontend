/*
 * Renders the shared Fundoo brand mark used across account and workspace
 * screens.
 */
import { NotebookPen } from 'lucide-react';

// Expose this value to the modules that import it.
export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark"><NotebookPen size={21} strokeWidth={2.2} aria-hidden="true" /></span>
      <span>fundoo<span className="brand-suffix"> notes</span></span>
    </span>
  );
}
