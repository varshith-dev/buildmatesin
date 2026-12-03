/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

export const OG_IMAGE_ALT =
  "BUILDMATES — Community for Hardware, IoT, 3D Printing & VLSI Builders";

export async function createBuildmatesOgImage(): Promise<ImageResponse> {
  const logoBytes = await readFile(join(process.cwd(), "public", "logo.jpg"));
  const logoSrc = `data:image/jpeg;base64,${logoBytes.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#07291B",
          backgroundImage:
            "radial-gradient(circle at 20% 20%, #0F7B4F 0%, #0B3B28 45%, #07291B 100%)",
          padding: 48,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            backgroundColor: "#FFFFFF",
            border: "6px solid #102018",
            borderRadius: 32,
            boxShadow: "14px 14px 0px #9EFF75",
            padding: "56px 64px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              maxWidth: 680,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                alignSelf: "flex-start",
                backgroundColor: "#9EFF75",
                border: "3px solid #102018",
                borderRadius: 999,
                padding: "8px 20px",
                fontSize: 22,
                fontWeight: 700,
                color: "#102018",
                marginBottom: 26,
              }}
            >
              buildmates.in
            </div>

            <div
              style={{
                display: "flex",
                fontSize: 72,
                fontWeight: 700,
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
                color: "#102018",
              }}
            >
              BUILDMATES
            </div>

            <div
              style={{
                display: "flex",
                marginTop: 20,
                fontSize: 30,
                fontWeight: 500,
                lineHeight: 1.35,
                color: "#3F5248",
              }}
            >
              Community for Hardware, IoT, 3D Printing &amp; VLSI Builders
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 280,
              height: 280,
              borderRadius: 999,
              border: "6px solid #102018",
              backgroundColor: "#FFFFFF",
              boxShadow: "10px 10px 0px #FFE14D",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            <img
              src={logoSrc}
              alt="BUILDMATES logo"
              width={260}
              height={260}
              style={{
                width: 260,
                height: 260,
                objectFit: "cover",
                borderRadius: 999,
              }}
            />
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
    }
  );
}
