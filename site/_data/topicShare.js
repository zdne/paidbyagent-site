import { readFileSync } from "node:fs";

const dateFormat = new Intl.DateTimeFormat("en-US", {month: "short", day: "numeric", year: "numeric", timeZone: "UTC"});

export default function () {
  const weeks = JSON.parse(readFileSync("data/weekly-topic-share.json", "utf8"));
  if (!weeks.length) return null;
  const shares = weeks.map(({matched, total}) => total ? 100 * matched / total : null);
  const ceiling = Math.max(10, Math.ceil(Math.max(...shares) / 10) * 10);
  const segments = [];
  let segment = [];
  const rows = weeks.map((week, i) => {
    const share = shares[i];
    const x = weeks.length === 1 ? 50 : 100 * i / (weeks.length - 1);
    const y = share === null ? null : 100 - share / ceiling * 100;
    if (y === null) {
      segment = [];
    } else {
      if (!segment.length) segments.push(segment);
      segment.push({ x, y });
    }
    return {
      ...week,
      label: dateFormat.format(new Date(week.start)),
      share: share === null ? "—" : share.toFixed(1) + "%"
    };
  });
  return {
    rows, ceiling, middle: ceiling / 2, first: rows[0], last: rows.at(-1),
    lines: segments.filter(points => points.length > 1)
      .map(points => points.map(({ x, y }) => x + "," + y).join(" ")),
    isolated: segments.filter(points => points.length === 1).map(points => points[0])
  };
}
