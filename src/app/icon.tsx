import { ImageResponse } from "next/og";
import { siteContent } from "@/content/site";
import { readDesignTokens } from "@/lib/design-tokens";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
  const colors = await readDesignTokens();
  const { brand } = siteContent;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: colors.background,
        color: colors.accent,
        border: `2px solid ${colors.border}`,
        borderRadius: 12,
        fontSize: 19,
        fontWeight: 700,
      }}
    >
      {brand.open}
      <span style={{ color: colors.foreground }}>{brand.logo}</span>
      {brand.close}
    </div>,
    size,
  );
}
