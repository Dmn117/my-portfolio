import { ImageResponse } from "next/og";
import { siteContent } from "@/content/site";
import { readDesignTokens } from "@/lib/design-tokens";

export const alt = siteContent.metadata.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const colors = await readDesignTokens();
  const { brand, hero, metadata } = siteContent;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background: colors.background,
        color: colors.foreground,
        border: `1px solid ${colors.border}`,
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 26,
          color: colors.accent,
          marginBottom: 60,
        }}
      >
        {brand.open}
        <span style={{ color: colors.foreground }}>{brand.logo}</span>
        {brand.close}
        <span style={{ color: colors.muted, marginLeft: 24 }}>
          {hero.prompt}
        </span>
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 68,
          fontWeight: 700,
          letterSpacing: -3,
          lineHeight: 1.1,
        }}
      >
        {hero.name}
        <span style={{ color: colors.accent }}>{hero.punctuation}</span>
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 28,
          color: colors.muted,
          fontSize: 26,
          lineHeight: 1.5,
        }}
      >
        {metadata.description}
      </div>
      <div
        style={{
          width: 64,
          height: 3,
          marginTop: 48,
          background: colors.accent,
        }}
      />
    </div>,
    size,
  );
}
