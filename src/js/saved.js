// What the app remembers: the user's car, finished jobs, and where each job stands.
// It is written to this browser at once, and to the user's own part of the page's database (private to their Claude account) when there is one.
// Every value has the time it was changed, and the newest wins, so two browsers can be used in turn. A removed value stays as null, so that it goes everywhere.
import { car, prefix } from './car.js';

const PRE = 'garage-', TIMES = 'saved-at';
const read = k => { try { return JSON.parse(localStorage.getItem(PRE + k)); } catch { return null; } };
const write = (k, v) => { try { v == null ? localStorage.removeItem(PRE + k) : localStorage.setItem(PRE + k, JSON.stringify(v)); } catch {} };
const keys = () => { try { return Object.keys(localStorage).filter(k => k.startsWith(PRE) && k !== PRE + TIMES).map(k => k.slice(PRE.length)); } catch { return []; } };
const times = () => read(TIMES) || {}, stamp = (k, t) => write(TIMES, { ...times(), [k]: t });
const toId = k => k.replaceAll('/', ':'), fromId = id => id.replaceAll(':', '/'); // a document's name can't have a slash

// the car itself: its parts, the finished jobs, and 'moved', which goes with them. With `saveCar` off these are kept here, not in the browser or the account
const passing = new Map(), only = k => !car.saveCar && /^(fit|done|log)-|^moved$/.test(k);
// All cars are kept side by side, each with its `prefix`. Below, `full` is a key with the prefix and `k` one without. A key of another car has no `k`: it is left alone
const strip = full => prefix ? full.startsWith(prefix) ? full.slice(prefix.length) : null : full.includes('~') ? null : full;
const ours = full => { const k = strip(full); return k != null && !only(k); };

let mine = null, state = 'browser'; const waiting = new Set(); let busy = false, told = () => {};
const tell = (s, changed = false) => { if (s === state && !changed) return; state = s; told(changed); };
// one write at a time. What doesn't get through is sent again with the next change or the next visit
async function send() {
  if (busy || !mine) return; busy = true;
  try { for (const k of waiting) { waiting.delete(k); try { await mine.doc(toId(k)).set({ v: read(k), t: times()[k] || 1 }); } catch (e) { waiting.add(k); throw e; } } tell('account'); }
  catch (e) { console.warn('Not saved to the account:', e?.code || e); tell('browser'); }
  busy = false;
}

export const store = {
  get: k => only(k) ? passing.get(k) ?? null : read(prefix + k),
  keys: () => [...keys().filter(ours).map(strip), ...passing.keys()],
  // `t`: only for values made from older ones, so that they never win over a real change
  set(k, v, t = Date.now()) { if (only(k)) { v == null ? passing.delete(k) : passing.set(k, v); return; } const full = prefix + k; if (v == null && read(full) == null) return; write(full, v); stamp(full, t); waiting.add(full); send(); },
};
// 'account': saved in the user's Claude account too. 'browser': only here
export const savedIn = () => state;

// `onChange(changed)`: the place it is saved in is another one now, or, with `changed`, newer values came in from another browser
export async function connect(onChange){told=onChange}
