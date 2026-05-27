import { Context } from "@oak/oak";
import bcrypt from "bcrypt";
import { createUser, findUserByUsername } from "../models/user_model.ts";
import { validateRequired } from "../utils/validation.ts";
import { renderLoginView } from "../views/login_view.ts";
import { renderRegisterView } from "../views/register_view.ts";
import { createSession, destroySession } from "../utils/session.ts";

export function showLogin(ctx: Context) {
  const portalParam = ctx.request.url.searchParams.get("portal");
  const portal = portalParam === "admin" ? "admin" : "student";
  ctx.response.body = renderLoginView("", "", portal);
}

export function showRegister(ctx: Context) {
  ctx.response.body = renderRegisterView();
}

export async function login(ctx: Context) {
    const params = await ctx.request.body.form();

  const username = params.get("username")?.trim() || "";
  const password = params.get("password")?.trim() || "";

  const user = findUserByUsername(username);

  if (!user) {
    ctx.response.body = renderLoginView("Invalid username or password.", username);
    return;
  }

  const passwordOk = bcrypt.compareSync(password, user.password_hash);

  if (!passwordOk) {
    ctx.response.body = renderLoginView("Invalid username or password.", username);
    return;
  }

  createSession(ctx, {
    userId: user.id,
    username: user.username,
    role: user.role,
  });

  ctx.response.redirect(user.role === "admin" ? "/admin" : "/");
}

export async function register(ctx: Context) {
  const params = await ctx.request.body.form();

  const username = params.get("username")?.trim() || "";
  const password = params.get("password")?.trim() || "";
  const confirmPassword = params.get("confirm_password")?.trim() || "";

  const errors = [
    validateRequired(username, "Username"),
    validateRequired(password, "Password"),
  ].filter(Boolean) as string[];

  if (password && password.length < 6) {
    errors.push("Password must be at least 6 characters.");
  }

  if (password !== confirmPassword) {
    errors.push("Passwords do not match.");
  }

  if (findUserByUsername(username)) {
    errors.push("Username is already taken.");
  }

  if (errors.length > 0) {
    ctx.response.body = renderRegisterView(errors.join(" "), username);
    return;
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  createUser(username, passwordHash, "student");
  ctx.response.body = renderLoginView(
    "Registration successful. Please login with your student account.",
    username,
    "student",
  );
}

export async function logout(ctx: Context) {
  await destroySession(ctx);
  ctx.response.redirect("/");
}