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
  getInterestsByUserId,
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

  ctx.response.body = renderHomeView(
    programmes,
    keyword,
    level,
    session?.username,
    session?.role,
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

  ctx.response.body = renderProgrammeView(
    programme,
    leaders,
    modules,
    "",
    session?.username,
    session?.role,
  );
}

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

  if (errors.length > 0) {
    ctx.response.body = renderProgrammeView(
      programme,
      leaders,
      modules,
      errors.join(" "),
      session?.username,
      session?.role,
    );
    return;
  }

  const userId = session?.role === "student" ? session.userId : undefined;
  createInterest(id, fullName, email, userId);

  ctx.response.body = renderProgrammeView(
    programme,
    leaders,
    modules,
    "Your interest has been registered successfully.",
    session?.username,
    session?.role,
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
  ctx.response.body = renderMyInterestsView(
    interests,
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