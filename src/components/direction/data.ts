// The Direction page and the home page's direction block read src/data/direction.json through this module only.
// It checks the file at build time, so a malformed update fails `npm run build` instead of publishing a broken page.
import direction from '../../data/direction.json';
import members from '../../data/members.json';

export const statusLabel: Record<string, string> = { done: 'Done', 'in-progress': 'In progress', planned: 'Planned' };

const fail = (what: string): never => { throw new Error(`src/data/direction.json: ${what}`); };

// "updated" is Amsterdam local time with its UTC offset, for example 2026-12-01T17:00+01:00.
const updatedRe = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})([+-]\d{2}:\d{2})$/;
const u = updatedRe.exec(direction.updated) ?? fail(`updated "${direction.updated}" is not YYYY-MM-DDTHH:MM+HH:MM`);
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const updated = {
  datetime: direction.updated,
  shown: `${Number(u[3])} ${months[Number(u[2]) - 1]} ${u[1]}, ${u[4]}:${u[5]} Amsterdam time`,
};

for (const item of direction.milestone.items) {
  if (!(item.status in statusLabel)) fail(`milestone item ${item.label} has status "${item.status}" (use ${Object.keys(statusLabel).join(', ')})`);
}

// One line per member the site lists, no more: a line for an unlisted (for example private) member fails the build.
const listed = members.map((m) => m.id);
for (const m of direction.members) if (!listed.includes(m.id)) fail(`member "${m.id}" is not in src/data/members.json`);
for (const id of listed) if (!direction.members.some((m) => m.id === id)) fail(`member "${id}" has no status line`);

for (const e of direction.log) if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) fail(`log date "${e.date}" is not YYYY-MM-DD`);

export const data = direction;
export const memberName = (id: string) => members.find((m) => m.id === id)?.name ?? id;
// Newest first, whatever order the file lists them in.
export const log = [...direction.log].sort((a, b) => b.date.localeCompare(a.date));
export const feedbackUrl = 'https://github.com/svelderrainruiz/ecosystem-site/issues/new?template=direction-feedback.yml';

// Text in the data file may mark code with backticks; nothing else is interpreted.
export const parts = (text: string) => text.split('`').map((t, i) => ({ code: i % 2 === 1, text: t }));
