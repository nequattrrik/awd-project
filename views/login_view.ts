import { escapeHtml } from "../utils/html.ts";
import { renderLayout } from "./layout.ts";

export function renderLoginView(
  message = "",
  username = "",
  portal: "student" | "admin" = "student",
) {
  const isAdmin = portal === "admin";

  return renderLayout(
    isAdmin ? "Admin login" : "Student login",
    `
      <section class="auth-page">
        <div class="auth-intro">
          <h1>${isAdmin ? "Administrator sign in" : "Student sign in"}</h1>
          <p class="muted">
            ${
      isAdmin
        ? "Use your administrator account. After login you will be taken to the admin dashboard."
        : "Use your student account to browse programmes and manage your interests."
    }
          </p>
        </div>

        <div class="portal-tabs" role="tablist" aria-label="Login portal">
          <a
            href="/login?portal=student"
            class="portal-tab ${!isAdmin ? "portal-tab--active" : ""}"
            role="tab"
            aria-selected="${!isAdmin}"
          >
            <span class="portal-tab-title">Student</span>
            <span class="portal-tab-desc">Browse &amp; register interest</span>
          </a>
          <a
            href="/login?portal=admin"
            class="portal-tab portal-tab--admin ${isAdmin ? "portal-tab--active" : ""}"
            role="tab"
            aria-selected="${isAdmin}"
          >
            <span class="portal-tab-title">Administrator</span>
            <span class="portal-tab-desc">Manage programmes</span>
          </a>
        </div>

        <div class="form-card auth-card">
          ${message ? `<p class="${message.includes("successful") ? "success" : "error"}">${escapeHtml(message)}</p>` : ""}
          <form method="POST" action="/login" class="auth-form">
            <label>
              <span class="label-text">Username</span>
              <input type="text" name="username" value="${escapeHtml(username)}" autocomplete="username" required />
            </label>

            <label>
              <span class="label-text">Password</span>
              <input type="password" name="password" autocomplete="current-password" required />
            </label>

            <button type="submit" class="btn ${isAdmin ? "btn-admin" : "btn-primary"} btn-block">
              ${isAdmin ? "Sign in as administrator" : "Sign in as student"}
            </button>
          </form>

          ${
      isAdmin
        ? `
          <p class="auth-footnote muted">
            Demo credentials: <code>admin</code> / <code>admin123</code>
          </p>
          <p class="auth-footnote muted">
            Looking to browse courses? <a href="/login?portal=student">Switch to student login</a>
          </p>
        `
        : `
          <p class="auth-footnote muted">
            No account yet? <a href="/register">Create a student account</a>
          </p>
          <p class="auth-footnote muted">
            Staff member? <a href="/login?portal=admin">Switch to admin login</a>
          </p>
        `
    }
        </div>
      </section>
    `,
  );
}
