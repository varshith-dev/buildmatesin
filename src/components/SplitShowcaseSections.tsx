import Image from "next/image";
import Link from "next/link";
import React from "react";
import Grainient from "./Grainient";
import { ArrowRightIcon } from "./Icons";
import { PixelReveal } from "./PixelReveal";

interface SplitSectionData {
  id: string;
  colorSide: "left" | "right";
  bgHex: string;
  grainientColors: string[];
  variation: number;
  imageSrc: string;
  imageAlt: string;
  discipline: string;
  title: string;
  description: string;
}

const SECTIONS: SplitSectionData[] = [
  {
    id: "iot",
    colorSide: "left",
    bgHex: "#DCF5EA",
    grainientColors: ["#F4FCF8", "#DCF5EA", "#A8E9CA", "#5CCFA0"],
    variation: 0,
    imageSrc: "/modules/arduino.png",
    imageAlt: "Arduino microcontroller board",
    discipline: "IoT & Embedded",
    title: "From breadboard wiring to field-ready nodes.",
    description:
      "Share schematics, debug I2C and SPI timing, and build reliable Arduino, ESP32, and Raspberry Pi prototypes alongside embedded makers.",
  },
  {
    id: "3d-printing",
    colorSide: "right",
    bgHex: "#FFE8DC",
    grainientColors: ["#FFF7F3", "#FFE8DC", "#FFC7AB", "#F59365"],
    variation: 1.4,
    imageSrc: "/modules/3d-printer.png",
    imageAlt: "3D printer hardware",
    discipline: "3D Printing & CAD",
    title: "Print enclosures and mechanisms that fit first try.",
    description:
      "Dial in snap-fit tolerances, heat-set inserts, and structural brackets with builders who test every print on real hardware.",
  },
  {
    id: "vlsi-pcb",
    colorSide: "left",
    bgHex: "#E3EEFF",
    grainientColors: ["#F5F9FF", "#E3EEFF", "#B5D2FF", "#6BA3FA"],
    variation: 2.7,
    imageSrc: "/modules/motherboard.png",
    imageAlt: "Multi-layer PCB and silicon motherboard",
    discipline: "VLSI & PCB Design",
    title: "Take schematics from KiCad and Verilog to real hardware.",
    description:
      "Review multi-layer layouts, power rails, and RTL waveforms before fab so your rev-1 boards and FPGAs come up cleanly.",
  },
  {
    id: "robotics",
    colorSide: "right",
    bgHex: "#ECE9FF",
    grainientColors: ["#F8F7FF", "#ECE9FF", "#CCC4FF", "#9487F5"],
    variation: 4.1,
    imageSrc: "/modules/robotic-arm.png",
    imageAlt: "Robotic arm actuator mechanism",
    discipline: "Mechanical & Robotics",
    title: "Build actuators, frames, and closed-loop motion.",
    description:
      "Pair motors, encoders, and mechanical linkages across disciplines to turn ideas into smooth, working mechatronic rigs.",
  },
];

export function SplitShowcaseSections() {
  return (
    <div className="w-full bg-white">
      {SECTIONS.map((section) => {
        const isColorLeft = section.colorSide === "left";

        return (
          <section
            key={section.id}
            className="grid w-full grid-cols-1 lg:min-h-[82vh] lg:grid-cols-2"
          >
            {/* Colored Asset Half with Grainient WebGL Backdrop & Pixel Reveal */}
            <div
              className={`relative min-h-[240px] overflow-hidden sm:h-[44vh] lg:h-auto ${
                isColorLeft ? "lg:order-1" : "lg:order-2"
              }`}
              style={{ backgroundColor: section.bgHex }}
            >
              <PixelReveal>
                <div className="relative flex h-full min-h-[240px] w-full items-center justify-center px-6 py-10 sm:p-12 lg:p-16">
                  <Grainient
                    colors={section.grainientColors}
                    angle={55}
                    flow={0.75}
                    silk={0.35}
                    grainAmount={0.05}
                    speed={0.8}
                    variation={section.variation}
                    className="pointer-events-auto !absolute inset-0"
                  />

                  {/* Centered Hardware Asset */}
                  <div className="pointer-events-none relative z-10 flex w-full max-w-[200px] items-center justify-center sm:max-w-sm lg:max-w-md">
                    <Image
                      src={section.imageSrc}
                      alt={section.imageAlt}
                      width={900}
                      height={600}
                      sizes="(max-width: 640px) 200px, (max-width: 1024px) 384px, 448px"
                      className="h-auto w-full object-contain drop-shadow-[0_24px_36px_rgba(16,32,24,0.2)]"
                    />
                  </div>
                </div>
              </PixelReveal>
            </div>

            {/* Clean White Content Half (Title + Short Copy + Link) */}
            <div
              className={`flex items-center bg-white px-5 py-12 sm:px-12 sm:py-20 lg:px-16 lg:py-24 ${
                isColorLeft ? "lg:order-2" : "lg:order-1"
              }`}
            >
              <div className="mx-auto w-full max-w-md">
                <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#102018] sm:text-4xl sm:leading-[1.15]">
                  {section.title}
                </h2>
                <p className="mt-4 text-base font-normal leading-relaxed text-[#4A5D53]">
                  {section.description}
                </p>
                <div className="mt-7">
                  <Link
                    href="/craft"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#102018] bg-white px-5 py-2.5 text-sm font-semibold text-[#102018] shadow-[3px_3px_0px_#102018]"
                  >
                    Browse {section.discipline} components
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
