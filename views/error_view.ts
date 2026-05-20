import { renderLayout } from "./layout.ts";

export function renderErrorView(title: string, message: string) {
  return renderLayout(
    title,
    `
      <section>
        <h1>${title}</h1>
        <p>${message}</p>
        <a href="/">Go back home</a>
      </section>
    `,
  );
}