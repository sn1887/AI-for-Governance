import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { governanceNotices } from "../src/data/notices.js";
import { matchNotices } from "../src/lib/matching.js";

const SEED = 20260418;
const PROFILE_COUNT = 100;
const TOP_MATCHES_PER_PROFILE = 5;
const GENERATED_AT = "2026-04-18T12:00:00.000Z";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const outputDir = path.join(repoRoot, "presentation");

const locations = [
  { municipality: "Berlin", state: "Berlin", postcode: "10117" },
  { municipality: "Leipzig", state: "Sachsen", postcode: "04109" },
  { municipality: "Köln", state: "Nordrhein-Westfalen", postcode: "50667" },
  { municipality: "Münster", state: "Nordrhein-Westfalen", postcode: "48143" },
  { municipality: "München", state: "Bayern", postcode: "80331" },
  { municipality: "Frankfurt", state: "Hessen", postcode: "60311" },
  { municipality: "Hamburg", state: "Hamburg", postcode: "20095" },
  { municipality: "Stuttgart", state: "Baden-Württemberg", postcode: "70173" },
];

const lifeSituations = [
  "student",
  "parent",
  "renter",
  "homeowner",
  "worker",
  "entrepreneur",
  "retiree",
];

const interests = [
  "housing",
  "transport",
  "education",
  "climate",
  "health",
  "taxes",
  "migration",
  "family",
  "business",
];

const ageRanges = ["18-29", "30-44", "45-64", "65+"];

const names = [
  "Aylin Demir",
  "Jonas Weber",
  "Mina Schaefer",
  "Omar Haddad",
  "Lea Fischer",
  "Noah Becker",
  "Sara Nguyen",
  "Emil Hoffmann",
  "Fatima Ali",
  "Theo Bauer",
  "Maya Roth",
  "Lukas Klein",
  "Nora Wagner",
  "David Stein",
  "Elif Yilmaz",
  "Hannah Koch",
  "Adam Nowak",
  "Clara Wolf",
  "Samira Khan",
  "Paul Richter",
];

const anchorProfiles = [
  {
    name: "Aylin Demir",
    municipality: "Berlin",
    state: "Berlin",
    postcode: "10117",
    ageRange: "30-44",
    interests: ["housing", "transport", "climate"],
    lifeSituation: "renter",
  },
  {
    name: "Jonas Weber",
    municipality: "Münster",
    state: "Nordrhein-Westfalen",
    postcode: "48143",
    ageRange: "30-44",
    interests: ["family", "education", "health"],
    lifeSituation: "parent",
  },
  {
    name: "Mina Schaefer",
    municipality: "Leipzig",
    state: "Sachsen",
    postcode: "04109",
    ageRange: "18-29",
    interests: ["transport", "education", "climate"],
    lifeSituation: "student",
  },
  {
    name: "Omar Haddad",
    municipality: "Frankfurt",
    state: "Hessen",
    postcode: "60311",
    ageRange: "30-44",
    interests: ["business", "taxes", "climate"],
    lifeSituation: "entrepreneur",
  },
  {
    name: "Lea Fischer",
    municipality: "Hamburg",
    state: "Hamburg",
    postcode: "20095",
    ageRange: "65+",
    interests: ["health", "transport", "housing"],
    lifeSituation: "retiree",
  },
];

const rng = createRng(SEED);

async function main() {
  const citizens = generateCitizens();
  const profileResults = citizens.map((citizen) => {
    const matches = matchNotices(citizen, governanceNotices)
      .slice(0, TOP_MATCHES_PER_PROFILE)
      .map((match, rank) => ({
        rank: rank + 1,
        noticeId: match.notice.id,
        noticeTitle: match.notice.title,
        source: match.notice.source,
        jurisdiction: match.notice.jurisdiction,
        location: match.notice.location,
        score: match.score,
        confidence: match.confidence,
        reasons: match.reasons,
      }));

    return {
      citizen,
      matches,
    };
  });

  const rows = flattenResults(profileResults);
  const summary = buildSummary(citizens, profileResults, rows);

  await mkdir(outputDir, { recursive: true });
  await writeJson("synthetic-citizens.json", citizens);
  await writeJson("synthetic-results.json", { summary, results: profileResults });
  await writeFile(path.join(outputDir, "synthetic-results.csv"), toCsv(rows));
  await writeFile(path.join(outputDir, "presentation-summary.md"), toMarkdown(summary));
  await writeFile(path.join(outputDir, "charts.html"), toChartsHtml(summary));

  console.log(`Generated ${citizens.length} synthetic citizens.`);
  console.log(`Generated ${rows.length} flattened match rows.`);
  console.log(`Wrote presentation artifacts to ${path.relative(repoRoot, outputDir)}/`);
}

function generateCitizens() {
  const citizens = anchorProfiles.map((profile, index) => makeCitizen(profile, index));

  while (citizens.length < PROFILE_COUNT) {
    const index = citizens.length;
    const location = pick(locations);
    const lifeSituation = lifeSituations[index % lifeSituations.length];
    const interestCount = 2 + Math.floor(rng() * 3);
    const interestStart = Math.floor(rng() * interests.length);
    const selectedInterests = unique([
      interests[(interestStart + index) % interests.length],
      interests[(interestStart + index + 2) % interests.length],
      interests[(interestStart + index + 5) % interests.length],
      interests[(interestStart + index + 7) % interests.length],
    ]).slice(0, interestCount);

    if (lifeSituation === "parent" && !selectedInterests.includes("family")) {
      selectedInterests[selectedInterests.length - 1] = "family";
    }

    if (lifeSituation === "entrepreneur" && !selectedInterests.includes("business")) {
      selectedInterests[selectedInterests.length - 1] = "business";
    }

    citizens.push(
      makeCitizen(
        {
          name: `${names[index % names.length]} ${String(index + 1).padStart(2, "0")}`,
          municipality: location.municipality,
          state: location.state,
          postcode: location.postcode,
          ageRange: ageRanges[(index + Math.floor(rng() * ageRanges.length)) % ageRanges.length],
          interests: unique(selectedInterests),
          lifeSituation,
        },
        index,
      ),
    );
  }

  return citizens;
}

function makeCitizen(profile, index) {
  return {
    id: `synthetic-citizen-${String(index + 1).padStart(3, "0")}`,
    name: profile.name,
    municipality: profile.municipality,
    state: profile.state,
    postcode: profile.postcode,
    ageRange: profile.ageRange,
    interests: profile.interests,
    lifeSituation: profile.lifeSituation,
    consentGiven: true,
    createdAt: GENERATED_AT,
    synthetic: true,
  };
}

function flattenResults(profileResults) {
  return profileResults.flatMap(({ citizen, matches }) =>
    matches.map((match) => ({
      citizenId: citizen.id,
      citizenSegment: `${citizen.lifeSituation} in ${citizen.municipality}`,
      municipality: citizen.municipality,
      state: citizen.state,
      lifeSituation: citizen.lifeSituation,
      interests: citizen.interests.join("|"),
      noticeId: match.noticeId,
      noticeTitle: match.noticeTitle,
      source: match.source,
      jurisdiction: match.jurisdiction,
      location: match.location,
      rank: match.rank,
      score: match.score,
      confidence: match.confidence,
      reasons: match.reasons.join(" | "),
    })),
  );
}

function buildSummary(citizens, profileResults, rows) {
  const topMatches = profileResults.map(({ citizen, matches }) => ({
    citizen,
    topMatch: matches[0],
  }));

  return {
    generatedAt: GENERATED_AT,
    seed: SEED,
    profileCount: citizens.length,
    noticeCount: governanceNotices.length,
    totalMatches: rows.length,
    confidenceDistribution: orderedCounts(rows, "confidence", ["High", "Medium", "Low"]),
    jurisdictionDistribution: orderedCounts(rows, "jurisdiction", ["Federal", "State", "Municipal"]),
    topSources: topCounts(rows.map((row) => row.source), 8),
    topReasons: topCounts(rows.flatMap((row) => row.reasons.split(" | ")), 8),
    coverageByLifeSituation: coverageByLifeSituation(citizens, rows),
    uniqueTopNoticeCount: new Set(topMatches.map(({ topMatch }) => topMatch.noticeId)).size,
    exampleProfiles: selectExamples(profileResults),
  };
}

function coverageByLifeSituation(citizens, rows) {
  return lifeSituations.map((lifeSituation) => {
    const matchingCitizens = citizens.filter((citizen) => citizen.lifeSituation === lifeSituation);
    const matchingRows = rows.filter((row) => row.lifeSituation === lifeSituation);
    const highConfidence = matchingRows.filter((row) => row.confidence === "High").length;
    const averageTopScore =
      matchingRows
        .filter((row) => row.rank === 1)
        .reduce((total, row) => total + row.score, 0) / Math.max(matchingCitizens.length, 1);

    return {
      lifeSituation,
      profileCount: matchingCitizens.length,
      matchCount: matchingRows.length,
      highConfidence,
      averageTopScore: Number(averageTopScore.toFixed(1)),
    };
  });
}

function selectExamples(profileResults) {
  const selectors = [
    ({ citizen }) =>
      citizen.municipality === "Berlin" &&
      citizen.lifeSituation === "renter" &&
      includesAll(citizen.interests, ["housing", "transport", "climate"]),
    ({ citizen }) =>
      citizen.lifeSituation === "parent" && includesAny(citizen.interests, ["family", "education"]),
    ({ citizen }) =>
      citizen.lifeSituation === "student" && includesAny(citizen.interests, ["transport", "education"]),
    ({ citizen }) =>
      citizen.lifeSituation === "entrepreneur" &&
      includesAny(citizen.interests, ["business", "taxes", "climate"]),
    ({ citizen }) =>
      citizen.lifeSituation === "retiree" && includesAny(citizen.interests, ["health", "transport", "housing"]),
  ];

  return selectors.map((selector) => {
    const result = profileResults.find(selector);
    const topMatch = result.matches[0];
    return {
      citizenId: result.citizen.id,
      segment: `${result.citizen.lifeSituation} in ${result.citizen.municipality}`,
      interests: result.citizen.interests,
      topNotice: topMatch.noticeTitle,
      source: topMatch.source,
      score: topMatch.score,
      confidence: topMatch.confidence,
      reasons: topMatch.reasons,
    };
  });
}

function toCsv(rows) {
  const headers = [
    "citizenId",
    "citizenSegment",
    "municipality",
    "state",
    "lifeSituation",
    "interests",
    "noticeId",
    "noticeTitle",
    "source",
    "jurisdiction",
    "location",
    "rank",
    "score",
    "confidence",
    "reasons",
  ];

  return [
    headers.join(","),
    ...rows.map((row) => headers.map((header) => csvCell(row[header])).join(",")),
  ].join("\n");
}

function toMarkdown(summary) {
  const topSourceLines = summary.topSources
    .map((item) => `- ${item.label}: ${item.count} matched rows`)
    .join("\n");

  const exampleLines = summary.exampleProfiles
    .map(
      (example) =>
        `### ${capitalize(example.segment)}\n- Interests: ${example.interests.join(", ")}\n- Top alert: ${example.topNotice}\n- Source: ${example.source}\n- Score: ${example.score} (${example.confidence})\n- Explanation: ${example.reasons.join(" ")}`,
    )
    .join("\n\n");

  return `# Synthetic Presentation Summary

Generated: ${summary.generatedAt}
Seed: ${summary.seed}

## Key Findings

- 100 synthetic consented profiles were generated.
- Each profile was matched against ${summary.noticeCount} simulated German civic notices.
- The run produced ${summary.totalMatches} top-five match rows for spreadsheet and chart use.
- Every alert includes an explainable reason.
- No personal web scraping was performed.
- The system produced ${summary.uniqueTopNoticeCount} unique top-ranked notices across 100 citizens, showing personalization diversity.

## Confidence Distribution

| Confidence | Matches |
| --- | ---: |
${summary.confidenceDistribution.map((item) => `| ${item.label} | ${item.count} |`).join("\n")}

## Jurisdiction Distribution

| Jurisdiction | Matches |
| --- | ---: |
${summary.jurisdictionDistribution.map((item) => `| ${item.label} | ${item.count} |`).join("\n")}

## Top Sources

${topSourceLines}

## Example Citizen Stories

${exampleLines}
`;
}

function toChartsHtml(summary) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI for Governance Synthetic Data Charts</title>
    <style>
      :root {
        color: #18201c;
        background: #f7f9f3;
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      * { box-sizing: border-box; }
      body { margin: 0; padding: 28px; }
      main { width: min(1120px, 100%); margin: 0 auto; display: grid; gap: 22px; }
      h1, h2, p { margin-top: 0; letter-spacing: 0; }
      h1 { max-width: 850px; font-size: clamp(2rem, 4vw, 3.6rem); line-height: 1; }
      h2 { font-size: 1.3rem; }
      .summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
      .tile, .chart { border: 1px solid #cdd8cf; border-radius: 8px; background: #fff; padding: 18px; box-shadow: 0 10px 24px rgba(36, 56, 42, 0.08); }
      .tile strong { display: block; font-size: 2rem; color: #087f5b; }
      .chart-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
      .bar-row { display: grid; grid-template-columns: minmax(130px, 0.8fr) minmax(0, 1.5fr) 48px; gap: 10px; align-items: center; margin: 9px 0; }
      .bar-track, .bar { display: block; }
      .bar-track { height: 20px; border-radius: 8px; background: #edf3ee; overflow: hidden; }
      .bar { height: 100%; border-radius: 8px; background: #087f5b; }
      .bar.secondary { background: #ff6b4a; }
      .bar.tertiary { background: #315f9e; }
      .label { font-weight: 800; overflow-wrap: anywhere; }
      .count { text-align: right; font-weight: 900; }
      .examples { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; }
      .example { border: 1px solid #cdd8cf; border-radius: 8px; background: #ecf8f2; padding: 14px; }
      .example strong { display: block; margin-bottom: 8px; }
      @media (max-width: 900px) {
        body { padding: 14px; }
        .summary, .chart-grid, .examples { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    <main>
      <section>
        <p><strong>AI for Governance</strong></p>
        <h1>Synthetic consented profiles matched to German civic notices</h1>
        <p>Generated with seed ${summary.seed}. No personal web scraping was performed.</p>
      </section>

      <section class="summary">
        ${metricTile("Profiles", summary.profileCount)}
        ${metricTile("Notice fixtures", summary.noticeCount)}
        ${metricTile("Top-five matches", summary.totalMatches)}
        ${metricTile("Unique top alerts", summary.uniqueTopNoticeCount)}
      </section>

      <section class="chart-grid">
        ${barChart("Confidence distribution", summary.confidenceDistribution, "bar")}
        ${barChart("Jurisdiction distribution", summary.jurisdictionDistribution, "bar secondary")}
        ${barChart("Top matched sources", summary.topSources, "bar tertiary")}
        ${barChart("Most common reasons", summary.topReasons, "bar")}
        ${barChart(
          "Coverage by life situation",
          summary.coverageByLifeSituation.map((item) => ({
            label: item.lifeSituation,
            count: item.profileCount,
          })),
          "bar secondary",
        )}
      </section>

      <section class="chart">
        <h2>Personalization diversity</h2>
        <svg viewBox="0 0 600 110" role="img" aria-label="Unique top-ranked notice count">
          <rect x="0" y="38" width="600" height="32" rx="8" fill="#edf3ee"></rect>
          <rect x="0" y="38" width="${Math.round((summary.uniqueTopNoticeCount / summary.noticeCount) * 600)}" height="32" rx="8" fill="#087f5b"></rect>
          <text x="0" y="25" fill="#18201c" font-size="18" font-weight="800">${summary.uniqueTopNoticeCount} unique top-ranked notices out of ${summary.noticeCount}</text>
          <text x="0" y="98" fill="#4b5b52" font-size="14">Different citizens receive meaningfully different alert rankings.</text>
        </svg>
      </section>

      <section class="examples">
        ${summary.exampleProfiles
          .map(
            (example) => `<article class="example">
              <strong>${escapeHtml(capitalize(example.segment))}</strong>
              <p>${escapeHtml(example.topNotice)}</p>
              <p>${escapeHtml(example.reasons[0])}</p>
            </article>`,
          )
          .join("\n")}
      </section>
    </main>
  </body>
</html>`;
}

function barChart(title, items, className) {
  const max = Math.max(...items.map((item) => item.count), 1);
  return `<article class="chart">
    <h2>${escapeHtml(title)}</h2>
    ${items
      .map(
        (item) => `<div class="bar-row">
          <span class="label">${escapeHtml(item.label)}</span>
          <span class="bar-track"><span class="${className}" style="width: ${Math.max(4, Math.round((item.count / max) * 100))}%"></span></span>
          <span class="count">${item.count}</span>
        </div>`,
      )
      .join("\n")}
  </article>`;
}

function metricTile(label, value) {
  return `<article class="tile"><span>${escapeHtml(label)}</span><strong>${value}</strong></article>`;
}

async function writeJson(filename, data) {
  await writeFile(path.join(outputDir, filename), `${JSON.stringify(data, null, 2)}\n`);
}

function orderedCounts(rows, key, order) {
  const counts = new Map(order.map((label) => [label, 0]));
  for (const row of rows) {
    counts.set(row[key], (counts.get(row[key]) || 0) + 1);
  }
  return order.map((label) => ({ label, count: counts.get(label) || 0 }));
}

function topCounts(values, limit) {
  const counts = new Map();
  for (const value of values) {
    counts.set(value, (counts.get(value) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit);
}

function csvCell(value) {
  const text = Array.isArray(value) ? value.join("|") : String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

function pick(values) {
  return values[Math.floor(rng() * values.length)];
}

function unique(values) {
  return [...new Set(values)];
}

function includesAll(values, required) {
  return required.every((value) => values.includes(value));
}

function includesAny(values, required) {
  return required.some((value) => values.includes(value));
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function createRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
