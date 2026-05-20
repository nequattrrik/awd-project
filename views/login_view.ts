import { escapeHtml } from "../utils/html.ts";
import { renderLayout } from "./layout.ts";

export function renderLoginView(message = "", username = "") {
  return renderLayout(
    "Login",
    `
      <section class="form-section">
        <h1>Portal Login</h1>
        <p class="muted">
          Students and administrators use the same login form. Your account role determines what you can access.
        </p>
        ${message ? `<p class="${message.includes("successful") ? "success" : "error"}">${escapeHtml(message)}</p>` : ""}
        <form method="POST" action="/login" class="form-card">
          <label>
            Username
            <input type="text" name="username" value="${escapeHtml(username)}" required />
          </label>

          <label>
            Password
            <input type="password" name="password" required />
          </label>

          <button type="submit">Login</button>
        </form>
        <p class="muted">No student account yet? <a href="/register">Create one here</a>.</p>
      </section>
    `,
  );
}