import { db } from "./db.ts";

export type Programme = {
  id: number;
  title: string;
  description: string;
  level: "Undergraduate" | "Postgraduate";
  image_url?: string | null;
  published: number;
};

export function getPublishedProgrammes(): Programme[] {
  return db.prepare(
    "SELECT id, title, description, level, image_url, published FROM programmes WHERE published = 1 ORDER BY id DESC",
  ).all() as Programme[];
}

export function searchPublishedProgrammes(
  keyword = "",
  level: "Undergraduate" | "Postgraduate" | "",
): Programme[] {
  const trimmedKeyword = keyword.trim();

  ///
  if (trimmedKeyword && level) {
    return db.prepare(
      `SELECT id, title, description, level, image_url, published
       FROM programmes
       WHERE published = 1
         AND level = ?
         AND (title LIKE ? OR description LIKE ?)
       ORDER BY id DESC`,
    ).all(level, `%${trimmedKeyword}%`, `%${trimmedKeyword}%`) as Programme[];
  }
  ///

  if (trimmedKeyword) {
    return db.prepare(
      `SELECT id, title, description, level, image_url, published
       FROM programmes
       WHERE published = 1
         AND (title LIKE ? OR description LIKE ?)
       ORDER BY id DESC`,
    ).all(`%${trimmedKeyword}%`, `%${trimmedKeyword}%`) as Programme[];
  }

  if (level) {
    return db.prepare(
      `SELECT id, title, description, level, image_url, published
       FROM programmes
       WHERE published = 1
         AND level = ?
       ORDER BY id DESC`,
    ).all(level) as Programme[];
  }

  return getPublishedProgrammes();
}

export function getAllProgrammes(): Programme[] {
  return db.prepare(
    "SELECT id, title, description, level, image_url, published FROM programmes ORDER BY id DESC",
  ).all() as Programme[];
}

export function getProgrammeById(id: number): Programme | null {
  const result = db.prepare(
    "SELECT id, title, description, level, image_url, published FROM programmes WHERE id = ?",
  ).get(id) as Programme | undefined;

  return result ?? null;
}

export function getProgrammeByTitle(title: string): Programme | null {
  const result = db.prepare(
    "SELECT id, title, description, level, image_url, published FROM programmes WHERE title = ?",
  ).get(title) as Programme | undefined;

  return result ?? null;
}

export function createProgramme(
  title: string,
  description: string,
  level: "Undergraduate" | "Postgraduate",
  imageUrl: string,
  published = 1,
) {
  db.prepare(
    "INSERT INTO programmes (title, description, level, image_url, published) VALUES (?, ?, ?, ?, ?)",
  ).run(title, description, level, imageUrl, published);
}

export function updateProgramme(
  id: number,
  title: string,
  description: string,
  level: "Undergraduate" | "Postgraduate",
  imageUrl: string,
) {
  db.prepare(
    "UPDATE programmes SET title = ?, description = ?, level = ?, image_url = ? WHERE id = ?",
  ).run(title, description, level, imageUrl, id);
}

export function deleteProgramme(id: number) {
  db.prepare("DELETE FROM programme_leaders WHERE programme_id = ?").run(id);
  db.prepare("DELETE FROM programme_modules WHERE programme_id = ?").run(id);
  db.prepare("DELETE FROM interests WHERE programme_id = ?").run(id);
  db.prepare("DELETE FROM programmes WHERE id = ?").run(id);
}

/** Keep the oldest row per title; remove extras from repeated seed runs. */
export function removeDuplicateProgrammes(): number {
  const duplicateIds = db.prepare(
    `SELECT id FROM programmes
     WHERE id NOT IN (SELECT MIN(id) FROM programmes GROUP BY title)`,
  ).all() as { id: number }[];

  for (const { id } of duplicateIds) {
    deleteProgramme(id);
  }

  return duplicateIds.length;
}

export function setProgrammePublished(id: number, published: number) {
  db.prepare("UPDATE programmes SET published = ? WHERE id = ?").run(
    published,
    id,
  );
}