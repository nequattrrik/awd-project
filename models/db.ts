import { Database } from "@db/sqlite";

export const db = new Database("student_course_hub.db");

export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin', 'student'))
    );

    CREATE TABLE IF NOT EXISTS programmes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      level TEXT NOT NULL CHECK(level IN ('Undergraduate', 'Postgraduate')),
      image_url TEXT,
      published INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS interests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      programme_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(programme_id) REFERENCES programmes(id)
    );

    CREATE TABLE IF NOT EXISTS programme_leaders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      programme_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      UNIQUE(programme_id, full_name),
      FOREIGN KEY(programme_id) REFERENCES programmes(id)
    );

    CREATE TABLE IF NOT EXISTS modules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      year_of_study INTEGER NOT NULL CHECK(year_of_study IN (1, 2, 3, 4)),
      module_leader TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS programme_modules (
      programme_id INTEGER NOT NULL,
      module_id INTEGER NOT NULL,
      PRIMARY KEY(programme_id, module_id),
      FOREIGN KEY(programme_id) REFERENCES programmes(id),
      FOREIGN KEY(module_id) REFERENCES modules(id)
    );
  `);

  // Lightweight migration for older local databases.
  try {
    db.exec("ALTER TABLE interests ADD COLUMN user_id INTEGER");
  } catch {
    // column already exists
  }

  try {
    db.exec(
      "ALTER TABLE interests ADD COLUMN status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected'))",
    );
  } catch {
    // column already exists
  }
}