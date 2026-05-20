import { db } from "./db.ts";

export type User = {
  id: number;
  username: string;
  password_hash: string;
  role: "admin" | "student";
};

export function findUserByUsername(username: string): User | null {
  const result = db.prepare(
    "SELECT id, username, password_hash, role FROM users WHERE username = ?",
  ).get(username) as User | undefined;

  return result ?? null;
}

export function createUser(username: string, passwordHash: string, role: "admin" | "student") {
  db.prepare(
    "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
  ).run(username, passwordHash, role);
}