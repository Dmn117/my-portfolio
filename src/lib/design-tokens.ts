import { readFile } from "node:fs/promises";
import { join } from "node:path";

// ImageResponse cannot resolve CSS variables; read the same source as Tailwind.
export async function readDesignTokens() {
  const css = await readFile(join(process.cwd(), "design/tokens.css"), "utf8");
  const token = (name: string) => {
    const value = css.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]?.trim();
    if (!value) throw new Error(`Missing design token: ${name}`);
    return value;
  };

  return {
    background: token("background"),
    foreground: token("foreground"),
    accent: token("accent-red"),
    muted: token("muted"),
    border: token("border"),
  };
}
