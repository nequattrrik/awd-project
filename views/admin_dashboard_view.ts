import { escapeHtml } from "../utils/html.ts";
import { renderLayout } from "./layout.ts";

type Programme = {
  id: number;
  title: string;
  level: string;
  published: number;
};

type Interest = {
  id: number;
  programme_id: number;
  programme_title: string;
  full_name: string;
  email: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
};

export function renderAdminDashboardView(
  programmes: Programme[],
  interests: Interest[],
  selectedProgrammeId?: number,
  selectedStatus?: "pending" | "accepted" | "rejected",
  notice = "",
  username?: string,
  role?: string,
) {
  const querySuffix = [
    selectedProgrammeId ? `programme_id=${selectedProgrammeId}` : "",
    selectedStatus ? `status=${selectedStatus}` : "",
  ].filter(Boolean).join("&");
  const rows = programmes.map((p) => `
    <tr>
      <td>${p.id}</td>
      <td>${escapeHtml(p.title)}</td>
      <td>${escapeHtml(p.level)}</td>
      <td>${p.published ? "Published" : "Draft"}</td>
      <td class="actions-cell">
        <a href="/admin/programmes/${p.id}/edit">Edit</a>
        <a href="/admin/programmes/${p.id}/academic">Academic setup</a>
        <form method="POST" action="/admin/programmes/${p.id}/toggle-publish" class="inline-form">
          <button type="submit">${p.published ? "Unpublish" : "Publish"}</button>
        </form>
        <form method="POST" action="/admin/programmes/${p.id}/delete" class="inline-form">
          <button type="submit">Delete</button>
        </form>
      </td>
    </tr>
  `).join("");
  const interestRows = interests.map((i) => `
    <tr>
      <td>${i.id}</td>
      <td>${escapeHtml(i.programme_title)}</td>
      <td>${escapeHtml(i.full_name)}</td>
      <td>${escapeHtml(i.email)}</td>
      <td><span class="status-pill status-${escapeHtml(i.status)}">${escapeHtml(i.status)}</span></td>
      <td>${escapeHtml(i.created_at)}</td>
      <td class="actions-cell">
        ${
    i.status !== "accepted"
      ? `
        <form method="POST" action="/admin/interests/${i.id}/status${querySuffix ? `?${querySuffix}` : ""}" class="inline-form">
          <input type="hidden" name="status" value="accepted" />
          <button type="submit">Accept</button>
        </form>
      `
      : ""
  }
        ${
    i.status !== "rejected"
      ? `
        <form method="POST" action="/admin/interests/${i.id}/status${querySuffix ? `?${querySuffix}` : ""}" class="inline-form">
          <input type="hidden" name="status" value="rejected" />
          <button type="submit">Reject</button>
        </form>
      `
      : ""
  }
        <form method="POST" action="/admin/interests/${i.id}/delete${querySuffix ? `?${querySuffix}` : ""}" class="inline-form">
          <button type="submit">Delete</button>
        </form>
      </td>
    </tr>
  `).join("");
  const programmeOptions = programmes.map((p) => `
    <option value="${p.id}" ${selectedProgrammeId === p.id ? "selected" : ""}>${escapeHtml(p.title)}</option>
  `).join("");
  const csvUrl = selectedProgrammeId
    ? `/admin/interests/export.csv?${querySuffix}`
    : querySuffix
    ? `/admin/interests/export.csv?${querySuffix}`
    : "/admin/interests/export.csv";
  const duplicateCleanupUrl = querySuffix
    ? `/admin/interests/cleanup-duplicates?${querySuffix}`
    : "/admin/interests/cleanup-duplicates";
  const invalidCleanupUrl = querySuffix
    ? `/admin/interests/cleanup-invalid?${querySuffix}`
    : "/admin/interests/cleanup-invalid";

  return renderLayout(
    "Admin Dashboard",
    `
      <section>
        <h1>Admin Dashboard</h1>
        <p>Manage programmes and mailing list data.</p>
        <p><a href="/admin/programmes/new">+ Add new programme</a></p>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Level</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${rows || `<tr><td colspan="5">No programmes found.</td></tr>`}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Student Interest Registrations</h2>
        <p>Mailing list entries collected from programme pages.</p>
        ${notice ? `<p class="success">${escapeHtml(notice)}</p>` : ""}

        <form method="GET" action="/admin" class="admin-filter">
          <label>
            Filter by programme
            <select name="programme_id">
              <option value="">All programmes</option>
              ${programmeOptions}
            </select>
          </label>
          <label>
            Status
            <select name="status">
              <option value="" ${!selectedStatus ? "selected" : ""}>All statuses</option>
              <option value="pending" ${selectedStatus === "pending" ? "selected" : ""}>Pending</option>
              <option value="accepted" ${selectedStatus === "accepted" ? "selected" : ""}>Accepted</option>
              <option value="rejected" ${selectedStatus === "rejected" ? "selected" : ""}>Rejected</option>
            </select>
          </label>
          <button type="submit">Apply filter</button>
          <a href="/admin">Reset</a>
          <a href="${csvUrl}">Export CSV</a>
        </form>
        <div class="admin-batch-actions">
          <form method="POST" action="${duplicateCleanupUrl}" class="inline-form">
            <button type="submit">Remove duplicates</button>
          </form>
          <form method="POST" action="${invalidCleanupUrl}" class="inline-form">
            <button type="submit">Remove invalid emails</button>
          </form>
        </div>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Programme</th>
              <th>Full name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${interestRows || `<tr><td colspan="7">No interests found.</td></tr>`}
          </tbody>
        </table>
      </section>
    `,
    username,
    role,
  );
}