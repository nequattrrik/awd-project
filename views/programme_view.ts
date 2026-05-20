import { escapeHtml } from "../utils/html.ts";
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

export function renderProgrammeView(
  programme: Programme,
  leaders: ProgrammeLeader[],
  modules: ProgrammeModule[],
  message = "",
  username?: string,
  role?: string,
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

        <section class="form-section">
          <h2>Register your interest</h2>
          ${message ? `<p class="success">${message}</p>` : ""}
          <form method="POST" action="/programmes/${programme.id}/interest" class="form-card">
            <label>
              Full name
              <input type="text" name="full_name" required />
            </label>

            <label>
              Email
              <input type="email" name="email" required />
            </label>

            <button type="submit">Register interest</button>
          </form>
        </section>
      </article>
    `,
    username,
    role,
  );
}