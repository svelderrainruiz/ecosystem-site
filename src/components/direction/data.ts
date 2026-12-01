// The Direction page and the home page's direction block read src/data/direction.json through this module only.
// It checks the file at build time, so a malformed update fails `npm run build` instead of publishing a broken page.
import direction from '../../data/direction.json';
import members from '../../data/members.json';

export const statusLabel: Record<string, string> = { done: 'Done', 'in-progress': 'In progress', planned: 'Planned' };

const fail = (what: string): never => { throw new Error(`src/data/direction.json: ${what}`); };

// "updated" is Amsterdam local time with its UTC offset, for example 2026-12-01T17:00+01:00. It must name a real
// instant whose Amsterdam wall-clock time is the one written, so an impossible date or a wrong offset fails.
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const u = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})([+-]\d{2}:\d{2})$/.exec(direction.updated)
  ?? fail(`updated "${direction.updated}" is not YYYY-MM-DDTHH:MM+HH:MM`);
const instant = new Date(direction.updated);
if (Number.isNaN(instant.getTime())) fail(`updated "${direction.updated}" is not a valid time`);
const amsterdam = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
}).formatToParts(instant).map((p) => [p.type, p.value]));
if (`${amsterdam.year}-${amsterdam.month}-${amsterdam.day}T${amsterdam.hour}:${amsterdam.minute}` !== direction.updated.slice(0, 16)) {
  fail(`updated "${direction.updated}" is not Amsterdam time (its offset is wrong or the date does not exist)`);
}
export const updated = {
  datetime: direction.updated,
  shown: `${Number(u[3])} ${months[Number(u[2]) - 1]} ${u[1]}, ${u[4]}:${u[5]} Amsterdam time`,
};

for (const item of direction.milestone.items) {
  if (!Object.hasOwn(statusLabel, item.status)) fail(`milestone item ${item.label} has status "${item.status}" (use ${Object.keys(statusLabel).join(', ')})`);
}

// Exactly one line per member the site lists: a line for an unlisted (for example private) member, a missing line or
// a second line for the same member fails the build.
const listed = members.map((m) => m.id);
for (const m of direction.members) if (!listed.includes(m.id)) fail(`member "${m.id}" is not in src/data/members.json`);
for (const id of listed) {
  const n = direction.members.filter((m) => m.id === id).length;
  if (n !== 1) fail(`member "${id}" has ${n} status lines (exactly one is required)`);
}

const realDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d);
for (const e of direction.log) if (!realDate(e.date)) fail(`log date "${e.date}" is not a real YYYY-MM-DD date`);

if (!direction.next.length || direction.next.some((g) => !g.items.length)) fail('every "next" group needs at least one item');

export const data = direction;
export const memberName = (id: string) => members.find((m) => m.id === id)?.name ?? id;
// Newest first, whatever order the file lists them in.
export const log = [...direction.log].sort((a, b) => b.date.localeCompare(a.date));

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
// A root-absolute URL in the data file is a page of this site, so it gets the site base; anything else is used as is.
export const href = (url: string) => (url.startsWith('/') ? `${base}${url}` : url);

// Text in the data file may use three marks and nothing else: `code`, **bold** and [label](url).
export type Part = { kind: 'text' | 'code' | 'bold'; text: string } | { kind: 'link'; text: string; url: string };
export const parts = (text: string): Part[] => {
  const out: Part[] = [];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let at = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > at) out.push({ kind: 'text', text: text.slice(at, m.index) });
    if (m[1] !== undefined) out.push({ kind: 'code', text: m[1] });
    else if (m[2] !== undefined) out.push({ kind: 'bold', text: m[2] });
    else out.push({ kind: 'link', text: m[3], url: href(m[4]) });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ kind: 'text', text: text.slice(at) });
  return out;
};
