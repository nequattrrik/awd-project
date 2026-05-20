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
        <button type="submit">Remove</button>
      </form>
    </li>
  `).join("");

  const modulesRows = modules.map((module) => `
    <tr>
      <td>${escapeHtml(module.title)}</td>
      <td>Year ${module.year_of_study}</td>
      <td>${escapeHtml(module.module_leader)}</td>
      <td>${escapeHtml(module.description)}</td>
      <td class="actions-cell">
        <form method="POST" action="/admin/programmes/${programme.id}/modules/${module.id}/remove" class="inline-form">
          <button type="submit">Unassign</button>
        </form>
      </td>
    </tr>
  `).join("");

  return renderLayout(
    `Academic Setup - ${programme.title}`,
    `
      <section>
        <h1>Academic Setup: ${escapeHtml(programme.title)}</h1>
        <p><strong>Level:</strong> ${escapeHtml(programme.level)}</p>
        ${notice ? `<p class="success">${escapeHtml(notice)}</p>` : ""}
        <p><a href="/admin">Back to dashboard</a></p>
      </section>

      <section class="admin-columns">
        <article>
          <h2>Programme Leaders</h2>
          <form method="POST" action="/admin/programmes/${programme.id}/leaders" class="form-card">
            <label>
              Full name
              <input type="text" name="full_name" required />
            </label>
            <button type="submit">Add leader</button>
          </form>
          <ul class="simple-list">
            ${leadersMarkup || "<li>No leaders assigned yet.</li>"}
          </ul>
        </article>

        <article>
          <h2>Add Module To Programme</h2>
          <form method="POST" action="/admin/programmes/${programme.id}/modules" class="form-card">
            <label>
              Module title
              <input type="text" name="title" required />
            </label>
            <label>
              Description
              <textarea name="description" rows="4" required></textarea>
            </label>
            <label>
              Year of study
              <select name="year_of_study" required>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>
            </label>
            <label>
              Module leader
              <input type="text" name="module_leader" required />
            </label>
            <button type="submit">Add module</button>
          </form>
        </article>
      </section>

      <section>
        <h2>Assigned Modules</h2>
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Year</th>
              <th>Leader</th>
              <th>Description</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${modulesRows || `<tr><td colspan="5">No modules assigned yet.</td></tr>`}
          </tbody>
        </table>
      </section>
    `,
    username,
    role,
  );
}
