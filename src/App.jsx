import React, { useEffect, useMemo, useState } from "react";
import { governanceNotices, sourceGroups } from "./data/notices.js";
import { buildDiscoveredProfile, matchNotices } from "./lib/matching.js";

const interestOptions = [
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

const situationOptions = [
  "student",
  "parent",
  "renter",
  "homeowner",
  "worker",
  "entrepreneur",
  "retiree",
];

const stateOptions = [
  "Berlin",
  "Bayern",
  "Hessen",
  "Nordrhein-Westfalen",
  "Sachsen",
  "Hamburg",
  "Baden-Württemberg",
];

const emptyProfile = {
  name: "",
  municipality: "Berlin",
  state: "Berlin",
  postcode: "",
  ageRange: "30-44",
  interests: ["housing", "transport", "climate"],
  lifeSituation: "renter",
  consentGiven: false,
};

const savedProfile = safelyReadProfile();

function App() {
  const [profile, setProfile] = useState(savedProfile || emptyProfile);
  const [submittedProfile, setSubmittedProfile] = useState(savedProfile);
  const [status, setStatus] = useState(savedProfile ? "dashboard" : "form");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  const discoveredProfile = useMemo(
    () => (submittedProfile ? buildDiscoveredProfile(submittedProfile) : null),
    [submittedProfile],
  );

  const matches = useMemo(
    () =>
      submittedProfile
        ? matchNotices(submittedProfile, governanceNotices).filter(
            ({ notice }) => filter === "All" || notice.jurisdiction === filter,
          )
        : [],
    [filter, submittedProfile],
  );

  useEffect(() => {
    if (submittedProfile) {
      localStorage.setItem("aigov-profile", JSON.stringify(submittedProfile));
    }
  }, [submittedProfile]);

  function updateProfile(field, value) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  function toggleInterest(interest) {
    setProfile((current) => {
      const selected = current.interests.includes(interest);
      const interests = selected
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest];
      return { ...current, interests };
    });
  }

  function submitProfile(event) {
    event.preventDefault();
    if (!profile.consentGiven) {
      setError("Consent is required before the prototype can personalize alerts.");
      return;
    }

    if (profile.interests.length === 0) {
      setError("Choose at least one topic so the relevance engine has a signal.");
      return;
    }

    const nextProfile = {
      ...profile,
      name: profile.name.trim() || "Citizen",
      createdAt: new Date().toISOString(),
    };

    setError("");
    setStatus("scanning");
    setSubmittedProfile(null);

    window.setTimeout(() => {
      setSubmittedProfile(nextProfile);
      setStatus("dashboard");
    }, 1200);
  }

  function resetDemo() {
    localStorage.removeItem("aigov-profile");
    setProfile(emptyProfile);
    setSubmittedProfile(null);
    setFilter("All");
    setStatus("form");
    setError("");
  }

  return (
    <main className="app-shell">
      <section className="intro-band" aria-label="AI for Governance overview">
        <div className="intro-copy">
          <p className="eyebrow">AI for Governance</p>
          <h1>Citizen alerts from public governance data, with consent first.</h1>
          <p>
            We do not scrape citizens without consent. We match citizen needs
            against public governance data from federal, state, and municipal
            sources.
          </p>
        </div>
        <img
          className="civic-photo"
          src="https://images.unsplash.com/photo-1564053489984-317bbd824340?auto=format&fit=crop&w=1000&q=80"
          alt="People walking outside the Reichstag building in Berlin"
        />
      </section>

      {status === "form" && (
        <ProfileForm
          error={error}
          profile={profile}
          onSubmit={submitProfile}
          onToggleInterest={toggleInterest}
          onUpdate={updateProfile}
        />
      )}

      {status === "scanning" && <ScanState profile={profile} />}

      {status === "dashboard" && submittedProfile && discoveredProfile && (
        <Dashboard
          discoveredProfile={discoveredProfile}
          filter={filter}
          matches={matches}
          onFilter={setFilter}
          onReset={resetDemo}
          profile={submittedProfile}
        />
      )}

      <SourceStrip />
    </main>
  );
}

function ProfileForm({ error, onSubmit, onToggleInterest, onUpdate, profile }) {
  return (
    <section className="workspace-grid" aria-label="Create citizen profile">
      <form className="profile-panel" onSubmit={onSubmit}>
        <div>
          <p className="section-kicker">Citizen profile</p>
          <h2>Create your consented civic profile</h2>
          <p className="muted">
            This prototype uses the details you enter here and simulated public
            civic sources. It does not search the web for personal information.
          </p>
        </div>

        <div className="form-grid">
          <label>
            Name
            <input
              value={profile.name}
              onChange={(event) => onUpdate("name", event.target.value)}
              placeholder="Aylin Demir"
            />
          </label>
          <label>
            Municipality
            <input
              value={profile.municipality}
              onChange={(event) => onUpdate("municipality", event.target.value)}
              placeholder="Berlin"
            />
          </label>
          <label>
            State
            <select
              value={profile.state}
              onChange={(event) => onUpdate("state", event.target.value)}
            >
              {stateOptions.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </label>
          <label>
            Postcode
            <input
              value={profile.postcode}
              onChange={(event) => onUpdate("postcode", event.target.value)}
              placeholder="10117"
            />
          </label>
          <label>
            Age range
            <select
              value={profile.ageRange}
              onChange={(event) => onUpdate("ageRange", event.target.value)}
            >
              <option>18-29</option>
              <option>30-44</option>
              <option>45-64</option>
              <option>65+</option>
            </select>
          </label>
          <label>
            Life situation
            <select
              value={profile.lifeSituation}
              onChange={(event) => onUpdate("lifeSituation", event.target.value)}
            >
              {situationOptions.map((situation) => (
                <option key={situation} value={situation}>
                  {capitalize(situation)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset>
          <legend>Topics that matter to you</legend>
          <div className="chip-grid">
            {interestOptions.map((interest) => (
              <button
                className={profile.interests.includes(interest) ? "chip selected" : "chip"}
                key={interest}
                onClick={() => onToggleInterest(interest)}
                type="button"
              >
                {capitalize(interest)}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="consent-row">
          <input
            checked={profile.consentGiven}
            onChange={(event) => onUpdate("consentGiven", event.target.checked)}
            type="checkbox"
          />
          <span>
            I consent to simulated profile generation and personalized civic
            matching for this demo.
          </span>
        </label>

        {error && <p className="error-message">{error}</p>}

        <button className="primary-action" type="submit">
          Generate civic alerts
        </button>
      </form>

      <aside className="explain-panel" aria-label="Prototype data posture">
        <p className="section-kicker">Data posture</p>
        <h2>Public governance data, not hidden personal scraping.</h2>
        <p>
          The first version uses local fixtures modeled on DIP,
          Abgeordnetenwatch, GovData, PARDOK, OParl, Poliscope, and municipal
          open data portals.
        </p>
        <div className="data-points">
          <span>Consent gate</span>
          <span>Explainable scoring</span>
          <span>Fixture-backed APIs</span>
          <span>Federal to municipal coverage</span>
        </div>
      </aside>
    </section>
  );
}

function ScanState({ profile }) {
  return (
    <section className="scan-state" aria-live="polite">
      <div className="pulse-ring" />
      <p className="section-kicker">Simulated civic scan</p>
      <h2>Building a public-interest profile for {profile.name || "Citizen"}</h2>
      <p>
        Checking local fixtures for parliamentary documents, open data updates,
        council agenda items, and transparency records.
      </p>
      <div className="scan-steps">
        <span>DIP</span>
        <span>GovData</span>
        <span>PARDOK</span>
        <span>OParl</span>
      </div>
    </section>
  );
}

function Dashboard({
  discoveredProfile,
  filter,
  matches,
  onFilter,
  onReset,
  profile,
}) {
  const topMatches = matches.slice(0, 8);

  return (
    <section className="dashboard" aria-label="Personalized governance dashboard">
      <div className="dashboard-header">
        <div>
          <p className="section-kicker">Personalized dashboard</p>
          <h2>{profile.name}, these governance updates may affect you.</h2>
          <p className="muted">{discoveredProfile.summary}</p>
        </div>
        <button className="secondary-action" onClick={onReset} type="button">
          Reset demo
        </button>
      </div>

      <div className="profile-summary">
        {discoveredProfile.publicSourceCards.map((card) => (
          <article className="summary-tile" key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </article>
        ))}
      </div>

      <div className="toolbar">
        {["All", "Federal", "State", "Municipal"].map((item) => (
          <button
            className={filter === item ? "filter active" : "filter"}
            key={item}
            onClick={() => onFilter(item)}
            type="button"
          >
            {item}
          </button>
        ))}
      </div>

      <div className="notice-list">
        {topMatches.map((match) => (
          <NoticeCard key={match.notice.id} match={match} />
        ))}
      </div>
    </section>
  );
}

function NoticeCard({ match }) {
  const { notice } = match;

  return (
    <article className="notice-card">
      <div className="notice-topline">
        <span className={`source-badge ${notice.jurisdiction.toLowerCase()}`}>
          {notice.source}
        </span>
        <span className="confidence">{match.confidence} match</span>
      </div>
      <h3>{notice.title}</h3>
      <p>{notice.summary}</p>
      <div className="notice-meta">
        <span>{notice.jurisdiction}</span>
        <span>{notice.location}</span>
        <span>{notice.urgency} urgency</span>
        <span>{formatDate(notice.date)}</span>
      </div>
      <ul className="reason-list">
        {match.reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
      <a href={notice.url} target="_blank" rel="noreferrer">
        Source reference
      </a>
    </article>
  );
}

function SourceStrip() {
  return (
    <section className="source-strip" aria-label="Modeled data sources">
      <p>Modeled German civic sources</p>
      <div>
        {sourceGroups.map((source) => (
          <span key={source}>{source}</span>
        ))}
      </div>
    </section>
  );
}

function safelyReadProfile() {
  try {
    const value = localStorage.getItem("aigov-profile");
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export default App;
