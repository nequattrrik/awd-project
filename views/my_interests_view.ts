import { escapeHtml } from "../utils/html.ts";
import {
  getStatusLabel,
  getStatusMessage,
  getStatusNextStep,
  type InterestStatus,
} from "../utils/interest_status.ts";
import { renderLayout } from "./layout.ts";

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

function renderStatsSummary(stats: InterestStats) {
  if (stats.total === 0) {
    return `
      <div class="interest-empty">
        <p>You have not registered interest in any programme yet.</p>
        <a href="/?#catalogue" class="btn btn-primary">Browse programmes</a>
      </div>
    `;
  }

  return `
    <div class="interest-stats">
      <div class="interest-stat interest-stat--pending">
        <span class="interest-stat-value">${stats.pending}</span>
        <span class="interest-stat-label">Under review</span>
      </div>
      <div class="interest-stat interest-stat--accepted">
        <span class="interest-stat-value">${stats.accepted}</span>
        <span class="interest-stat-label">Accepted</span>
      </div>
      <div class="interest-stat interest-stat--rejected">
        <span class="interest-stat-value">${stats.rejected}</span>
        <span class="interest-stat-label">Declined</span>
      </div>
    </div>
  `;
}

function renderInterestCard(interest: Interest) {
  const canWithdraw = interest.status === "pending";

  return `
    <article class="interest-card interest-card--${escapeHtml(interest.status)}">
      <header class="interest-card-header">
        <div>
          <h2><a href="/programmes/${interest.programme_id}">${escapeHtml(interest.programme_title)}</a></h2>
          <p class="muted">Submitted ${escapeHtml(interest.created_at)}</p>
        </div>
        <span class="status-pill status-${escapeHtml(interest.status)}">${escapeHtml(getStatusLabel(interest.status))}</span>
      </header>

      <div class="interest-status-panel">
        <p class="interest-status-message">${escapeHtml(getStatusMessage(interest.status))}</p>
        <p class="interest-next-step"><strong>What to do next:</strong> ${escapeHtml(getStatusNextStep(interest.status))}</p>
      </div>

      <dl class="interest-meta">
        <div><dt>Name</dt><dd>${escapeHtml(interest.full_name)}</dd></div>
        <div><dt>Email</dt><dd>${escapeHtml(interest.email)}</dd></div>
      </dl>

      <div class="interest-card-actions">
        <a href="/programmes/${interest.programme_id}" class="btn btn-outline">View programme</a>
        ${
    canWithdraw
      ? `
          <form method="POST" action="/my-interests/${interest.id}/withdraw" class="inline-form">
            <button type="submit" class="btn btn-ghost">Withdraw application</button>
          </form>
        `
      : interest.status === "rejected"
      ? `<a href="/?#catalogue" class="btn btn-primary">Browse other programmes</a>`
      : ""
  }
      </div>
    </article>
  `;
}

export function renderMyInterestsView(
  interests: Interest[],
  stats: InterestStats,
  notice = "",
  username?: string,
  role?: string,
) {
  const cards = interests.map(renderInterestCard).join("");

  return renderLayout(
    "My Interests",
    `
      <section class="my-interests-page">
        <header class="page-intro">
          <h1>My programme applications</h1>
          <p class="muted">Track each interest you submitted and see the outcome after our team reviews it.</p>
        </header>

        ${notice ? `<p class="notice-banner success">${escapeHtml(notice)}</p>` : ""}

        ${renderStatsSummary(stats)}

        <div class="interest-list">
          ${cards || ""}
        </div>
      </section>
    `,
    username,
    role,
  );
}
