import { escapeHtml } from "../utils/html.ts";
import { getStatusLabel, type InterestStatus } from "../utils/interest_status.ts";
import { renderLayout } from "./layout.ts";

type Programme = {
  id: number;
  title: string;
  level: string;
  published: number;
};

type Interest = {
  id: number;
  programme_id: number;
  programme_title: string;
  full_name: string;
  email: string;
  status: InterestStatus;
  created_at: string;
};

type InterestStats = {
  pending: number;
  accepted: number;
  rejected: number;
  total: number;
};

function buildAdminQuery(programmeId?: number, status?: string) {
  const params = new URLSearchParams();
  if (programmeId) params.set("programme_id", String(programmeId));
  if (status) params.set("status", status);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

function renderStats(stats: InterestStats) {
  return `
    <div class="admin-stats">
      <div class="admin-stat admin-stat--total">
        <span class="admin-stat-value">${stats.total}</span>
        <span class="admin-stat-label">All applications</span>
      </div>
      <div class="admin-stat admin-stat--pending">
        <span class="admin-stat-value">${stats.pending}</span>
        <span class="admin-stat-label">Under review</span>
      </div>
      <div class="admin-stat admin-stat--accepted">
        <span class="admin-stat-value">${stats.accepted}</span>
        <span class="admin-stat-label">Accepted</span>
      </div>
      <div class="admin-stat admin-stat--rejected">
        <span class="admin-stat-value">${stats.rejected}</span>
        <span class="admin-stat-label">Declined</span>
      </div>
    </div>
  `;
}

function renderProgrammeCard(p: Programme) {
  return `
    <article class="admin-programme-card ${p.published ? "" : "admin-programme-card--draft"}">
      <div class="admin-programme-card-head">
        <div>
          <h3>${escapeHtml(p.title)}</h3>
          <span class="level-tag">${escapeHtml(p.level)}</span>
        </div>
        <span class="publish-pill ${p.published ? "publish-pill--live" : "publish-pill--draft"}">
          ${p.published ? "Published" : "Draft"}
        </span>
      </div>
      <div class="admin-programme-card-actions">
        <a href="/admin/programmes/${p.id}/edit" class="btn btn-outline">Edit</a>
        <a href="/admin/programmes/${p.id}/academic" class="btn btn-outline">Academic setup</a>
        <form method="POST" action="/admin/programmes/${p.id}/toggle-publish" class="inline-form">
          <button type="submit" class="btn btn-ghost">${p.published ? "Unpublish" : "Publish"}</button>
        </form>
        <form method="POST" action="/admin/programmes/${p.id}/delete" class="inline-form" onsubmit="return confirm('Delete this programme?');">
          <button type="submit" class="btn btn-danger">Delete</button>
        </form>
      </div>
    </article>
  `;
}

function renderInterestCard(
  interest: Interest,
  querySuffix: string,
) {
  const qs = querySuffix ? `?${querySuffix}` : "";

  return `
    <article class="admin-application-card admin-application-card--${escapeHtml(interest.status)}">
      <header class="admin-application-header">
        <div>
          <h3>${escapeHtml(interest.full_name)}</h3>
          <p class="muted"><a href="mailto:${escapeHtml(interest.email)}">${escapeHtml(interest.email)}</a></p>
        </div>
        <span class="status-pill status-${escapeHtml(interest.status)}">${escapeHtml(getStatusLabel(interest.status))}</span>
      </header>
      <dl class="interest-meta">
        <div><dt>Programme</dt><dd>${escapeHtml(interest.programme_title)}</dd></div>
        <div><dt>Submitted</dt><dd>${escapeHtml(interest.created_at)}</dd></div>
      </dl>
      <div class="admin-application-actions">
        ${
    interest.status !== "accepted"
      ? `
          <form method="POST" action="/admin/interests/${interest.id}/status${qs}" class="inline-form">
            <input type="hidden" name="status" value="accepted" />
            <button type="submit" class="btn btn-success">Accept application</button>
          </form>
        `
      : ""
  }
        ${
    interest.status !== "rejected"
      ? `
          <form method="POST" action="/admin/interests/${interest.id}/status${qs}" class="inline-form">
            <input type="hidden" name="status" value="rejected" />
            <button type="submit" class="btn btn-outline btn-danger-outline">Decline</button>
          </form>
        `
      : ""
  }
        ${
    interest.status !== "pending"
      ? `
          <form method="POST" action="/admin/interests/${interest.id}/status${qs}" class="inline-form">
            <input type="hidden" name="status" value="pending" />
            <button type="submit" class="btn btn-ghost">Mark under review</button>
          </form>
        `
      : ""
  }
        <form method="POST" action="/admin/interests/${interest.id}/delete${qs}" class="inline-form" onsubmit="return confirm('Delete this application record?');">
          <button type="submit" class="btn btn-ghost">Delete record</button>
        </form>
      </div>
    </article>
  `;
}

export function renderAdminDashboardView(
  programmes: Programme[],
  interests: Interest[],
  stats: InterestStats,
  selectedProgrammeId?: number,
  selectedStatus?: InterestStatus,
  notice = "",
  username?: string,
  role?: string,
) {
  const querySuffix = [
    selectedProgrammeId ? `programme_id=${selectedProgrammeId}` : "",
    selectedStatus ? `status=${selectedStatus}` : "",
  ].filter(Boolean).join("&");

  const programmeCards = programmes.map(renderProgrammeCard).join("");
  const interestCards = interests.map((i) => renderInterestCard(i, querySuffix)).join("");

  const programmeOptions = programmes.map((p) => `
    <option value="${p.id}" ${selectedProgrammeId === p.id ? "selected" : ""}>${escapeHtml(p.title)}</option>
  `).join("");

  const csvUrl = `/admin/interests/export.csv${querySuffix ? `?${querySuffix}` : ""}`;
  const duplicateCleanupUrl = `/admin/interests/cleanup-duplicates${querySuffix ? `?${querySuffix}` : ""}`;
  const invalidCleanupUrl = `/admin/interests/cleanup-invalid${querySuffix ? `?${querySuffix}` : ""}`;

  const statusTabs = (["", "pending", "accepted", "rejected"] as const).map((status) => {
    const label = status === "" ? "All" : getStatusLabel(status);
    const active = (selectedStatus ?? "") === status;
    const href = `/admin${buildAdminQuery(selectedProgrammeId, status || undefined)}#applications`;
    return `<a href="${href}" class="admin-status-tab ${active ? "admin-status-tab--active" : ""}">${label}</a>`;
  }).join("");

  return renderLayout(
    "Admin Dashboard",
    `
      <div class="admin-page">
        <header class="admin-page-header">
          <div>
            <span class="workspace-label">Administrator</span>
            <h1>Admin dashboard</h1>
            <p class="muted">Manage programmes, academic content, and review student applications.</p>
          </div>
          <div class="admin-page-header-actions">
            <a href="/admin/programmes/new" class="btn btn-primary">+ New programme</a>
            <a href="/" class="btn btn-outline">View public site</a>
          </div>
        </header>

        ${notice ? `<p class="notice-banner success">${escapeHtml(notice)}</p>` : ""}

        ${renderStats(stats)}

        <section class="admin-panel" id="programmes">
          <div class="admin-panel-head">
            <h2>Programmes</h2>
            <p class="muted">${programmes.length} programme(s) in the catalogue</p>
          </div>
          <div class="admin-programme-grid">
            ${programmeCards || `<p class="admin-empty">No programmes yet. <a href="/admin/programmes/new">Create your first programme</a>.</p>`}
          </div>
        </section>

        <section class="admin-panel" id="applications">
          <div class="admin-panel-head">
            <h2>Student applications</h2>
            <p class="muted">Accept or decline interest forms — students see updates on My Interests.</p>
          </div>

          <div class="admin-status-tabs" role="tablist">${statusTabs}</div>

          <form method="GET" action="/admin#applications" class="search-panel admin-filter-panel">
            <label>
              <span class="label-text">Programme</span>
              <select name="programme_id">
                <option value="">All programmes</option>
                ${programmeOptions}
              </select>
            </label>
            <input type="hidden" name="status" value="${selectedStatus ?? ""}" />
            <div class="search-actions">
              <button type="submit" class="btn btn-primary">Apply filter</button>
              <a href="/admin#applications" class="btn btn-ghost">Reset</a>
              <a href="${csvUrl}" class="btn btn-outline">Export CSV</a>
            </div>
          </form>

          <div class="admin-toolbar">
            <form method="POST" action="${duplicateCleanupUrl}" class="inline-form">
              <button type="submit" class="btn btn-ghost">Remove duplicates</button>
            </form>
            <form method="POST" action="${invalidCleanupUrl}" class="inline-form">
              <button type="submit" class="btn btn-ghost">Remove invalid emails</button>
            </form>
          </div>

          <div class="admin-application-list">
            ${interestCards || `<p class="admin-empty">No applications match this filter.</p>`}
          </div>
        </section>
      </div>
    `,
    username,
    role,
  );
}
