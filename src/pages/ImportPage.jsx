/*
 * Handles spreadsheet selection, note import submission, and display of
 * import progress or results.
 */
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FormError } from '../components/AuthLayout.jsx';
import { useAction } from '../hooks/useAction.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { downloadTemplate, listImports, uploadWorkbook } from '../services/importService.js';

const statusText = { PENDING: 'Processing', COMPLETED: 'Completed', FAILED: 'Failed' };
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

function ImportResult({ entry }) {
  return (
    <li className="import-result">
      <div className="import-result-title">
        <FileSpreadsheet size={22} aria-hidden="true" />
        <div>
          <strong>{entry.filename}</strong>
          <p><time dateTime={entry.createdAt}>{dateFormat.format(new Date(entry.createdAt))}</time>
            {entry.status === 'COMPLETED' && ' · ' + entry.importedCount + (entry.importedCount === 1 ? ' note added' : ' notes added')}
          </p>
        </div>
        <span className={'import-badge import-badge--' + entry.status.toLowerCase()}>{statusText[entry.status]}</span>
      </div>
      {entry.errors.length > 0 && (
        <details className="import-errors">
          <summary>{entry.errors.length === 1 ? 'View 1 issue' : 'View ' + entry.errors.length + ' issues'}</summary>
          <ul>{entry.errors.map(({ row, message }, index) => (
            <li key={index}>{row > 0 && <strong>Row {row} · </strong>}{message}</li>
          ))}</ul>
        </details>
      )}
    </li>
  );
}

export function ImportPage() {
  // Set up the state and effects that keep this view synchronized.
  const { token } = useAuth();
  const upload = useAction();
  const template = useAction();
  const [history, setHistory] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [version, setVersion] = useState(0);

  // Cancel this request when the view changes so its stale result cannot replace the current data.
  useEffect(() => {
    const controller = new AbortController();
    let timer;
    async function refresh() {
      // Request the latest import status before updating the result view.
      try {
        const jobs = await listImports(token, controller.signal);
        if (controller.signal.aborted) return;
        setHistory(jobs);
        setLoadError('');
        if (jobs.some(({ status }) => status === 'PENDING')) timer = setTimeout(refresh, 1500);
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error.message);
      }
    }
    refresh();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [token, version]);

  function submit(event) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get('workbook');
    upload.run(async () => {
      if (!file?.name?.toLowerCase().endsWith('.xlsx')) throw new Error('Choose an Excel .xlsx file.');
      if (file.size > 2 * 1024 * 1024) throw new Error('Choose a workbook that is 2 MB or smaller.');
      const entry = await uploadWorkbook(token, file);
      setHistory((current) => [entry, ...(current || []).filter(({ id }) => id !== entry.id)]);
      form.reset();
      setVersion((value) => value + 1);
    });
  }

  return (
    <section className="notes-page import-page">
      <div className="notes-banner">
        <div><h1>Import notes</h1></div>
      </div>
      <div className="import-panel">
        <span className="empty-icon"><FileSpreadsheet size={26} aria-hidden="true" /></span>
        <div className="form-stack">
          <div className="import-copy">
            <h2>Upload an Excel workbook</h2>
            <p>Use the template to import up to 500 notes from a .xlsx file. Color is optional.</p>
          </div>
          <button type="button" className="button button-secondary import-template" disabled={template.busy}
            onClick={() => template.run(() => downloadTemplate(token))}>
            <Download size={18} aria-hidden="true" /> Download template
          </button>
          <FormError error={template.error} />
          <form className="form-stack" onSubmit={submit}>
            <label className="field"><span>Excel workbook</span>
              <input type="file" name="workbook" accept=".xlsx" required />
            </label>
            <FormError error={upload.error} />
            <button className="button button-primary import-submit" disabled={upload.busy}>
              <Upload size={18} aria-hidden="true" /> {upload.busy ? 'Uploading…' : 'Import workbook'}
            </button>
          </form>
        </div>
      </div>
      <section className="import-history" aria-labelledby="import-history-title">
        <h2 id="import-history-title">Recent imports</h2>
        <FormError error={loadError} />
        {loadError && <button type="button" className="button button-secondary" onClick={() => setVersion((n) => n + 1)}>Try again</button>}
        {!history && !loadError && <p className="loading-status" role="status">Loading imports…</p>}
        {history?.length === 0 && <p className="dialog-copy">Imported workbooks will appear here.</p>}
        {history?.length > 0 && <ul className="import-list">{history.map((entry) => <ImportResult key={entry.id} entry={entry} />)}</ul>}
      </section>
    </section>
  );
}
