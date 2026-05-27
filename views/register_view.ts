import { escapeHtml } from "../utils/html.ts";
import { renderLayout } from "./layout.ts";

export function renderRegisterView(error = "", username = "") {
  return renderLayout(
    "Student Registration",
    `
      <section class="auth-page">
        <div class="auth-intro">
          <h1>Create student account</h1>
          <p class="muted">
            Register to browse programmes and manage your course interests.
          </p>
        </div>

        <div class="portal-tabs" role="tablist" aria-label="Account type">
          <span class="portal-tab portal-tab--active" role="tab" aria-selected="true">
            <span class="portal-tab-title">Student</span>
            <span class="portal-tab-desc">New account registration</span>
          </span>
          <a href="/login?portal=admin" class="portal-tab portal-tab--admin" role="tab">
            <span class="portal-tab-title">Administrator</span>
            <span class="portal-tab-desc">Existing staff login</span>
          </a>
        </div>

        <div class="form-card auth-card">
          ${error ? `<p class="error">${escapeHtml(error)}</p>` : ""}
          <form method="POST" action="/register" class="auth-form">
            <label>
              <span class="label-text">Username</span>
              <input type="text" name="username" value="${escapeHtml(username)}" autocomplete="username" required />
            </label>

            <label>
              <span class="label-text">Password</span>
              <input type="password" name="password" minlength="6" autocomplete="new-password" required />
            </label>

            <label>
              <span class="label-text">Confirm password</span>
              <input type="password" name="confirm_password" minlength="6" autocomplete="new-password" required />
            </label>

            <button type="submit" class="btn btn-primary btn-block">Create student account</button>
          </form>
          <p class="auth-footnote muted">Already registered? <a href="/login?portal=student">Sign in here</a>.</p>
        </div>
      </section>
    `,
  );
}
