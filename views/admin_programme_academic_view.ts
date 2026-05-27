import { escapeHtml } from "../utils/html.ts";
import { renderLayout } from "./layout.ts";

type Programme = {
  id: number;
  title: string;
  level: string;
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
};

export function renderAdminProgrammeAcademicView(
  programme: Programme,
  leaders: ProgrammeLeader[],
  modules: ProgrammeModule[],
  notice = "",
  username?: string,
  role?: string,
) {
  const leadersMarkup = leaders.map((leader) => `
    <li class="admin-list-item">
      <span>${escapeHtml(leader.full_name)}</span>
      <form method="POST" action="/admin/programmes/${programme.id}/leaders/${leader.id}/delete" class="inline-form">
        <button type="submit" class="btn btn-ghost btn-sm">Remove</button>
      </form>
    </li>
  `).join("");

  const moduleCards = modules.map((module) => `
    <article class="admin-module-card">
      <div class="admin-module-card-head">
        <h3>${escapeHtml(module.title)}</h3>
        <span class="level-tag">Year ${module.year_of_study}</span>
      </div>
      <p class="muted"><strong>Leader:</strong> ${escapeHtml(module.module_leader)}</p>
      <p>${escapeHtml(module.description)}</p>
      <form method="POST" action="/admin/programmes/${programme.id}/modules/${module.id}/remove" class="inline-form">
        <button type="submit" class="btn btn-ghost">Unassign from programme</button>
      </form>
    </article>
  `).join("");

  return renderLayout(
    `Academic Setup - ${programme.title}`,
    `
      <div class="admin-page">
        <nav class="admin-breadcrumb" aria-label="Breadcrumb">
          <a href="/admin">Dashboard</a>
          <span aria-hidden="true">/</span>
          <a href="/admin/programmes/${programme.id}/edit">Edit programme</a>
          <span aria-hidden="true">/</span>
          <span>Academic setup</span>
        </nav>

        <header class="admin-page-header admin-page-header--compact">
          <div>
            <span class="level-tag">${escapeHtml(programme.level)}</span>
            <h1>${escapeHtml(programme.title)}</h1>
            <p class="muted">Assign programme leaders and modules shown on the public programme page.</p>
          </div>
          <div class="admin-page-header-actions">
            <a href="/admin#programmes" class="btn btn-ghost">Back to dashboard</a>
            <a href="/admin/programmes/${programme.id}/edit" class="btn btn-outline">Edit details</a>
          </div>
        </header>

        ${notice ? `<p class="notice-banner success">${escapeHtml(notice)}</p>` : ""}

        <div class="admin-columns">
          <section class="admin-panel">
            <h2>Programme leaders</h2>
            <form method="POST" action="/admin/programmes/${programme.id}/leaders" class="form-card auth-form">
              <label>
                <span class="label-text">Full name</span>
                <input type="text" name="full_name" required />
              </label>
              <button type="submit" class="btn btn-admin">Add leader</button>
            </form>
            <ul class="admin-chip-list">
              ${leadersMarkup || `<li class="admin-empty-inline">No leaders assigned yet.</li>`}
            </ul>
          </section>

          <section class="admin-panel">
            <h2>Add module</h2>
            <form method="POST" action="/admin/programmes/${programme.id}/modules" class="form-card auth-form">
              <label>
                <span class="label-text">Module title</span>
                <input type="text" name="title" required />
              </label>
              <label>
                <span class="label-text">Description</span>
                <textarea name="description" rows="3" required></textarea>
              </label>
              <label>
                <span class="label-text">Year of study</span>
                <select name="year_of_study" required>
                  <option value="1">Year 1</option>
                  <option value="2">Year 2</option>
                  <option value="3">Year 3</option>
                  <option value="4">Year 4</option>
                </select>
              </label>
              <label>
                <span class="label-text">Module leader</span>
                <input type="text" name="module_leader" required />
              </label>
              <button type="submit" class="btn btn-admin">Add module</button>
            </form>
          </section>
        </div>

        <section class="admin-panel">
          <div class="admin-panel-head">
            <h2>Assigned modules</h2>
            <p class="muted">${modules.length} module(s) linked to this programme</p>
          </div>
          <div class="admin-module-grid">
            ${moduleCards || `<p class="admin-empty">No modules assigned yet. Add one using the form above.</p>`}
          </div>
        </section>
      </div>
    `,
    username,
    role,
  );
}
