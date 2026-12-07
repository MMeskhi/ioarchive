import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: "100%", height: "100%", padding: 90, background: "#111110", color: "#f4f2ec" }}>
      <div style={{ display: "flex", width: 75, height: 14, borderRadius: 8, background: "#c8f03c", marginBottom: 25 }} />
      <div style={{ display: "flex", fontSize: 110, fontWeight: 700 }}>iosarchive</div>
      <div style={{ display: "flex", fontSize: 34, color: "#d3d1c8", marginTop: 28 }}>Football shirts and personal writing</div>
    </div>,
    { width: 1200, height: 630 },
  );
}
