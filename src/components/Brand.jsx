import { NotebookPen } from 'lucide-react';

export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark"><NotebookPen size={21} strokeWidth={2.2} aria-hidden="true" /></span>
      <span>fundoo<span className="brand-suffix"> notes</span></span>
    </span>
  );
}
