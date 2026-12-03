"use client";

import React, { useState } from "react";
import { BoltIcon, CpuIcon, Layers3DIcon } from "./Icons";

interface LayerSpec {
  id: string;
  label: string;
  headline: string;
  description: string;
  tools: string[];
  solvedHere: string;
}

const LAYERS: LayerSpec[] = [
  {
    id: "silicon",
    label: "Silicon & PCB",
    headline: "From breadboard rats-nest to clean 4-layer boards.",
    description:
      "Review KiCad schematics, power rails, ESD protection, and RTL/FPGA pinouts with builders who have actually soldered and brought up the board.",
    tools: ["KiCad", "Verilog / FPGA", "Oscilloscope", "USB-PD", "STM32 / ESP32"],
    solvedHere: "Decoupling placement, buck converter noise, impedance & pinout checks.",
  },
  {
    id: "firmware",
    label: "Firmware & IoT",
    headline: "Reliable code on Arduino, Raspberry Pi, and edge nodes.",
    description:
      "Debug I2C/SPI bus timing, low-power sleep modes, MQTT telemetry, and Linux edge services alongside embedded engineers.",
    tools: ["Arduino C++", "Raspberry Pi", "MicroPython", "LoRa / BLE", "MQTT"],
    solvedHere: "Interrupt timing, brownout recovery, OTA updates, and sensor calibration.",
  },
  {
    id: "mechanics",
    label: "3D Print & Mechanics",
    headline: "Enclosures, tolerances, and motion that fit first try.",
    description:
      "Dial in 0.2 mm snap-fit clearances, heat-set brass inserts, stepper mounts, and structural brackets built for real-world stress.",
    tools: ["Fusion / Onshape", "PETG / ASA", "Heat-Set Inserts", "NEMA Steppers", "CNC"],
    solvedHere: "Layer orientation strength, thermal vents, cable routing, and gear backlash.",
  },
];

function LayerIcon({ id }: { id: string }) {
  if (id === "silicon") return <BoltIcon className="h-4 w-4" />;
  if (id === "firmware") return <CpuIcon className="h-4 w-4" />;
  return <Layers3DIcon className="h-4 w-4" />;
}

export function LandingBenchSection() {
  const [activeId, setActiveId] = useState<string>("silicon");
  const active = LAYERS.find((layer) => layer.id === activeId) ?? LAYERS[0];

  return (
    <section className="bg-[#F7FAF8] py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-[-0.02em] text-[#102018] sm:text-4xl">
            Every layer of a real build, in one place.
          </h2>
          <p className="mt-4 text-base font-normal leading-relaxed text-[#4A5D53]">
            Hardware projects don&apos;t stop at code or CAD. BUILDMATES brings
            together the people who wire, print, solder, and verify.
          </p>
        </div>

        {/* Interactive Layer Switcher */}
        <div
          role="tablist"
          aria-label="Hardware build layers"
          className="mt-10 flex flex-wrap justify-center gap-2.5"
        >
          {LAYERS.map((layer) => {
            const isActive = layer.id === active.id;
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(layer.id)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F7B4F] ${
                  isActive
                    ? "bg-[#0B3B28] text-white shadow-sm"
                    : "border border-[#DDE6E0] bg-white text-[#234535] hover:border-[#0F7B4F]/40 hover:bg-[#F2F7F4]"
                }`}
              >
                <LayerIcon id={layer.id} />
                {layer.label}
              </button>
            );
          })}
        </div>

        {/* Active Layer Card */}
        <div
          role="tabpanel"
          className="mt-8 rounded-3xl border border-[#E2EAE5] bg-white p-7 shadow-[0_6px_24px_rgba(16,32,24,0.04)] sm:p-10"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[#102018]">
                {active.headline}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-[#4A5D53]">
                {active.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {active.tools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-[#DDE6E0] bg-[#F7FAF8] px-3.5 py-1.5 text-xs font-medium text-[#102018]"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[#E6EEE9] bg-[#F7FAF8] p-6 lg:col-span-5">
              <div className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0F7B4F]">
                Solved on the bench
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#234535]">
                {active.solvedHere}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
