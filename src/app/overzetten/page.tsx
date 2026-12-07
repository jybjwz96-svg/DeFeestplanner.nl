import type { Metadata } from "next";
import { DeviceConnect } from "./DeviceConnect";

export const metadata: Metadata = {
  title: "Planning openen op dit apparaat",
  robots: { index: false, follow: false },
};

export default function OverzettenPage() {
  return (
    <div className="container-page max-w-lg py-16">
      <DeviceConnect />
    </div>
  );
}
