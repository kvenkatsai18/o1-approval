import { ImageResponse } from "next/og";

export const alt = "Threshold - how close is your record to the bar?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#fafafa",
          color: "#18181b",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 4, color: "#71717a" }}>THRESHOLD</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 600, letterSpacing: -3, lineHeight: 1.05 }}>
            How close is your record to the bar?
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 32, color: "#52525b" }}>
            O-1A · O-1B · EB-1A · EB-1B · EB-2 · EB-2 NIW
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#047857" }}>
          Free preview until Sep 25 · Unofficial estimate, not legal advice
        </div>
      </div>
    ),
    size,
  );
}
