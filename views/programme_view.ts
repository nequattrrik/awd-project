import { escapeHtml } from "../utils/html.ts";
import {
  getStatusLabel,
  getStatusMessage,
  getStatusNextStep,
  type InterestStatus,
} from "../utils/interest_status.ts";
import { renderLayout } from "./layout.ts";

type Programme = {
  id: number;
  title: string;
  description: string;
  level: string;
  image_url?: string | null;
};

type ProgrammeLeader = {
  id: number;
  full_name: string;
};

type ProgrammeModule = {
  id: number;
  title: string;
  description: string;
  year_of_study: number;
  module_leader: string;
  shared_programme_count: number;
};

type ExistingInterest = {
  status: InterestStatus;
  full_name: string;
  email: string;
  created_at: string;
};

function renderInterestSection(
  programmeId: number,
  message: string,
  existingInterest: ExistingInterest | null,
  isStudent: boolean,
) {
  if (existingInterest && existingInterest.status !== "rejected") {
    const status = existingInterest.status;
    return `
      <section class="form-section" id="register-interest">
        <h2>Your application</h2>
        ${message ? `<p class="${message.includes("successfully") || message.includes("updated") ? "success" : "error"}">${escapeHtml(message)}</p>` : ""}
        <div class="interest-status-panel interest-status-panel--page interest-card--${escapeHtml(status)}">
          <div class="interest-card-header">
            <span class="status-pill status-${escapeHtml(status)}">${escapeHtml(getStatusLabel(status))}</span>
            <span class="muted">Submitted ${escapeHtml(existingInterest.created_at)}</span>
          </div>
          <p class="interest-status-message">${escapeHtml(getStatusMessage(status))}</p>
          <p class="interest-next-step"><strong>Next step:</strong> ${escapeHtml(getStatusNextStep(status))}</p>
          <div class="interest-card-actions">
            <a href="/my-interests" class="btn btn-primary">Go to My Interests</a>
            ${
      status === "pending"
        ? `<a href="/my-interests" class="btn btn-ghost">Withdraw application</a>`
        : ""
    }
          </div>
        </div>
      </section>
    `;
  }

  const reapplyNote = existingInterest?.status === "rejected"
    ? `
      <div class="interest-status-panel interest-status-panel--page interest-card--rejected">
        <span class="status-pill status-rejected">${escapeHtml(getStatusLabel("rejected"))}</span>
        <p class="interest-status-message">${escapeHtml(getStatusMessage("rejected"))}</p>
        <p class="interest-next-step">You may submit a new application below if you would like to be considered again.</p>
      </div>
    `
    : "";

  const loginHint = !isStudent
    ? `<p class="muted">Sign in as a <a href="/login?portal=student">student</a> to track your application status on My Interests.</p>`
    : "";

  return `
    <section class="form-section" id="register-interest">
      <h2>Register your interest</h2>
      ${message ? `<p class="${message.includes("successfully") || message.includes("updated") ? "success" : "error"}">${escapeHtml(message)}</p>` : ""}
      ${reapplyNote}
      ${loginHint}
      <form method="POST" action="/programmes/${programmeId}/interest" class="form-card auth-form">
        <label>
          <span class="label-text">Full name</span>
          <input
            type="text"
            name="full_name"
            value="${escapeHtml(existingInterest?.full_name ?? "")}"
            required
          />
        </label>

        <label>
          <span class="label-text">Email</span>
          <input
            type="email"
            name="email"
            value="${escapeHtml(existingInterest?.email ?? "")}"
            required
          />
        </label>

        <button type="submit" class="btn btn-primary btn-block">
          ${existingInterest?.status === "rejected" ? "Submit new application" : "Register interest"}
        </button>
      </form>
    </section>
  `;
}

export function renderProgrammeView(
  programme: Programme,
  leaders: ProgrammeLeader[],
  modules: ProgrammeModule[],
  message = "",
  username?: string,
  role?: string,
  existingInterest: ExistingInterest | null = null,
) {
  const leadersMarkup = leaders.length
    ? `<ul class="simple-list">${
      leaders.map((leader) => `<li>${escapeHtml(leader.full_name)}</li>`).join("")
    }</ul>`
    : "<p>No programme leaders listed yet.</p>";

  const years = [1, 2, 3, 4];
  const modulesByYear = years.map((year) => {
    const yearModules = modules.filter((module) => module.year_of_study === year);
    if (yearModules.length === 0) {
      return "";
    }

    const list = yearModules.map((module) => `
      <article class="module-card">
        <h3>${escapeHtml(module.title)}</h3>
        <p>${escapeHtml(module.description)}</p>
        <p><strong>Module leader:</strong> ${escapeHtml(module.module_leader)}</p>
        ${
      module.shared_programme_count > 1
        ? `<p class="muted"><strong>Shared module:</strong> also appears in ${module.shared_programme_count - 1} other programme(s).</p>`
        : ""
    }
      </article>
    `).join("");

    return `
      <section>
        <h3>Year ${year}</h3>
        <div class="module-grid">
          ${list}
        </div>
      </section>
    `;
  }).join("");

  return renderLayout(
    programme.title,
    `
      <article class="programme-detail">
        <h1>${escapeHtml(programme.title)}</h1>
        <p><strong>Level:</strong> ${escapeHtml(programme.level)}</p>
        ${programme.image_url ? `<img src="${escapeHtml(programme.image_url)}" alt="${escapeHtml(programme.title)}" class="detail-img" />` : ""}
        <p>${escapeHtml(programme.description)}</p>

        <section>
          <h2>Programme leaders</h2>
          ${leadersMarkup}
        </section>

        <section>
          <h2>Modules by year</h2>
          ${modulesByYear || "<p>No modules assigned to this programme yet.</p>"}
        </section>

        ${renderInterestSection(programme.id, message, existingInterest, role === "student")}
      </article>
    `,
    username,
    role,
  );
}
