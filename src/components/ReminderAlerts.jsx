/*
 * Displays incoming reminder alerts and allows the user to dismiss them.
 */
import { BellRing, Volume2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listNotes, REMINDERS_CHANGED } from '../services/noteService.js';

import './ReminderAlerts.css';

const pollInterval = 15_000;
const recentWindow = 60_000;
const deduplicationWindow = 86_400_000;

function useChime() {
  // Set up the state and effects that keep this view synchronized.
  const audio = useRef(null);

  // Subscribe while this view is active and remove the listener when it is no longer needed.
  useEffect(() => {
    function enableSound() {
      // Prepare audio playback during a user interaction so alerts can use it later.
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      try {
        audio.current ??= new AudioContext();
        if (audio.current.state !== 'running') audio.current.resume().catch(() => {});
      } catch {
        // The pop-up still works if audio is unavailable.
      }
    }

    window.addEventListener('click', enableSound, { capture: true });
    window.addEventListener('keydown', enableSound, { capture: true });
    return () => {
      window.removeEventListener('click', enableSound, true);
      window.removeEventListener('keydown', enableSound, true);
      audio.current?.close().catch(() => {});
      audio.current = null;
    };
  }, []);

  return useCallback(() => {
    const context = audio.current;
    if (!context || context.state === 'closed') return;
    // Scheduling also supports the explicit play button while a gesture resumes the context.
    if (context.state !== 'running' && !navigator.userActivation?.isActive) return;
    [660, 880, 990].forEach((frequency, index) => {
      const start = context.currentTime + index * .13;
      const tone = context.createOscillator();
      const gain = context.createGain();
      tone.type = 'sine';
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(.001, start);
      gain.gain.exponentialRampToValueAtTime(.16, start + .025);
      gain.gain.exponentialRampToValueAtTime(.001, start + .26);
      tone.connect(gain).connect(context.destination);
      tone.start(start);
      tone.stop(start + .27);
    });
  }, []);
}

function claimReminders(storageKey, now, candidates) {
  // Look up the item used by this operation.
  try {
    const seen = JSON.parse(localStorage.getItem(storageKey) || '{}');
    const recent = Object.fromEntries(Object.entries(seen)
      .filter(([, notifiedAt]) => notifiedAt > now - deduplicationWindow));
    const unannounced = candidates.filter(({ key }) => !Object.hasOwn(recent, key));
    if (unannounced.length) {
      for (const { key } of unannounced) recent[key] = now;
      localStorage.setItem(storageKey, JSON.stringify(recent));
    }
    return unannounced;
  } catch {
    return candidates;
  }
}

export function ReminderAlerts({ token, accountId }) {
  // Set up the state and effects that keep this view synchronized.
  const [alerts, setAlerts] = useState([]);
  const playChime = useChime();

  // Cancel this request when the view changes so its stale result cannot replace the current data.
  useEffect(() => {
    const openedAt = Date.now();
    const announced = new Set();
    const storageKey = 'fundoo.reminder-alerts.' + accountId;
    let timer;
    let request;

    async function check() {
      // Check for due reminders and update the notifications shown to the user.
      clearTimeout(timer);
      request?.abort();
      const controller = new AbortController();
      request = controller;
      let nextCheck = pollInterval;

      try {
        const reminders = await listNotes(token, { status: 'REMINDERS', signal: controller.signal });
        if (controller.signal.aborted) return;

        const now = Date.now();
        const due = [];
        const backgroundDelay = document.visibilityState === 'hidden' ? 2000 : 0;
        // Visit each note in the reminders.
        for (const note of reminders) {
          const at = Date.parse(note.reminderAt);
          const notifyAt = at + backgroundDelay;
          if (notifyAt > now) {
            nextCheck = Math.min(nextCheck, notifyAt - now);
          } else if (at >= openedAt - recentWindow) {
            const key = note.id + ':' + note.reminderAt;
            if (!announced.has(key)) due.push({ key, title: note.title || 'Untitled note' });
          }
        }
        if (due.length) {
          const fresh = claimReminders(storageKey, now, due);
          for (const { key } of due) announced.add(key);
          if (fresh.length) {
            setAlerts((existing) => [...existing, ...fresh]);
            playChime();
          }
        }
      } catch {
        // Retry on the next check if the API is temporarily unavailable.
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(check, nextCheck);
      }
    }

    function onVisible() {
      if (document.visibilityState === 'visible') check();
    }

    check();
    window.addEventListener(REMINDERS_CHANGED, check);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      request?.abort();
      clearTimeout(timer);
      window.removeEventListener(REMINDERS_CHANGED, check);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [accountId, token, playChime]);

  if (!alerts.length) return null;

  function dismiss(key) {
    setAlerts((existing) => existing.filter((alert) => alert.key !== key));
  }

  return (
    <aside className="reminder-alerts" aria-label="Due reminders">
      {alerts.map(({ key, title }) => (
        <section className="reminder-alert" key={key}>
          <span className="reminder-alert-icon"><BellRing size={21} aria-hidden="true" /></span>
          <div className="reminder-alert-body">
            <div role="status">
              <h2>Reminder</h2>
              <p>{title}</p>
            </div>
            <div className="reminder-alert-actions">
              <Link to="/reminders" onClick={() => dismiss(key)}>View reminders</Link>
              <button type="button" className="icon-button" onClick={playChime}
                aria-label="Play reminder chime" title="Play reminder chime"><Volume2 size={17} aria-hidden="true" /></button>
            </div>
          </div>
          <button type="button" className="icon-button" onClick={() => dismiss(key)}
            aria-label="Dismiss reminder" title="Dismiss reminder"><X size={20} aria-hidden="true" /></button>
        </section>
      ))}
    </aside>
  );
}
