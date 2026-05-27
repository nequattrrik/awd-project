import { DEMO_PROGRAMMES } from "../data/demo_programmes.ts";
import {
  addProgrammeLeader,
  assignModuleToProgramme,
  createModule,
  getProgrammeModules,
} from "../models/academic_model.ts";
import {
  createProgramme,
  getProgrammeByTitle,
  removeDuplicateProgrammes,
} from "../models/programme_model.ts";
import { createUser, findUserByUsername } from "../models/user_model.ts";
import bcrypt from "bcrypt";

export function seedData() {
  if (!findUserByUsername("admin")) {
    const hash = bcrypt.hashSync("admin123", 10);
    createUser("admin", hash, "admin");
  }

  const removed = removeDuplicateProgrammes();
  if (removed > 0) {
    console.log(`Removed ${removed} duplicate programme(s) from the database.`);
  }

  for (const programme of DEMO_PROGRAMMES) {
    if (!getProgrammeByTitle(programme.title)) {
      createProgramme(
        programme.title,
        programme.description,
        programme.level,
        programme.imageUrl,
        1,
      );
    }
  }

  seedAcademicData();
}

function seedAcademicData() {
  for (const demo of DEMO_PROGRAMMES) {
    const programme = getProgrammeByTitle(demo.title);
    if (!programme || getProgrammeModules(programme.id).length > 0) {
      continue;
    }

    for (const leader of demo.leaders) {
      addProgrammeLeader(programme.id, leader);
    }

    for (const mod of demo.modules) {
      const moduleId = createModule(
        mod.title,
        mod.description,
        mod.year,
        mod.leader,
      );
      assignModuleToProgramme(programme.id, moduleId);
    }
  }
}
