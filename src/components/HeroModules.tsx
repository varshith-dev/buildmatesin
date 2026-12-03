import Image from "next/image";
import React from "react";

interface ModuleItem {
  src: string;
  positionClass: string;
  animClass: string;
  delay: string;
  cutoutColor: string;
}

function makeCutoutFilter(color: string) {
  return {
    filter: `drop-shadow(2px 2px 0 ${color}) drop-shadow(-2px -2px 0 ${color}) drop-shadow(2px -2px 0 ${color}) drop-shadow(-2px 2px 0 ${color}) drop-shadow(0 8px 14px rgba(4, 36, 24, 0.34))`,
  };
}

const MODULES: ModuleItem[] = [
  // Left flank (4 modules)
  {
    src: "/modules/oled.png",
    positionClass: "top-16 left-5 w-20 lg:top-18 lg:left-10 lg:w-24",
    animClass: "animate-drift-a",
    delay: "80ms",
    cutoutColor: "#67F5D6",
  },
  {
    src: "/modules/3d-printer.png",
    positionClass: "top-18 left-[16%] w-24 lg:top-20 lg:left-[18%] lg:w-28",
    animClass: "animate-drift-g",
    delay: "160ms",
    cutoutColor: "#D4B3FF",
  },
  {
    src: "/modules/arduino.png",
    positionClass: "bottom-8 left-4 w-36 lg:bottom-10 lg:left-8 lg:w-44",
    animClass: "animate-drift-b",
    delay: "220ms",
    cutoutColor: "#FFB86B",
  },
  {
    src: "/modules/led.png",
    positionClass: "bottom-28 left-[18%] w-14 lg:bottom-32 lg:left-[21%] lg:w-18",
    animClass: "animate-drift-c",
    delay: "320ms",
    cutoutColor: "#FFF07C",
  },
  // Right flank (4 modules)
  {
    src: "/modules/iot-sensor.png",
    positionClass: "top-16 right-[16%] w-20 lg:top-18 lg:right-[18%] lg:w-24",
    animClass: "animate-drift-d",
    delay: "140ms",
    cutoutColor: "#E9FFF5",
  },
  {
    src: "/modules/robotic-arm.png",
    positionClass: "top-16 right-5 w-24 lg:top-18 lg:right-10 lg:w-28",
    animClass: "animate-drift-h",
    delay: "200ms",
    cutoutColor: "#86EFAC",
  },
  {
    src: "/modules/raspberry-pi.png",
    positionClass: "bottom-20 right-4 w-36 lg:bottom-24 lg:right-8 lg:w-44",
    animClass: "animate-drift-e",
    delay: "280ms",
    cutoutColor: "#FF94A8",
  },
  {
    src: "/modules/gear.png",
    positionClass: "bottom-4 right-[18%] w-20 lg:bottom-6 lg:right-[20%] lg:w-24",
    animClass: "animate-drift-f",
    delay: "360ms",
    cutoutColor: "#7CC8FF",
  },
];

export function HeroModules() {
  return (
    <>
      {/* Mobile Compact Modules (2 clean flanking cutouts) */}
      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden md:hidden"
        aria-hidden="true"
      >
        <div
          className="animate-module-rise absolute bottom-14 -left-3 w-28"
          style={{ animationDelay: "100ms" }}
        >
          <div className="animate-drift-b" style={makeCutoutFilter("#FFB86B")}>
            <Image
              src="/modules/arduino.png"
              alt=""
              width={240}
              height={160}
              sizes="120px"
              quality={75}
              className="h-auto w-full"
            />
          </div>
        </div>
        <div
          className="animate-module-rise absolute bottom-14 -right-3 w-28"
          style={{ animationDelay: "180ms" }}
        >
          <div className="animate-drift-e" style={makeCutoutFilter("#FF94A8")}>
            <Image
              src="/modules/raspberry-pi.png"
              alt=""
              width={240}
              height={160}
              sizes="120px"
              quality={75}
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>

      {/* Desktop & Tablet Modules */}
      <div
        className="pointer-events-none absolute inset-0 z-10 hidden overflow-hidden md:block"
        aria-hidden="true"
      >
        {MODULES.map((mod) => (
          <div
            key={mod.src}
            className={`animate-module-rise absolute ${mod.positionClass}`}
            style={{ animationDelay: mod.delay }}
          >
            <div className={mod.animClass} style={makeCutoutFilter(mod.cutoutColor)}>
              <Image
                src={mod.src}
                alt=""
                width={320}
                height={213}
                sizes="200px"
                quality={75}
                className="h-auto w-full"
              />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
