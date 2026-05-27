import { Application, send } from "@oak/oak";
import router from "./routes/routes.ts";
import { initDb } from "./models/db.ts";
import { seedData } from "./seed/seed_data.ts";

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
///
app.use(router.routes());
app.use(router.allowedMethods());
///
console.log("Server running on http://localhost:8000");
await app.listen({ port: 8000 });
