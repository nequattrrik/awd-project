import { escapeHtml } from "../utils/html.ts";
import { renderLayout } from "./layout.ts";

export function renderRegisterView(error = "", username = "") {
  return renderLayout(
    "Student Registration",
    `
      <section class="form-section">
        <h1>Student Registration</h1>
        <p class="muted">
          Create a student account to manage your interests and receive programme updates.
        </p>
        ${error ? `<p class="error">${escapeHtml(error)}</p>` : ""}
        <form method="POST" action="/register" class="form-card">
          <label>
            Username
            <input type="text" name="username" value="${escapeHtml(username)}" required />
          </label>

          <label>
            Password
            <input type="password" name="password" minlength="6" required />
          </label>

          <label>
            Confirm password
            <input type="password" name="confirm_password" minlength="6" required />
          </label>

          <button type="submit">Create student account</button>
        </form>
        <p class="muted">Already registered? <a href="/login">Go to login</a>.</p>
      </section>
    `,
  );
}
