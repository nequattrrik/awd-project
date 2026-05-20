import { escapeHtml } from "../utils/html.ts";
import { renderLayout } from "./layout.ts";

type Programme = {
  id: number;
  title: string;
  description: string;
  level: string;
  image_url?: string | null;
};

export function renderHomeView(
  programmes: Programme[],
  keyword = "",
  level = "",
  username?: string,
  role?: string,
) {
  const portalBanner = username
    ? `
      <section class="portal-banner">
        <h2>${role === "admin" ? "Administrator workspace" : "Student workspace"}</h2>
        <p>
          ${
            role === "admin"
              ? `You are signed in as admin. Go to <a href="/admin">Admin Dashboard</a> to manage programmes.`
              : "You are signed in as student. Browse programmes and submit interest forms."
          }
        </p>
      </section>
    `
    : `
      <section class="portal-banner">
        <h2>Choose your portal</h2>
        <p>
          New student? <a href="/register">Register account</a>. Already have an account? <a href="/login">Login</a>.
          Administrators use the same login page and will be redirected to admin tools automatically.
        </p>
      </section>
    `;

  const cards = programmes.map((p) => `
    <article class="card">
      ${p.image_url ? `<img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.title)}" class="card-img" />` : ""}
      <h2>${escapeHtml(p.title)}</h2>
      <p><strong>Level:</strong> ${escapeHtml(p.level)}</p>
      <p>${escapeHtml(p.description.slice(0, 120))}...</p>
      <a href="/programmes/${p.id}">View programme</a>
    </article>
  `).join("");
  const hasFilters = Boolean(keyword || level);

  return renderLayout(
    "Student Course Hub",
    `
      <section>
        <h1>Student Course Hub</h1>
        <p>Explore undergraduate and postgraduate programmes.</p>
        ${portalBanner}
        <form method="GET" action="/" class="search-panel">
          <label>
            Search programmes
            <input
              type="text"
              name="q"
              value="${escapeHtml(keyword)}"
              placeholder="e.g. cyber security"
            />
          </label>
          <label>
            Level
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
          <button type="submit">Search</button>
          ${hasFilters ? `<a href="/">Clear</a>` : ""}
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
      "<p>No programmes found for your search. Try a different keyword or level.</p>"
    }
        </div>
      </section>
      <script src="/static/home-search.js" defer></script>
    `,
    username,
    role,
  );
}