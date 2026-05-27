import { db } from "./db.ts";

export function createInterest(
  programmeId: number,
  fullName: string,
  email: string,
  userId?: number,
) {
  if (userId) {
    db.prepare(
      "INSERT INTO interests (programme_id, full_name, email, user_id) VALUES (?, ?, ?, ?)",
    ).run(programmeId, fullName, email, userId);
    return;
  }

  db.prepare(
    "INSERT INTO interests (programme_id, full_name, email) VALUES (?, ?, ?)",
  ).run(programmeId, fullName, email);
}

export type InterestRecord = {
  id: number;
  programme_id: number;
  programme_title: string;
  full_name: string;
  email: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
};

export function getInterests(
  programmeId?: number,
  status?: "pending" | "accepted" | "rejected",
): InterestRecord[] {
  if (programmeId && status) {
    return db.prepare(
      `SELECT i.id, i.programme_id, p.title AS programme_title, i.full_name, i.email, i.status, i.created_at
       FROM interests i
       JOIN programmes p ON p.id = i.programme_id
       WHERE i.programme_id = ? AND i.status = ?
       ORDER BY i.created_at DESC, i.id DESC`,
    ).all(programmeId, status) as InterestRecord[];
  }

  if (programmeId) {
    return db.prepare(
      `SELECT i.id, i.programme_id, p.title AS programme_title, i.full_name, i.email, i.status, i.created_at
       FROM interests i
       JOIN programmes p ON p.id = i.programme_id
       WHERE i.programme_id = ?
       ORDER BY i.created_at DESC, i.id DESC`,
    ).all(programmeId) as InterestRecord[];
  }

  if (status) {
    return db.prepare(
      `SELECT i.id, i.programme_id, p.title AS programme_title, i.full_name, i.email, i.status, i.created_at
       FROM interests i
       JOIN programmes p ON p.id = i.programme_id
       WHERE i.status = ?
       ORDER BY i.created_at DESC, i.id DESC`,
    ).all(status) as InterestRecord[];
  }

  return db.prepare(
    `SELECT i.id, i.programme_id, p.title AS programme_title, i.full_name, i.email, i.status, i.created_at
     FROM interests i
     JOIN programmes p ON p.id = i.programme_id
     ORDER BY i.created_at DESC, i.id DESC`,
  ).all() as InterestRecord[];
}

export function getInterestById(id: number): InterestRecord | null {
  const result = db.prepare(
    `SELECT i.id, i.programme_id, p.title AS programme_title, i.full_name, i.email, i.status, i.created_at
     FROM interests i
     JOIN programmes p ON p.id = i.programme_id
     WHERE i.id = ?`,
  ).get(id) as InterestRecord | undefined;

  return result ?? null;
}

export function deleteInterest(id: number) {
  db.prepare("DELETE FROM interests WHERE id = ?").run(id);
}

export function getInterestsByUserId(userId: number): InterestRecord[] {
  return db.prepare(
    `SELECT i.id, i.programme_id, p.title AS programme_title, i.full_name, i.email, i.status, i.created_at
     FROM interests i
     JOIN programmes p ON p.id = i.programme_id
     WHERE i.user_id = ?
     ORDER BY i.created_at DESC, i.id DESC`,
  ).all(userId) as InterestRecord[];
}

export function getInterestByUserAndProgramme(
  userId: number,
  programmeId: number,
): InterestRecord | null {
  const result = db.prepare(
    `SELECT i.id, i.programme_id, p.title AS programme_title, i.full_name, i.email, i.status, i.created_at
     FROM interests i
     JOIN programmes p ON p.id = i.programme_id
     WHERE i.user_id = ? AND i.programme_id = ?
     ORDER BY i.id DESC
     LIMIT 1`,
  ).get(userId, programmeId) as InterestRecord | undefined;

  return result ?? null;
}

export function getInterestStats(programmeId?: number) {
  const rows = (programmeId
    ? db.prepare(
      `SELECT status, COUNT(*) AS count FROM interests WHERE programme_id = ? GROUP BY status`,
    ).all(programmeId)
    : db.prepare(
      `SELECT status, COUNT(*) AS count FROM interests GROUP BY status`,
    ).all()) as { status: InterestRecord["status"]; count: number }[];

  const stats = { pending: 0, accepted: 0, rejected: 0, total: 0 };
  for (const row of rows) {
    stats[row.status] = row.count;
    stats.total += row.count;
  }
  return stats;
}

export function getInterestStatsByUserId(userId: number) {
  const rows = db.prepare(
    `SELECT status, COUNT(*) AS count
     FROM interests
     WHERE user_id = ?
     GROUP BY status`,
  ).all(userId) as { status: InterestRecord["status"]; count: number }[];

  const stats = { pending: 0, accepted: 0, rejected: 0, total: 0 };
  for (const row of rows) {
    stats[row.status] = row.count;
    stats.total += row.count;
  }
  return stats;
}

export function resetRejectedInterest(
  id: number,
  userId: number,
  fullName: string,
  email: string,
): number {
  return db.prepare(
    `UPDATE interests
     SET full_name = ?, email = ?, status = 'pending'
     WHERE id = ? AND user_id = ? AND status = 'rejected'`,
  ).run(fullName, email, id, userId);
}

export function deleteInterestByUser(id: number, userId: number): number {
  return db.prepare("DELETE FROM interests WHERE id = ? AND user_id = ?").run(
    id,
    userId,
  );
}

export function removeDuplicateInterests(programmeId?: number): number {
  const rows = db.prepare(
    `SELECT id, programme_id, email
     FROM interests
     ${programmeId ? "WHERE programme_id = ?" : ""}
     ORDER BY id DESC`,
  ).all(...(programmeId ? [programmeId] : [])) as Array<{
    id: number;
    programme_id: number;
    email: string;
  }>;

  const seen = new Set<string>();
  const duplicateIds: number[] = [];

  for (const row of rows) {
    const key = `${row.programme_id}:${row.email.trim().toLowerCase()}`;
    if (seen.has(key)) {
      duplicateIds.push(row.id);
      continue;
    }
    seen.add(key);
  }

  const removeStmt = db.prepare("DELETE FROM interests WHERE id = ?");
  for (const id of duplicateIds) {
    removeStmt.run(id);
  }

  return duplicateIds.length;
}

export function removeInvalidEmailInterests(programmeId?: number): number {
  const rows = db.prepare(
    `SELECT id, email
     FROM interests
     ${programmeId ? "WHERE programme_id = ?" : ""}
     ORDER BY id DESC`,
  ).all(...(programmeId ? [programmeId] : [])) as Array<{
    id: number;
    email: string;
  }>;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const invalidIds = rows
    .filter((row) => !emailRegex.test(row.email.trim()))
    .map((row) => row.id);

  const removeStmt = db.prepare("DELETE FROM interests WHERE id = ?");
  for (const id of invalidIds) {
    removeStmt.run(id);
  }

  return invalidIds.length;
}

export function setInterestStatus(
  id: number,
  status: "pending" | "accepted" | "rejected",
): number {
  return db.prepare("UPDATE interests SET status = ? WHERE id = ?").run(status, id);
}