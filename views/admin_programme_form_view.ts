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
  return renderLayout(
    pageTitle,
    `
      <section class="form-section">
        <h1>${escapeHtml(pageTitle)}</h1>
        ${error ? `<p class="error">${escapeHtml(error)}</p>` : ""}
        <form method="POST" action="${action}" class="form-card">
          <label>
            Title
            <input type="text" name="title" value="${escapeHtml(programme.title)}" required />
          </label>

          <label>
            Description
            <textarea name="description" rows="5" required>${escapeHtml(programme.description)}</textarea>
          </label>

          <label>
            Level
            <select name="level" required>
              <option value="Undergraduate" ${programme.level === "Undergraduate" ? "selected" : ""}>Undergraduate</option>
              <option value="Postgraduate" ${programme.level === "Postgraduate" ? "selected" : ""}>Postgraduate</option>
            </select>
          </label>

          <label>
            Image URL
            <input type="url" name="image_url" value="${escapeHtml(programme.image_url ?? "")}" />
          </label>

          <label>
            Status
            <select name="published">
              <option value="1" ${programme.published ? "selected" : ""}>Published</option>
              <option value="0" ${!programme.published ? "selected" : ""}>Draft</option>
            </select>
          </label>

          <button type="submit">${escapeHtml(submitLabel)}</button>
        </form>
      </section>
    `,
    username,
    role,
  );
}
