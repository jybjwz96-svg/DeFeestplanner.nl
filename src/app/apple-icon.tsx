import { ImageResponse } from "next/og";
import { AppIconArt } from "@/lib/og/appIcon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** App-icoon voor als iemand de site op het beginscherm van een iPhone zet. */
export default function AppleIcon() {
  return new ImageResponse(<AppIconArt px={180} />, size);
}
