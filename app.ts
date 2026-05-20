import { Application, send } from "@oak/oak";
import router from "./routes/routes.ts";
import { initDb } from "./models/db.ts";
import {
  createProgramme,
  getProgrammeByTitle,
} from "./models/programme_model.ts";
import { createUser, findUserByUsername } from "./models/user_model.ts";
import {
  addProgrammeLeader,
  assignModuleToProgramme,
  createModule,
  getProgrammeModules,
} from "./models/academic_model.ts";
import bcrypt from "bcrypt";

initDb();

seedData();

const app = new Application();

app.use(async (ctx, next) => {
  try {
    await next();
  } catch (error) {
    console.error(error);
    ctx.response.status = 500;
    ctx.response.body = "Internal Server Error";
  }
});

app.use(async (ctx, next) => {
  if (ctx.request.url.pathname.startsWith("/static")) {
    await send(ctx, ctx.request.url.pathname, {
      root: Deno.cwd(),
    });
    return;
  }
  await next();
});

app.use(router.routes());
app.use(router.allowedMethods());

console.log("Server running on http://localhost:8000");
await app.listen({ port: 8000 });

function seedData() {
  if (!findUserByUsername("admin")) {
    const hash = bcrypt.hashSync("admin123", 10);
    createUser("admin", hash, "admin");
  }

  const existingProgrammes = Deno.statSync("student_course_hub.db");
  if (existingProgrammes) {
    // keep simple for now; insert demo rows each first clean DB run only
  }

  try {
    createProgramme(
      "BSc Computer Science",
      "Study software development, algorithms, databases and modern computing systems.",
      "Undergraduate",
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3",
      1,
    );

    createProgramme(
      "MSc Cyber Security",
      "Explore ethical hacking, digital forensics, network security and risk management.",
      "Postgraduate",
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b",
      1,
    );
  } catch {
    // ignore duplicate demo inserts on rerun for now
  }

  seedAcademicData();
}

function seedAcademicData() {
  const bsc = getProgrammeByTitle("BSc Computer Science");
  const msc = getProgrammeByTitle("MSc Cyber Security");

  if (bsc && getProgrammeModules(bsc.id).length === 0) {
    addProgrammeLeader(bsc.id, "Dr Alice Johnson");
    addProgrammeLeader(bsc.id, "Prof Michael Reed");

    const moduleIds = [
      createModule(
        "Programming Fundamentals",
        "Build core problem-solving and coding skills using modern programming practices.",
        1,
        "Dr Alice Johnson",
      ),
      createModule(
        "Database Systems",
        "Design relational databases and write robust SQL queries for real applications.",
        2,
        "Dr Samuel Clark",
      ),
      createModule(
        "Software Engineering Project",
        "Deliver a team-based software project using agile methods and code reviews.",
        3,
        "Prof Michael Reed",
      ),
    ];

    for (const moduleId of moduleIds) {
      assignModuleToProgramme(bsc.id, moduleId);
    }
  }

  if (msc && getProgrammeModules(msc.id).length === 0) {
    addProgrammeLeader(msc.id, "Dr Priya Nair");

    const moduleIds = [
      createModule(
        "Ethical Hacking",
        "Practice penetration testing workflows and responsible vulnerability reporting.",
        1,
        "Dr Priya Nair",
      ),
      createModule(
        "Digital Forensics",
        "Investigate incidents and preserve evidence using industry-standard forensic methods.",
        1,
        "Dr Elena Morris",
      ),
      createModule(
        "Applied Network Defence",
        "Design layered defences and harden enterprise infrastructure against attacks.",
        1,
        "Dr Martin Lewis",
      ),
    ];

    for (const moduleId of moduleIds) {
      assignModuleToProgramme(msc.id, moduleId);
    }
  }
}