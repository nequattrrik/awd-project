import { Context, RouterContext } from "@oak/oak";
import {
  createProgramme,
  deleteProgramme,
  getAllProgrammes,
  getProgrammeById,
  setProgrammePublished,
  updateProgramme,
} from "../models/programme_model.ts";
import {
  addProgrammeLeader,
  createModule,
  getProgrammeLeaders,
  getProgrammeModules,
  removeProgrammeLeader,
  unassignModuleFromProgramme,
  assignModuleToProgramme,
} from "../models/academic_model.ts";
import {
  deleteInterest,
  getInterestById,
  getInterests,
  getInterestStats,
  removeDuplicateInterests,
  removeInvalidEmailInterests,
  setInterestStatus,
} from "../models/interest_model.ts";
import { getAdminStatusNotice } from "../utils/interest_status.ts";
import { getSession } from "../utils/session.ts";
import {
  validateProgrammeLevel,
  validateRequired,
} from "../utils/validation.ts";
import { renderAdminDashboardView } from "../views/admin_dashboard_view.ts";
import { renderErrorView } from "../views/error_view.ts";
import { renderAdminProgrammeFormView } from "../views/admin_programme_form_view.ts";
import { renderAdminProgrammeAcademicView } from "../views/admin_programme_academic_view.ts";

///
async function requireAdmin(ctx: Context) {
  const session = await getSession(ctx);

  if (!session) {
    ctx.response.redirect("/login");
    return null;
  }

  if (session.role !== "admin") {
    ctx.response.status = 403;
    ctx.response.body = renderErrorView(
      "Forbidden",
      "You are not allowed to access this page.",
    );
    return null;
  }

  return session;
}
///

function parseInterestStatus(
  input: string | null,
): "pending" | "accepted" | "rejected" | undefined {
  if (input === "pending" || input === "accepted" || input === "rejected") {
    return input;
  }
  return undefined;
}

function buildAdminQuery(
  programmeId?: number,
  status?: string,
  notice?: string,
) {
  const params = new URLSearchParams();
  if (programmeId) {
    params.set("programme_id", String(programmeId));
  }
  if (status) {
    params.set("status", status);
  }
  if (notice) {
    params.set("notice", notice);
  }
  return params.toString() ? `?${params.toString()}` : "";
}

export async function showAdminDashboard(ctx: Context) {
  const session = await requireAdmin(ctx);
  if (!session) {
    return;
  }

  const programmes = getAllProgrammes();
  const selectedProgrammeId = Number(
    ctx.request.url.searchParams.get("programme_id") || "",
  );
  const filteredProgrammeId = Number.isFinite(selectedProgrammeId) &&
      selectedProgrammeId > 0
    ? selectedProgrammeId
    : undefined;
  const selectedStatus = parseInterestStatus(
    ctx.request.url.searchParams.get("status"),
  );
  const rawNotice = ctx.request.url.searchParams.get("notice") || "";
  const notice = rawNotice ? decodeURIComponent(rawNotice) : "";
  const interests = getInterests(filteredProgrammeId, selectedStatus);
  const interestStats = getInterestStats(filteredProgrammeId);

  ctx.response.body = renderAdminDashboardView(
    programmes,
    interests,
    interestStats,
    filteredProgrammeId,
    selectedStatus,
    notice,
    session.username,
    session.role,
  );
}

function toCsvValue(value: string) {
  const escaped = value.replaceAll('"', '""');
  return `"${escaped}"`;
}

export async function exportInterestsCsv(ctx: Context) {
  const session = await requireAdmin(ctx);
  if (!session) {
    return;
  }

  const selectedProgrammeId = Number(
    ctx.request.url.searchParams.get("programme_id") || "",
  );
  const filteredProgrammeId = Number.isFinite(selectedProgrammeId) &&
      selectedProgrammeId > 0
    ? selectedProgrammeId
    : undefined;
  const selectedStatus = parseInterestStatus(
    ctx.request.url.searchParams.get("status"),
  );
  const interests = getInterests(filteredProgrammeId, selectedStatus);

  const lines = [
    "id,programme_id,programme_title,full_name,email,status,created_at",
    ...interests.map((i) =>
      [
        i.id.toString(),
        i.programme_id.toString(),
        toCsvValue(i.programme_title),
        toCsvValue(i.full_name),
        toCsvValue(i.email),
        toCsvValue(i.status),
        toCsvValue(i.created_at),
      ].join(",")
    ),
  ];

  ctx.response.headers.set("content-type", "text/csv; charset=utf-8");
  ctx.response.headers.set(
    "content-disposition",
    'attachment; filename="mailing-list.csv"',
  );
  ctx.response.body = lines.join("\n");
}

export async function deleteInterestHandler(
  ctx: RouterContext<"/admin/interests/:id/delete">,
) {
  const session = await requireAdmin(ctx);
  if (!session) {
    return;
  }

  const id = Number(ctx.params.id);
  deleteInterest(id);

  const programmeId = Number(ctx.request.url.searchParams.get("programme_id") || "");
  const filteredProgrammeId = Number.isFinite(programmeId) && programmeId > 0
    ? programmeId
    : undefined;
  const status = parseInterestStatus(ctx.request.url.searchParams.get("status"));
  const suffix = buildAdminQuery(filteredProgrammeId, status);
  ctx.response.redirect(`/admin${suffix}`);
}

export async function updateInterestStatusHandler(
  ctx: RouterContext<"/admin/interests/:id/status">,
) {
  const session = await requireAdmin(ctx);
  if (!session) {
    return;
  }

  const id = Number(ctx.params.id);
  const params = await ctx.request.body.form();
  const status = params.get("status")?.toString() || "";

  const programmeId = Number(ctx.request.url.searchParams.get("programme_id") || "");
  const filteredProgrammeId = Number.isFinite(programmeId) && programmeId > 0
    ? programmeId
    : undefined;
  const statusFilter = parseInterestStatus(ctx.request.url.searchParams.get("status"));

  let notice = "";
  if (status === "pending" || status === "accepted" || status === "rejected") {
    setInterestStatus(id, status);
    const interest = getInterestById(id);
    if (interest) {
      notice = getAdminStatusNotice(status, interest.full_name, interest.programme_title);
    }
  }

  const suffix = buildAdminQuery(filteredProgrammeId, statusFilter, notice);
  ctx.response.redirect(`/admin${suffix}`);
}

export async function removeDuplicateInterestsHandler(ctx: Context) {
  const session = await requireAdmin(ctx);
  if (!session) {
    return;
  }

  const programmeId = Number(
    ctx.request.url.searchParams.get("programme_id") || "",
  );
  const filteredProgrammeId = Number.isFinite(programmeId) && programmeId > 0
    ? programmeId
    : undefined;
  const statusFilter = parseInterestStatus(ctx.request.url.searchParams.get("status"));

  const removedCount = removeDuplicateInterests(filteredProgrammeId);
  const notice = encodeURIComponent(`Duplicates removed: ${removedCount}`);
  const suffix = buildAdminQuery(filteredProgrammeId, statusFilter);
  ctx.response.redirect(
    `/admin${suffix ? `${suffix}&notice=${notice}` : `?notice=${notice}`}`,
  );
}

export async function removeInvalidInterestsHandler(ctx: Context) {
  const session = await requireAdmin(ctx);
  if (!session) {
    return;
  }

  const programmeId = Number(
    ctx.request.url.searchParams.get("programme_id") || "",
  );
  const filteredProgrammeId = Number.isFinite(programmeId) && programmeId > 0
    ? programmeId
    : undefined;
  const statusFilter = parseInterestStatus(ctx.request.url.searchParams.get("status"));

  const removedCount = removeInvalidEmailInterests(filteredProgrammeId);
  const notice = encodeURIComponent(`Invalid emails removed: ${removedCount}`);
  const suffix = buildAdminQuery(filteredProgrammeId, statusFilter);
  ctx.response.redirect(
    `/admin${suffix ? `${suffix}&notice=${notice}` : `?notice=${notice}`}`,
  );
}

export async function showCreateProgrammeForm(ctx: Context) {
  const session = await requireAdmin(ctx);
  if (!session) {
    return;
  }

  ctx.response.body = renderAdminProgrammeFormView(
    "Create Programme",
    "/admin/programmes",
    "Create programme",
    {
      title: "",
      description: "",
      level: "Undergraduate",
      image_url: "",
      published: 1,
    },
    "",
    session.username,
    session.role,
  );
}

export async function createProgrammeHandler(ctx: Context) {
  const session = await requireAdmin(ctx);
  if (!session) {
    return;
  }

  const params = await ctx.request.body.form();
  const title = params.get("title")?.trim() || "";
  const description = params.get("description")?.trim() || "";
  const level = params.get("level")?.trim() || "";
  const imageUrl = params.get("image_url")?.trim() || "";
  const published = params.get("published") === "1" ? 1 : 0;

  const errors = [
    validateRequired(title, "Title"),
    validateRequired(description, "Description"),
    validateProgrammeLevel(level),
  ].filter(Boolean);

  if (errors.length > 0) {
    ctx.response.body = renderAdminProgrammeFormView(
      "Create Programme",
      "/admin/programmes",
      "Create programme",
      {
        title,
        description,
        level: level === "Postgraduate" ? "Postgraduate" : "Undergraduate",
        image_url: imageUrl,
        published,
      },
      errors.join(" "),
      session.username,
      session.role,
    );
    return;
  }

  createProgramme(
    title,
    description,
    level as "Undergraduate" | "Postgraduate",
    imageUrl,
    published,
  );

  ctx.response.redirect("/admin");
}

export async function showEditProgrammeForm(
  ctx: RouterContext<"/admin/programmes/:id/edit">,
) {
  const session = await requireAdmin(ctx);
  if (!session) {
    return;
  }

  const id = Number(ctx.params.id);
  const programme = getProgrammeById(id);
  if (!programme) {
    ctx.response.status = 404;
    ctx.response.body = renderErrorView("Not Found", "Programme not found.");
    return;
  }

  ctx.response.body = renderAdminProgrammeFormView(
    "Edit Programme",
    `/admin/programmes/${programme.id}/update`,
    "Save changes",
    programme,
    "",
    session.username,
    session.role,
  );
}

export async function updateProgrammeHandler(
  ctx: RouterContext<"/admin/programmes/:id/update">,
) {
  const session = await requireAdmin(ctx);
  if (!session) {
    return;
  }

  const id = Number(ctx.params.id);
  const existing = getProgrammeById(id);
  if (!existing) {
    ctx.response.status = 404;
    ctx.response.body = renderErrorView("Not Found", "Programme not found.");
    return;
  }

  const params = await ctx.request.body.form();
  const title = params.get("title")?.trim() || "";
  const description = params.get("description")?.trim() || "";
  const level = params.get("level")?.trim() || "";
  const imageUrl = params.get("image_url")?.trim() || "";

  const errors = [
    validateRequired(title, "Title"),
    validateRequired(description, "Description"),
    validateProgrammeLevel(level),
  ].filter(Boolean);

  if (errors.length > 0) {
    ctx.response.body = renderAdminProgrammeFormView(
      "Edit Programme",
      `/admin/programmes/${id}/update`,
      "Save changes",
      {
        id,
        title,
        description,
        level: level === "Postgraduate" ? "Postgraduate" : "Undergraduate",
        image_url: imageUrl,
        published: existing.published,
      },
      errors.join(" "),
      session.username,
      session.role,
    );
    return;
  }

  updateProgramme(
    id,
    title,
    description,
    level as "Undergraduate" | "Postgraduate",
    imageUrl,
  );
  ctx.response.redirect("/admin");
}

export async function deleteProgrammeHandler(
  ctx: RouterContext<"/admin/programmes/:id/delete">,
) {
  const session = await requireAdmin(ctx);
  if (!session) {
    return;
  }

  const id = Number(ctx.params.id);
  deleteProgramme(id);
  ctx.response.redirect("/admin");
}

export async function toggleProgrammePublishHandler(
  ctx: RouterContext<"/admin/programmes/:id/toggle-publish">,
) {
  const session = await requireAdmin(ctx);
  if (!session) {
    return;
  }

  const id = Number(ctx.params.id);
  const programme = getProgrammeById(id);
  if (!programme) {
    ctx.response.status = 404;
    ctx.response.body = renderErrorView("Not Found", "Programme not found.");
    return;
  }

  setProgrammePublished(id, programme.published ? 0 : 1);
  ctx.response.redirect("/admin");
}

export async function showProgrammeAcademicSetup(
  ctx: RouterContext<"/admin/programmes/:id/academic">,
) {
  const session = await requireAdmin(ctx);
  if (!session) return;

  const id = Number(ctx.params.id);
  const programme = getProgrammeById(id);
  if (!programme) {
    ctx.response.status = 404;
    ctx.response.body = renderErrorView("Not Found", "Programme not found.");
    return;
  }

  const notice = decodeURIComponent(ctx.request.url.searchParams.get("notice") || "");
  ctx.response.body = renderAdminProgrammeAcademicView(
    programme,
    getProgrammeLeaders(id),
    getProgrammeModules(id),
    notice,
    session.username,
    session.role,
  );
}

export async function addProgrammeLeaderHandler(
  ctx: RouterContext<"/admin/programmes/:id/leaders">,
) {
  const session = await requireAdmin(ctx);
  if (!session) return;

  const programmeId = Number(ctx.params.id);
  const params = await ctx.request.body.form();
  const fullName = params.get("full_name")?.trim() || "";
  if (fullName) {
    addProgrammeLeader(programmeId, fullName);
  }
  ctx.response.redirect(`/admin/programmes/${programmeId}/academic`);
}

export async function removeProgrammeLeaderHandler(
  ctx: RouterContext<"/admin/programmes/:id/leaders/:leaderId/delete">,
) {
  const session = await requireAdmin(ctx);
  if (!session) return;

  const programmeId = Number(ctx.params.id);
  const leaderId = Number(ctx.params.leaderId);
  removeProgrammeLeader(leaderId, programmeId);
  ctx.response.redirect(`/admin/programmes/${programmeId}/academic`);
}

export async function addProgrammeModuleHandler(
  ctx: RouterContext<"/admin/programmes/:id/modules">,
) {
  const session = await requireAdmin(ctx);
  if (!session) return;

  const programmeId = Number(ctx.params.id);
  const params = await ctx.request.body.form();
  const title = params.get("title")?.trim() || "";
  const description = params.get("description")?.trim() || "";
  const yearOfStudy = Number(params.get("year_of_study") || "0");
  const moduleLeader = params.get("module_leader")?.trim() || "";

  const validYear = [1, 2, 3, 4].includes(yearOfStudy);
  if (title && description && moduleLeader && validYear) {
    const moduleId = createModule(title, description, yearOfStudy, moduleLeader);
    assignModuleToProgramme(programmeId, moduleId);
    ctx.response.redirect(`/admin/programmes/${programmeId}/academic`);
    return;
  }

  ctx.response.redirect(
    `/admin/programmes/${programmeId}/academic?notice=${
      encodeURIComponent("Invalid module data.")
    }`,
  );
}

export async function removeProgrammeModuleHandler(
  ctx: RouterContext<"/admin/programmes/:id/modules/:moduleId/remove">,
) {
  const session = await requireAdmin(ctx);
  if (!session) return;

  const programmeId = Number(ctx.params.id);
  const moduleId = Number(ctx.params.moduleId);
  unassignModuleFromProgramme(programmeId, moduleId);
  ctx.response.redirect(`/admin/programmes/${programmeId}/academic`);
}