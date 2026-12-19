import { writeFile } from 'node:fs/promises';

const username = 'amriteshx1';
const through = new Date().toISOString().slice(0, 10);
const from = `${through.slice(0, 4)}-01-01`;
const url = new URL(`https://github.com/users/${username}/contributions`);
url.search = new URLSearchParams({ from, to: through }).toString();

const response = await fetch(url, {
  headers: { 'Accept-Language': 'en' },
  signal: AbortSignal.timeout(15_000),
});
if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}.`);

const html = await response.text();
const countsById = new Map();
for (const [, id, count] of html.matchAll(
  /<tool-tip\b[^>]*\sfor="(contribution-day-component-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi,
)) {
  countsById.set(id, count === 'No' ? 0 : Number(count.replaceAll(',', '')));
}

const countsByDate = new Map();
for (const [cell] of html.matchAll(/<td\b[^>]*\sdata-date="\d{4}-\d{2}-\d{2}"[^>]*>/g)) {
  const date = cell.match(/\sdata-date="([^"]+)"/)?.[1];
  const id = cell.match(/\sid="([^"]+)"/)?.[1];
  if (countsById.has(id)) countsByDate.set(date, countsById.get(id));
}

let contributions = 0;
const day = new Date(from);
while (day.toISOString().slice(0, 10) <= through) {
  const date = day.toISOString().slice(0, 10);
  const count = countsByDate.get(date);
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error(`The public GitHub calendar did not return a count for ${date}.`);
  }
  contributions += count;
  day.setUTCDate(day.getUTCDate() + 1);
}

const destination = new URL('../src/data/github-activity.json', import.meta.url);
await writeFile(destination, `${JSON.stringify({ username, through, contributions }, null, 2)}\n`);
console.log(`@${username}: ${contributions} contributions this year through ${through} UTC.`);
