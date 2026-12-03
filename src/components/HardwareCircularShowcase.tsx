"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import Grainient from "./Grainient";
import { ArrowRightIcon } from "./Icons";

interface ThreadItem {
  id: string;
  image: string;
  alt: string;
  headline: string;
  summary: string;
  stack: string;
  colors: [string, string, string, string];
}

const THREAD_ITEMS: ThreadItem[] = [
  {
    id: "arduino",
    image: "/modules/arduino.png",
    alt: "Arduino microcontroller board",
    headline: "Wire breadboards into field-ready nodes.",
    summary:
      "Debug logic-level shifters, pull-ups, and timing bugs on Arduino, ESP32, and STM32 rigs before committing your harness to a soldered board.",
    stack: "ATmega328P · ESP32 · I2C / SPI / UART",
    colors: ["#F4FCF8", "#DCF5EA", "#A8E9CA", "#5CCFA0"],
  },
  {
    id: "raspberry-pi",
    image: "/modules/raspberry-pi.png",
    alt: "Raspberry Pi single-board computer",
    headline: "Run edge compute right beside the hardware.",
    summary:
      "Pair camera feeds, ROS telemetry, and local dashboards directly with GPIO sensors and real-time microcontroller bridges.",
    stack: "Raspberry Pi · Embedded Linux · Camera CSI",
    colors: ["#F8FFF2", "#E6FFD6", "#C2FA9E", "#8AE85C"],
  },
  {
    id: "3d-printing",
    image: "/modules/3d-printer.png",
    alt: "3D printer hardware",
    headline: "Print enclosures and mechanisms that fit first try.",
    summary:
      "Tune snap-fit clearances, brass heat-set inserts, and rigid PETG or carbon-nylon mounts with makers who iterate on physical parts daily.",
    stack: "CAD · FDM / SLA · Tolerances & Fixtures",
    colors: ["#FFF7F3", "#FFE8DC", "#FFC7AB", "#F59365"],
  },
  {
    id: "vlsi-pcb",
    image: "/modules/motherboard.png",
    alt: "Multi-layer PCB and motherboard",
    headline: "Take KiCad schematics and Verilog to rev-1 silicon.",
    summary:
      "Sanity-check buck converters, impedance-controlled traces, and RTL testbenches with hardware reviewers before sending Gerbers to fab.",
    stack: "KiCad · 4-Layer PCBs · Verilog & JTAG",
    colors: ["#F5F9FF", "#E3EEFF", "#B5D2FF", "#6BA3FA"],
  },
  {
    id: "robotics",
    image: "/modules/robotic-arm.png",
    alt: "Robotic arm actuator",
    headline: "Build actuators, linkages, and closed-loop motion.",
    summary:
      "Size stepper drivers, planetary gearboxes, and magnetic encoders to eliminate backlash and jitter in desktop arms and rovers.",
    stack: "Servos & BLDC · Encoders · Kinematics",
    colors: ["#F8F7FF", "#ECE9FF", "#CCC4FF", "#9487F5"],
  },
  {
    id: "iot-rf",
    image: "/modules/iot-sensor.png",
    alt: "Wireless IoT sensor node",
    headline: "Keep outdoor sensor nodes alive on tiny batteries.",
    summary:
      "Measure deep-sleep microamps, match 433MHz / 868MHz whip antennas, and field-test weatherproof enclosures across real deployments.",
    stack: "LoRa · BLE · Power Profiling",
    colors: ["#FFFDF2", "#FFF4C7", "#FFE380", "#F2C138"],
  },
];

export function HardwareCircularShowcase() {
  return (
    <section className="w-full bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#EDF2EF] pb-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#102018] sm:text-3xl">
              What builders ship here.
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-[#4A5D53] sm:text-base">
              Six hardware disciplines connected from schematic to enclosure.
            </p>
          </div>
          <Link
            href="/craft"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border-2 border-[#102018] bg-white px-5 py-2 text-sm font-semibold text-[#102018] shadow-[3px_3px_0px_#102018] sm:self-auto"
          >
            Browse Craft
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {/* Vertical Thread: Image on Left, Unique Content Beside It on Right */}
        <div className="relative mt-8 pl-6 sm:mt-10 sm:pl-9">
          <div
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-2 w-[2px] bg-[#E4ECE7] sm:left-3"
          />

          <div className="space-y-6 sm:space-y-7">
            {THREAD_ITEMS.map((item) => (
              <div
                key={item.id}
                className="relative grid grid-cols-1 items-center gap-5 sm:grid-cols-[280px_1fr] sm:gap-8"
              >
                {/* Thread Node Dot */}
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -left-[21px] h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#102018] bg-[#9EFF75] sm:-left-[30px]"
                />

                {/* Left Grainient Card Image */}
                <div className="relative flex h-[180px] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#DDE6E0] p-5 sm:h-[196px]">
                  <div className="pointer-events-none absolute inset-0">
                    <Grainient
                      colors={item.colors}
                      angle={55}
                      flow={0.8}
                      silk={0.35}
                      grainAmount={0.08}
                      interactive={false}
                      intro={false}
                    />
                  </div>
                  <Image
                    src={item.image}
                    alt={item.alt}
                    width={220}
                    height={160}
                    className="relative z-10 h-32 w-auto object-contain sm:h-36"
                  />
                </div>

                {/* Right Content Beside Image */}
                <div className="py-1">
                  <h3 className="text-lg font-semibold tracking-[-0.015em] text-[#102018] sm:text-xl">
                    {item.headline}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#4A5D53] sm:text-[0.9375rem]">
                    {item.summary}
                  </p>
                  <p className="mt-2.5 text-xs font-medium text-[#102018]">
                    {item.stack}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
