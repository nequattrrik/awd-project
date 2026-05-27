import { Context, RouterContext } from "@oak/oak";
import {
  getProgrammeById,
  searchPublishedProgrammes,
} from "../models/programme_model.ts";
import {
  getProgrammeLeaders,
  getProgrammeModules,
} from "../models/academic_model.ts";
import {
  createInterest,
  deleteInterestByUser,
  getInterestByUserAndProgramme,
  getInterestStatsByUserId,
  getInterestsByUserId,
  resetRejectedInterest,
} from "../models/interest_model.ts";
import { getSession } from "../utils/session.ts";
import { validateEmail, validateRequired } from "../utils/validation.ts";
import { renderHomeView } from "../views/home_view.ts";
import { renderMyInterestsView } from "../views/my_interests_view.ts";
import { renderProgrammeView } from "../views/programme_view.ts";
import { renderErrorView } from "../views/error_view.ts";

export async function showHome(ctx: Context) {
  const session = await getSession(ctx);
  const keyword = (ctx.request.url.searchParams.get("q") || "").trim();
  const levelParam = (ctx.request.url.searchParams.get("level") || "").trim();
  const level = levelParam === "Undergraduate" || levelParam === "Postgraduate"
    ? levelParam
    : "";
  const programmes = searchPublishedProgrammes(keyword, level);
  const interestStats = session?.role === "student"
    ? getInterestStatsByUserId(session.userId)
    : undefined;

  ctx.response.body = renderHomeView(
    programmes,
    keyword,
    level,
    session?.username,
    session?.role,
    interestStats,
  );
}

export function apiSearchProgrammes(ctx: Context) {
  const keyword = (ctx.request.url.searchParams.get("q") || "").trim();
  const levelParam = (ctx.request.url.searchParams.get("level") || "").trim();
  const level = levelParam === "Undergraduate" || levelParam === "Postgraduate"
    ? levelParam
    : "";
  const programmes = searchPublishedProgrammes(keyword, level).map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    level: p.level,
    image_url: p.image_url ?? "",
  }));

  ctx.response.type = "json";
  ctx.response.body = {
    programmes,
    count: programmes.length,
    filters: { keyword, level },
  };
}

export async function showProgramme(ctx: RouterContext<"/programmes/:id">) {
  const session = await getSession(ctx);
  const id = Number(ctx.params.id);
  const programme = getProgrammeById(id);

  if (!programme || !programme.published) {
    ctx.response.status = 404;
    ctx.response.body = renderErrorView("Not Found", "Programme not found.");
    return;
  }

  const leaders = getProgrammeLeaders(id);
  const modules = getProgrammeModules(id);
  const existingInterest = session?.role === "student"
    ? getInterestByUserAndProgramme(session.userId, id)
    : null;

  ctx.response.body = renderProgrammeView(
    programme,
    leaders,
    modules,
    "",
    session?.username,
    session?.role,
    existingInterest,
  );
}

///
export async function registerInterest(
  ctx: RouterContext<"/programmes/:id/interest">,
) {
  const session = await getSession(ctx);
  const id = Number(ctx.params.id);
  const programme = getProgrammeById(id);

  if (!programme || !programme.published) {
    ctx.response.status = 404;
    ctx.response.body = renderErrorView("Not Found", "Programme not found.");
    return;
  }

  const leaders = getProgrammeLeaders(id);
  const modules = getProgrammeModules(id);

  const params = await ctx.request.body.form();

  const fullName = params.get("full_name")?.trim() || "";
  const email = params.get("email")?.trim() || "";

  const errors = [
    validateRequired(fullName, "Full name"),
    validateEmail(email),
  ].filter(Boolean);
///

  const existingInterest = session?.role === "student"
    ? getInterestByUserAndProgramme(session.userId, id)
    : null;

  if (errors.length > 0) {
    ctx.response.body = renderProgrammeView(
      programme,
      leaders,
      modules,
      errors.join(" "),
      session?.username,
      session?.role,
      existingInterest,
    );
    return;
  }

  const userId = session?.role === "student" ? session.userId : undefined;
  const existing = userId ? getInterestByUserAndProgramme(userId, id) : null;

  if (existing?.status === "pending") {
    ctx.response.body = renderProgrammeView(
      programme,
      leaders,
      modules,
      "You already have an application under review for this programme.",
      session?.username,
      session?.role,
      existing,
    );
    return;
  }

  if (existing?.status === "accepted") {
    ctx.response.body = renderProgrammeView(
      programme,
      leaders,
      modules,
      "You have already been accepted for this programme.",
      session?.username,
      session?.role,
      existing,
    );
    return;
  }

  if (existing?.status === "rejected" && userId) {
    resetRejectedInterest(existing.id, userId, fullName, email);
    ctx.response.body = renderProgrammeView(
      programme,
      leaders,
      modules,
      "Your new application has been submitted and is under review again.",
      session?.username,
      session?.role,
      getInterestByUserAndProgramme(userId, id),
    );
    return;
  }

  createInterest(id, fullName, email, userId);

  const updatedInterest = userId ? getInterestByUserAndProgramme(userId, id) : null;

  ctx.response.body = renderProgrammeView(
    programme,
    leaders,
    modules,
    "Your interest has been registered successfully. Track status on My Interests.",
    session?.username,
    session?.role,
    updatedInterest,
  );
}

export async function showMyInterests(ctx: Context) {
  const session = await getSession(ctx);
  if (!session) {
    ctx.response.redirect("/login");
    return;
  }

  if (session.role !== "student") {
    ctx.response.status = 403;
    ctx.response.body = renderErrorView(
      "Forbidden",
      "Only student accounts can access this page.",
    );
    return;
  }

  const notice = ctx.request.url.searchParams.get("notice") || "";
  const interests = getInterestsByUserId(session.userId);
  const stats = getInterestStatsByUserId(session.userId);
  ctx.response.body = renderMyInterestsView(
    interests,
    stats,
    notice,
    session.username,
    session.role,
  );
}

export async function withdrawMyInterest(
  ctx: RouterContext<"/my-interests/:id/withdraw">,
) {
  const session = await getSession(ctx);
  if (!session) {
    ctx.response.redirect("/login");
    return;
  }

  if (session.role !== "student") {
    ctx.response.status = 403;
    ctx.response.body = renderErrorView(
      "Forbidden",
      "Only student accounts can access this page.",
    );
    return;
  }

  const id = Number(ctx.params.id);
  const removed = deleteInterestByUser(id, session.userId);
  const message = removed > 0
    ? "Interest withdrawn successfully."
    : "Interest record not found.";

  ctx.response.redirect(`/my-interests?notice=${encodeURIComponent(message)}`);
}