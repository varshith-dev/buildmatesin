"use client";

import React, { useState } from "react";
import {
  BoltIcon,
  CircuitIcon,
  CpuIcon,
  GearIcon,
  Layers3DIcon,
} from "./Icons";

interface TrackSpec {
  id: string;
  label: string;
  title: string;
  summary: string;
  platforms: string[];
  sprintFocus: string;
  deliverables: string[];
  sampleStack: string;
}

const TRACKS: TrackSpec[] = [
  {
    id: "iot",
    label: "IoT & Embedded",
    title: "Connected Nodes, Firmware & Edge Compute",
    summary:
      "From bare-metal Arduino sensors to Raspberry Pi edge gateways, MQTT telemetry, and low-power LoRaWAN field nodes.",
    platforms: ["Arduino / AVR", "ESP32-S3", "Raspberry Pi 5", "RP2040", "STM32"],
    sprintFocus: "Weekend telemetry mesh & solar battery-life optimization",
    deliverables: [
      "Pinout & power-budget sheet",
      "Clean C++ / MicroPython firmware repo",
      "Field-tested enclosure + antenna mount",
    ],
    sampleStack: "ESP32-S3 · BME688 · LoRa SX1262 · MQTT",
  },
  {
    id: "3dprint",
    label: "3D Printing & CAD",
    title: "Functional Enclosures, Tolerances & Mechanisms",
    summary:
      "Design-for-additive parts that actually snap together: heat-set inserts, compliant mechanisms, multi-material jigs, and kinematics.",
    platforms: ["Onshape / Fusion", "FreeCAD", "Klipper", "Bambu / Voron", "PETG / ASA / PA-CF"],
    sprintFocus: "Snap-fit enclosure tolerances & print-in-place planetary gearboxes",
    deliverables: [
      "Parametric STEP + STL assembly",
      "Slicer profile & infill stress notes",
      "Fastener & heat-set BOM",
    ],
    sampleStack: "STEP · PETG-CF · M3 Brass Inserts · 0.2mm Clearance",
  },
  {
    id: "vlsi",
    label: "VLSI & FPGA",
    title: "RTL Design, Verification & Open Silicon",
    summary:
      "Write synthesizable Verilog and SystemVerilog, simulate waveforms, prototype on FPGAs, and prepare open-PDK ASIC tapeouts.",
    platforms: ["Verilog / SV", "Verilator", "OpenLane", "Sky130 PDK", "Lattice iCE40"],
    sprintFocus: "UART + SPI peripheral block verification & TinyTapeout prep",
    deliverables: [
      "Synthesizable RTL + testbench",
      "GTKWave timing & coverage trace",
      "GDSII / bitstream build recipe",
    ],
    sampleStack: "SystemVerilog · Verilator · OpenLane · Sky130",
  },
  {
    id: "electrical",
    label: "Electrical & PCB",
    title: "Schematics, Multi-Layer Layout & Bench Bring-Up",
    summary:
      "Turn breadboard rats-nests into 2- and 4-layer KiCad boards with proper decoupling, buck converters, ESD protection, and probe points.",
    platforms: ["KiCad 8", "LTspice", "Oscilloscope / Logic Analyzer", "USB-PD", "BLDC Drivers"],
    sprintFocus: "4-layer mixed-signal layout review & thermal load testing",
    deliverables: [
      "Annotated schematic & ERC-clean PCB",
      "Gerber + pick-and-place BOM",
      "Bring-up checklist & scope captures",
    ],
    sampleStack: "KiCad 8 · 4-Layer FR4 · TPS5430 · STM32G4",
  },
  {
    id: "mechanical",
    label: "Mechanical & Robotics",
    title: "Actuators, Frames & Closed-Loop Motion",
    summary:
      "Combine structural aluminum extrusions, CNC brackets, stepper/BLDC drives, and IMU feedback into repeatable mechatronic rigs.",
    platforms: ["ROS 2", "FOC / SimpleFOC", "2020 Extrusion", "NEMA 17 / ODrive", "CAN Bus"],
    sprintFocus: "2-DOF belt-driven plotter & PID tuning on live hardware",
    deliverables: [
      "CAD assembly & kinematic diagram",
      "Wiring harness & fuse spec",
      "Closed-loop step-response log",
    ],
    sampleStack: "CAN-FD · AS5048A Encoder · BLDC · 2020 Frame",
  },
];

function getTrackIcon(id: string) {
  switch (id) {
    case "iot":
      return <CpuIcon className="h-4 w-4" />;
    case "3dprint":
      return <Layers3DIcon className="h-4 w-4" />;
    case "vlsi":
      return <CircuitIcon className="h-4 w-4" />;
    case "electrical":
      return <BoltIcon className="h-4 w-4" />;
    default:
      return <GearIcon className="h-4 w-4" />;
  }
}

export function TracksWorkbench() {
  const [activeId, setActiveId] = useState<string>("iot");
  const active = TRACKS.find((t) => t.id === activeId) ?? TRACKS[0];

  return (
    <section id="tracks" className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-[-0.02em] text-[#102018] sm:text-4xl">
          Five disciplines under one roof.
        </h2>
        <p className="mt-3 text-base leading-relaxed text-[#455A4F]">
          Real hardware rarely stays in one lane. Pick a track to see the tools,
          sprint cadence, and artifacts members ship together.
        </p>
      </div>

      {/* Centered Discipline Tabs */}
      <div
        role="tablist"
        aria-label="Engineering tracks"
        className="mt-9 flex flex-wrap justify-center gap-2"
      >
        {TRACKS.map((track) => {
          const isActive = track.id === active.id;
          return (
            <button
              key={track.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(track.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F7B4F] ${
                isActive
                  ? "bg-[#0B3B28] text-white shadow-sm"
                  : "border border-[#DDE6E0] bg-white text-[#234535] hover:border-[#0F7B4F]/40 hover:bg-[#F5F8F6]"
              }`}
            >
              {getTrackIcon(track.id)}
              {track.label}
            </button>
          );
        })}
      </div>

      {/* Active Track Spec Sheet */}
      <div
        role="tabpanel"
        className="mt-8 grid gap-8 rounded-3xl border border-[#DDE6E0] bg-[#F7FAF8] p-6 shadow-[0_2px_14px_rgba(16,32,24,0.03)] sm:p-9 lg:grid-cols-12"
      >
        <div className="flex flex-col justify-center lg:col-span-7">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#0F7B4F]">
            <span>TRACK SPEC</span>
            <span aria-hidden="true">/</span>
            <span>{active.label.toUpperCase()}</span>
          </div>

          <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#102018]">
            {active.title}
          </h3>

          <p className="mt-3 max-w-xl text-base leading-relaxed text-[#455A4F]">
            {active.summary}
          </p>

          <div className="mt-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#455A4F]">
              Common platforms &amp; tools
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {active.platforms.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[#DDE6E0] bg-white px-3.5 py-1.5 font-mono text-xs text-[#102018]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-[#DDE6E0] bg-white p-6 lg:col-span-5">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#0F7B4F]">
              Weekend Bench Sprint
            </div>
            <p className="mt-1.5 text-sm font-medium text-[#102018]">
              {active.sprintFocus}
            </p>

            <div className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#455A4F]">
              What builders share
            </div>
            <ul className="mt-2.5 space-y-2.5">
              {active.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-[#234535]"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F7B4F]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t border-[#EDF2EF] pt-4">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#455A4F]">
              Example Stack
            </div>
            <div className="mt-1 font-mono text-xs text-[#102018]">
              {active.sampleStack}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
