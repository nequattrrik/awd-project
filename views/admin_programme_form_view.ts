import { escapeHtml } from "../utils/html.ts";
import { renderLayout } from "./layout.ts";

type ProgrammeFormData = {
  id?: number;
  title: string;
  description: string;
  level: "Undergraduate" | "Postgraduate";
  image_url?: string | null;
  published: number;
};

export function renderAdminProgrammeFormView(
  pageTitle: string,
  action: string,
  submitLabel: string,
  programme: ProgrammeFormData,
  error = "",
  username?: string,
  role?: string,
) {
  const academicLink = programme.id
    ? `<a href="/admin/programmes/${programme.id}/academic" class="btn btn-outline">Academic setup</a>`
    : "";

  return renderLayout(
    pageTitle,
    `
      <div class="admin-page admin-page--narrow">
        <nav class="admin-breadcrumb" aria-label="Breadcrumb">
          <a href="/admin">Dashboard</a>
          <span aria-hidden="true">/</span>
          <span>${escapeHtml(pageTitle)}</span>
        </nav>

        <header class="admin-page-header admin-page-header--compact">
          <div>
            <h1>${escapeHtml(pageTitle)}</h1>
            <p class="muted">Add or update programme details shown on the public catalogue.</p>
          </div>
          <div class="admin-page-header-actions">
            <a href="/admin#programmes" class="btn btn-ghost">Back to dashboard</a>
            ${academicLink}
          </div>
        </header>

        <div class="form-card auth-card">
          ${error ? `<p class="error">${escapeHtml(error)}</p>` : ""}
          <form method="POST" action="${action}" class="auth-form">
            <label>
              <span class="label-text">Title</span>
              <input type="text" name="title" value="${escapeHtml(programme.title)}" required />
            </label>

            <label>
              <span class="label-text">Description</span>
              <textarea name="description" rows="5" required>${escapeHtml(programme.description)}</textarea>
            </label>

            <label>
              <span class="label-text">Level</span>
              <select name="level" required>
                <option value="Undergraduate" ${programme.level === "Undergraduate" ? "selected" : ""}>Undergraduate</option>
                <option value="Postgraduate" ${programme.level === "Postgraduate" ? "selected" : ""}>Postgraduate</option>
              </select>
            </label>

            <label>
              <span class="label-text">Image URL</span>
              <input type="url" name="image_url" value="${escapeHtml(programme.image_url ?? "")}" placeholder="https://..." />
            </label>

            <label>
              <span class="label-text">Visibility</span>
              <select name="published">
                <option value="1" ${programme.published ? "selected" : ""}>Published — visible on site</option>
                <option value="0" ${!programme.published ? "selected" : ""}>Draft — hidden from students</option>
              </select>
            </label>

            <button type="submit" class="btn btn-admin btn-block">${escapeHtml(submitLabel)}</button>
          </form>
        </div>
      </div>
    `,
    username,
    role,
  );
}
