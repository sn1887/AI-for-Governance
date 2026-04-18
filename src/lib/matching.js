const urgencyScores = {
  High: 8,
  Medium: 4,
  Low: 1,
};

const groupLabels = {
  student: "students",
  parent: "parents",
  renter: "renters",
  homeowner: "homeowners",
  worker: "workers",
  entrepreneur: "entrepreneurs",
  retiree: "retirees",
};

export function buildDiscoveredProfile(profile) {
  const locationParts = [profile.municipality, profile.state, profile.postcode]
    .filter(Boolean)
    .join(", ");

  return {
    summary: `${profile.name || "This citizen"} is represented by consented profile signals for ${locationParts || "Germany"}. The prototype enriches this profile only with simulated public civic context, not personal web scraping.`,
    inferredTopics: [...new Set([...profile.interests, profile.lifeSituation])],
    publicSourceCards: [
      {
        label: "Consent record",
        value: "Personalization enabled by explicit opt-in",
      },
      {
        label: "Civic scope",
        value: `${profile.state || "Federal"} and ${profile.municipality || "municipal"} governance notices`,
      },
      {
        label: "Data posture",
        value: "Local fixtures now, replaceable API connectors later",
      },
    ],
  };
}

export function matchNotices(profile, notices) {
  return notices
    .map((notice) => scoreNotice(profile, notice))
    .sort((a, b) => b.score - a.score || Date.parse(b.notice.date) - Date.parse(a.notice.date));
}

function scoreNotice(profile, notice) {
  let score = 0;
  const reasons = [];

  const profileCity = normalize(profile.municipality);
  const profileState = normalize(profile.state);
  const noticeLocation = normalize(notice.location);

  if (noticeLocation === "germany") {
    score += 8;
    reasons.push("Relevant at the federal level across Germany.");
  }

  if (profileCity && noticeLocation === profileCity) {
    score += 36;
    reasons.push(`Matched because you live in ${notice.location}.`);
  } else if (profileState && noticeLocation === profileState) {
    score += 28;
    reasons.push(`Matched because it affects ${notice.location}.`);
  } else if (notice.jurisdiction === "State" && profileState) {
    score += 4;
  }

  const topicMatches = notice.topics.filter((topic) => profile.interests.includes(topic));
  if (topicMatches.length > 0) {
    score += topicMatches.length * 18;
    reasons.push(
      `Matched because you selected ${formatList(topicMatches)}.`,
    );
  }

  if (notice.affectedGroups.includes(profile.lifeSituation)) {
    score += 16;
    reasons.push(
      `Matched because this affects ${groupLabels[profile.lifeSituation] || profile.lifeSituation}.`,
    );
  }

  const urgencyScore = urgencyScores[notice.urgency] || 0;
  score += urgencyScore;
  if (notice.urgency === "High") {
    reasons.push("Prioritized because the notice is marked high urgency.");
  }

  if (reasons.length === 0) {
    reasons.push("Included as a low-confidence civic awareness item.");
  }

  return {
    notice,
    score,
    confidence: getConfidence(score),
    reasons: reasons.slice(0, 3),
  };
}

function getConfidence(score) {
  if (score >= 60) return "High";
  if (score >= 35) return "Medium";
  return "Low";
}

function normalize(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

function formatList(items) {
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}
