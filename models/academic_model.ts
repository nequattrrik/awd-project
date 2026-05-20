import { db } from "./db.ts";

export type ProgrammeLeader = {
  id: number;
  full_name: string;
};

export type ProgrammeModule = {
  id: number;
  title: string;
  description: string;
  year_of_study: number;
  module_leader: string;
  shared_programme_count: number;
};

export function addProgrammeLeader(programmeId: number, fullName: string) {
  db.prepare(
    "INSERT OR IGNORE INTO programme_leaders (programme_id, full_name) VALUES (?, ?)",
  ).run(programmeId, fullName);
}

export function getProgrammeLeaders(programmeId: number): ProgrammeLeader[] {
  return db.prepare(
    "SELECT id, full_name FROM programme_leaders WHERE programme_id = ? ORDER BY full_name ASC",
  ).all(programmeId) as ProgrammeLeader[];
}

export function removeProgrammeLeader(id: number, programmeId: number) {
  db.prepare(
    "DELETE FROM programme_leaders WHERE id = ? AND programme_id = ?",
  ).run(id, programmeId);
}

export function createModule(
  title: string,
  description: string,
  yearOfStudy: number,
  moduleLeader: string,
) {
  const rowId = db.prepare(
    "INSERT INTO modules (title, description, year_of_study, module_leader) VALUES (?, ?, ?, ?)",
  ).run(title, description, yearOfStudy, moduleLeader);

  return Number(rowId);
}

export function assignModuleToProgramme(programmeId: number, moduleId: number) {
  db.prepare(
    "INSERT OR IGNORE INTO programme_modules (programme_id, module_id) VALUES (?, ?)",
  ).run(programmeId, moduleId);
}

export function unassignModuleFromProgramme(programmeId: number, moduleId: number) {
  db.prepare(
    "DELETE FROM programme_modules WHERE programme_id = ? AND module_id = ?",
  ).run(programmeId, moduleId);
}

export function getProgrammeModules(programmeId: number): ProgrammeModule[] {
  return db.prepare(
    `SELECT
       m.id,
       m.title,
       m.description,
       m.year_of_study,
       m.module_leader,
       (
         SELECT COUNT(*)
         FROM programme_modules pm2
         WHERE pm2.module_id = m.id
       ) AS shared_programme_count
     FROM modules m
     JOIN programme_modules pm ON pm.module_id = m.id
     WHERE pm.programme_id = ?
     ORDER BY m.year_of_study ASC, m.title ASC`,
  ).all(programmeId) as ProgrammeModule[];
}
