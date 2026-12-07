import { readFileSync } from "node:fs";

const dateFormat = new Intl.DateTimeFormat("en-US", {month: "short", day: "numeric", year: "numeric", timeZone: "UTC"});

export default function () {
  const weeks = JSON.parse(readFileSync("data/weekly-topic-share.json", "utf8"));
  if (!weeks.length) return null;
  const shares = weeks.map(({matched, total}) => total ? 100 * matched / total : null);
  const ceiling = Math.max(10, Math.ceil(Math.max(...shares) / 10) * 10);
  const step = 440 / weeks.length;
  const rows = weeks.map((week, i) => {
    const height = 100 * shares[i] / ceiling;
    return {
      ...week,
      label: dateFormat.format(new Date(week.start)),
      share: shares[i] === null ? "—" : shares[i].toFixed(1) + "%",
      x: 40 + (i + 0.1) * step, width: 0.8 * step, y: 112 - height, height
    };
  });
  return { rows, ceiling, middle: ceiling / 2, first: rows[0], last: rows.at(-1) };
}
