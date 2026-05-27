import { escapeHtml } from "../utils/html.ts";
import { renderLayout } from "./layout.ts";

type Programme = {
  id: number;
  title: string;
  description: string;
  level: string;
  image_url?: string | null;
};

type InterestStats = {
  pending: number;
  accepted: number;
  rejected: number;
  total: number;
};

function renderStudentApplicationSummary(stats: InterestStats) {
  if (stats.total === 0) {
    return `<p class="workspace-detail">No applications yet — open a programme and click <strong>Register interest</strong> to apply.</p>`;
  }

  const parts: string[] = [];
  if (stats.pending > 0) parts.push(`${stats.pending} under review`);
  if (stats.accepted > 0) parts.push(`${stats.accepted} accepted`);
  if (stats.rejected > 0) parts.push(`${stats.rejected} declined`);

  return `
    <p class="workspace-detail">
      Your applications: <strong>${escapeHtml(parts.join(", "))}</strong>.
      <a href="/my-interests">See full status and next steps</a>.
    </p>
  `;
}

export function renderHomeView(
  programmes: Programme[],
  keyword = "",
  level = "",
  username?: string,
  role?: string,
  interestStats?: InterestStats,
) {
  const portalBanner = username
    ? `
      <section class="workspace-banner ${role === "admin" ? "workspace-banner--admin" : "workspace-banner--student"}">
        <div class="workspace-banner-text">
          <span class="workspace-label">${role === "admin" ? "Administrator" : "Student"} workspace</span>
          <h2>Welcome back, ${escapeHtml(username ?? "")}</h2>
          ${
      role === "student" && interestStats
        ? renderStudentApplicationSummary(interestStats)
        : `<p>${
          role === "admin"
            ? "Manage programmes, academic structure, and student interest submissions."
            : "Browse programmes below and submit interest forms for the courses you like."
        }</p>`
    }
        </div>
        <div class="workspace-banner-actions">
          ${
      role === "admin"
        ? `<a href="/admin" class="btn btn-admin">Open admin dashboard</a>`
        : `<a href="/my-interests" class="btn btn-primary">View my interests</a>`
    }
          <a href="/?#catalogue" class="btn btn-outline">Browse programmes</a>
        </div>
      </section>
    `
    : `
      <section class="portal-selector" aria-label="Choose how to use the site">
        <article class="portal-card portal-card--student">
          <div class="portal-card-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 14l9-5-9-5-9 5 9 5z"/><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824 2.998 12.078 12.078 0 01.665-6.479L12 14z"/></svg>
          </div>
          <h2>I'm a student</h2>
          <p>Explore programmes, register your account, and track courses you're interested in.</p>
          <div class="portal-card-actions">
            <a href="/register" class="btn btn-primary">Create account</a>
            <a href="/login?portal=student" class="btn btn-outline">Student login</a>
          </div>
        </article>
        <article class="portal-card portal-card--admin">
          <div class="portal-card-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.573-1.066z"/><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
          </div>
          <h2>I'm an administrator</h2>
          <p>Sign in to manage programmes, modules, leaders, and student interest records.</p>
          <div class="portal-card-actions">
            <a href="/login?portal=admin" class="btn btn-admin">Admin login</a>
          </div>
          <p class="portal-hint muted">Demo: username <code>admin</code>, password <code>admin123</code></p>
        </article>
      </section>
    `;

  const cards = programmes.map((p) => `
    <article class="card">
      ${p.image_url ? `<img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.title)}" class="card-img" loading="lazy" />` : ""}
      <span class="level-tag">${escapeHtml(p.level)}</span>
      <h2>${escapeHtml(p.title)}</h2>
      <p class="card-desc">${escapeHtml(p.description.slice(0, 120))}...</p>
      <a href="/programmes/${p.id}" class="btn btn-outline card-cta">View programme</a>
    </article>
  `).join("");
  const hasFilters = Boolean(keyword || level);

  return renderLayout(
    "Student Course Hub",
    `
      <section class="page-hero">
        <h1>Find your next programme</h1>
        <p class="lead">Explore undergraduate and postgraduate courses. Students browse and register interest — administrators manage content behind the scenes.</p>
        ${portalBanner}
      </section>

      <section class="catalogue" id="catalogue">
        <div class="catalogue-header">
          <h2>Programme catalogue</h2>
          <p class="muted">Search by keyword or filter by study level.</p>
        </div>
        <form method="GET" action="/" class="search-panel">
          <label>
            <span class="label-text">Search programmes</span>
            <input
              type="search"
              name="q"
              value="${escapeHtml(keyword)}"
              placeholder="e.g. cyber security"
            />
          </label>
          <label>
            <span class="label-text">Level</span>
            <select name="level">
              <option value="" ${!level ? "selected" : ""}>All levels</option>
              <option value="Undergraduate" ${
      level === "Undergraduate" ? "selected" : ""
    }>Undergraduate</option>
              <option value="Postgraduate" ${
      level === "Postgraduate" ? "selected" : ""
    }>Postgraduate</option>
            </select>
          </label>
          <div class="search-actions">
            <button type="submit" class="btn btn-primary">Search</button>
            ${hasFilters ? `<a href="/" class="btn btn-ghost">Clear filters</a>` : ""}
          </div>
        </form>
        <p class="muted" id="search-status">
          ${
      hasFilters
        ? `Showing ${programmes.length} result(s) for your current filter.`
        : ""
    }
        </p>
        <div class="grid" id="programmes-grid">
          ${
      cards ||
      '<p class="empty-state">No programmes found. Try a different keyword or level.</p>'
    }
        </div>
      </section>
      <script src="/static/home-search.js" defer></script>
    `,
    username,
    role,
  );
}
