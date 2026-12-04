import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** App-icoon voor als iemand de site op het beginscherm van een iPhone zet. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#c2643c" }}>
        <svg width="150" height="150" viewBox="0 0 32 32">
          <path d="M7 12c3 3.2 6 4.6 9 4.6s6-1.4 9-4.6" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <circle cx="10" cy="15.2" r="1.7" fill="#FCE3B6" />
          <circle cx="16" cy="16.8" r="1.7" fill="#fff" />
          <circle cx="22" cy="15.2" r="1.7" fill="#FCE3B6" />
          <path d="M11 22.5h10" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".7" />
        </svg>
      </div>
    ),
    size,
  );
}
