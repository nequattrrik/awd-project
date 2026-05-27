import { Router } from "@oak/oak";
import {
  login,
  logout,
  register,
  showLogin,
  showRegister,
} from "../controllers/auth_controller.ts";
import {
  apiSearchProgrammes,
  registerInterest,
  showHome,
  showMyInterests,
  showProgramme,
  withdrawMyInterest,
} from "../controllers/programme_controller.ts";
import {
  addProgrammeLeaderHandler,
  addProgrammeModuleHandler,
  createProgrammeHandler,
  deleteProgrammeHandler,
  deleteInterestHandler,
  exportInterestsCsv,
  removeProgrammeLeaderHandler,
  removeProgrammeModuleHandler,
  removeDuplicateInterestsHandler,
  removeInvalidInterestsHandler,
  showProgrammeAcademicSetup,
  showAdminDashboard,
  showCreateProgrammeForm,
  showEditProgrammeForm,
  toggleProgrammePublishHandler,
  updateInterestStatusHandler,
  updateProgrammeHandler,
} from "../controllers/admin_controller.ts";

///
const router = new Router();

router
  .get("/", showHome)
  .get("/api/programmes", apiSearchProgrammes)
  .get("/login", showLogin)
  .post("/login", login)
  .get("/register", showRegister)
  .post("/register", register)
  .get("/logout", logout)
  .get("/programmes/:id", showProgramme)
  .post("/programmes/:id/interest", registerInterest)
  .get("/my-interests", showMyInterests)
  .post("/my-interests/:id/withdraw", withdrawMyInterest)
  .get("/admin", showAdminDashboard)
  .get("/admin/programmes/new", showCreateProgrammeForm)
  .post("/admin/programmes", createProgrammeHandler)
  .get("/admin/programmes/:id/edit", showEditProgrammeForm)
  .post("/admin/programmes/:id/update", updateProgrammeHandler)
  .post("/admin/programmes/:id/delete", deleteProgrammeHandler)
  .get("/admin/programmes/:id/academic", showProgrammeAcademicSetup)
  .post("/admin/programmes/:id/leaders", addProgrammeLeaderHandler)
  .post("/admin/programmes/:id/leaders/:leaderId/delete", removeProgrammeLeaderHandler)
  .post("/admin/programmes/:id/modules", addProgrammeModuleHandler)
  .post("/admin/programmes/:id/modules/:moduleId/remove", removeProgrammeModuleHandler)
  .post("/admin/programmes/:id/toggle-publish", toggleProgrammePublishHandler)
  .get("/admin/interests/export.csv", exportInterestsCsv)
  .post("/admin/interests/cleanup-duplicates", removeDuplicateInterestsHandler)
  .post("/admin/interests/cleanup-invalid", removeInvalidInterestsHandler)
  .post("/admin/interests/:id/status", updateInterestStatusHandler)
  .post("/admin/interests/:id/delete", deleteInterestHandler);
///
export default router;