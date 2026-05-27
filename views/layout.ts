export function renderLayout(title: string, content: string, username?: string, role?: string) {
  const roleBadge = role === "admin" ? "Administrator" : "Student";
  const roleClass = role === "admin" ? "role-pill role-pill--admin" : "role-pill role-pill--student";

  const guestNav = `
    <a href="/?#catalogue" class="btn btn-ghost">Programmes</a>
    <a href="/login?portal=student" class="btn btn-outline">Student login</a>
    <a href="/register" class="btn btn-primary">Register</a>
    <a href="/login?portal=admin" class="btn btn-admin">Admin login</a>
  `;

  const userNav = `
    <a href="/?#catalogue" class="btn btn-ghost">Programmes</a>
    ${role === "admin" ? `<a href="/admin" class="btn btn-admin">Admin dashboard</a>` : ""}
    ${role === "student" ? `<a href="/my-interests" class="btn btn-outline">My interests</a>` : ""}
    <span class="user-chip">
      <span class="user-chip-name">${username}</span>
      <span class="${roleClass}">${roleBadge}</span>
    </span>
    <a href="/logout" class="btn btn-ghost">Logout</a>
  `;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${title}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap" rel="stylesheet" />
      <link rel="stylesheet" href="/static/style.css" />
    </head>
    <body>
      <a href="#main-content" class="skip-link">Skip to main content</a>
      <header class="site-header">
        <div class="header-inner">
          <a href="/" class="brand" aria-label="Student Course Hub home">
            <span class="brand-mark" aria-hidden="true">SCH</span>
            <span class="brand-text">Student Course Hub</span>
          </a>
          <nav class="nav-actions" aria-label="Primary navigation">
            ${username ? userNav : guestNav}
          </nav>
        </div>
      </header>
      <main id="main-content" class="container">
        ${content}
      </main>
      <footer class="site-footer">
        <p>Student Course Hub — browse programmes, manage interests, and administer courses.</p>
      </footer>
    </body>
    </html>
  `;
}
