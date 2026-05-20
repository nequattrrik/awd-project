import { escapeHtml } from "../utils/html.ts";
import { renderLayout } from "./layout.ts";

type Interest = {
  id: number;
  programme_title: string;
  full_name: string;
  email: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
};

export function renderMyInterestsView(
  interests: Interest[],
  notice = "",
  username?: string,
  role?: string,
) {
  const rows = interests.map((interest) => `
    <tr>
      <td>${escapeHtml(interest.programme_title)}</td>
      <td>${escapeHtml(interest.full_name)}</td>
      <td>${escapeHtml(interest.email)}</td>
      <td><span class="status-pill status-${escapeHtml(interest.status)}">${escapeHtml(interest.status)}</span></td>
      <td>${escapeHtml(interest.created_at)}</td>
      <td class="actions-cell">
        <form method="POST" action="/my-interests/${interest.id}/withdraw" class="inline-form">
          <button type="submit">Withdraw</button>
        </form>
      </td>
    </tr>
  `).join("");

  return renderLayout(
    "My Interests",
    `
      <section>
        <h1>My Interests</h1>
        <p>Manage programmes you have registered interest in.</p>
        ${notice ? `<p class="success">${escapeHtml(notice)}</p>` : ""}

        <table>
          <thead>
            <tr>
              <th>Programme</th>
              <th>Full name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Created</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${rows || `<tr><td colspan="6">No interests registered yet.</td></tr>`}
          </tbody>
        </table>
      </section>
    `,
    username,
    role,
  );
}
