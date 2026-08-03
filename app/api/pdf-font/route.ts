import { access, readFile } from "node:fs/promises";
import path from "node:path";

const supportedWeights = new Set(["400", "700"]);
const supportedStyles = new Set(["normal", "italic"]);

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const weight = searchParams.get("weight") ?? "400";
  const style = searchParams.get("style") ?? "normal";
  if (!supportedWeights.has(weight)) return new Response("Nepodržana debljina fonta.", { status: 400 });
  if (!supportedStyles.has(style)) return new Response("Nepodržan stil fonta.", { status: 400 });

  const fontPaths = [
    path.join(process.cwd(), "node_modules", "@fontsource", "roboto", "files", `roboto-latin-${weight}-${style}.woff`),
    path.join(process.cwd(), "node_modules", "@fontsource", "roboto", "files", `roboto-latin-ext-${weight}-${style}.woff`),
  ];

  let fontPath: string | null = null;
  for (const candidatePath of fontPaths) {
    try {
      await access(candidatePath);
      fontPath = candidatePath;
      break;
    } catch {
      // Try the next candidate.
    }
  }

  if (!fontPath) {
    if (process.env.NODE_ENV === "development") {
      console.error("PDF font nije moguće učitati. Nije pronađen nijedan kandidat.", { weight, style, fontPaths });
    }
    return new Response("PDF font nije dostupan.", { status: 500 });
  }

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
