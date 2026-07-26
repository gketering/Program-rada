import { readFile } from "node:fs/promises";
import path from "node:path";

const supportedWeights = new Set(["400", "700"]);
const supportedStyles = new Set(["normal", "italic"]);

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const weight = searchParams.get("weight") ?? "400";
  const style = searchParams.get("style") ?? "normal";
  if (!supportedWeights.has(weight)) return new Response("Nepodržana debljina fonta.", { status: 400 });
  if (!supportedStyles.has(style)) return new Response("Nepodržan stil fonta.", { status: 400 });

  const fontPath = path.join(
    process.cwd(),
    "node_modules",
    "@fontsource",
    "roboto",
    "files",
    `roboto-latin-ext-${weight}-${style}.woff`,
  );
  try {
    const font = await readFile(fontPath);
    return new Response(font, {
      headers: {
        "Content-Type": "font/woff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    if (process.env.NODE_ENV === "development") console.error("PDF font nije moguće učitati.", error);
    return new Response("PDF font nije dostupan.", { status: 500 });
  }
}
