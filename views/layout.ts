export function renderLayout(title: string, content: string, username?: string, role?: string) {
    const roleBadge = role === "admin" ? "Administrator" : "Student";
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${title}</title>
      <link rel="stylesheet" href="/static/style.css" />
    </head>
    <body>
      <a href="#main-content" class="skip-link">Skip to main content</a>
      <header class="site-header">
        <nav class="nav" aria-label="Primary navigation">
          <a href="/">Programmes</a>
          ${
            username
              ? `
                <span class="user-info">
                  Signed in as <strong>${username}</strong>
                  <span class="role-pill">${roleBadge}</span>
                </span>
                ${role === "admin" ? `<a href="/admin">Admin Dashboard</a>` : ""}
                ${role === "student" ? `<a href="/my-interests">My Interests</a>` : ""}
                <a href="/logout">Logout</a>
              `
              : `
                <a href="/login">Login</a>
                <a href="/register">Student Registration</a>
              `
          }
        </nav>
      </header>
      <main id="main-content" class="container">
        ${content}
      </main>
    </body>
    </html>
    `;
  }