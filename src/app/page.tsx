import { HardwareCircularShowcase } from "@/components/HardwareCircularShowcase";
import { HeroSection } from "@/components/HeroSection";
import { LandingCtaBand } from "@/components/LandingCtaBand";
import { MembersBehindSection } from "@/components/MembersBehindSection";
import { SiteFooter } from "@/components/SiteFooter";
import TextLoop from "@/components/TextLoop";

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-[#102018]">
      <HeroSection />
      <section
        className="flex h-[56px] w-full items-center justify-center overflow-hidden bg-white sm:h-[68px]"
        aria-label="Hardware disciplines ribbon"
      >
        <div className="w-[1080px] shrink-0 lg:w-full">
          <TextLoop
            text="BUILDMATES ✦ ARDUINO ✦ RASPBERRY PI ✦ 3D PRINTING ✦ VLSI ✦ IOT"
            shape="line"
            speed={85}
            direction="forward"
            separator="✦"
            curviness={0}
            tilt={0}
            fontSize={17}
            fontWeight={600}
            letterSpacing={2.2}
            uppercase
            color="#102018"
            ribbon
            ribbonColor="#9EFF75"
            ribbonWidth={36}
            edgeFade={0}
            cross={false}
            draggable
            scrollBoost={0.45}
            outline={false}
            pauseOnHover
          />
        </div>
      </section>
      <HardwareCircularShowcase />
      <MembersBehindSection />
      <LandingCtaBand />
      <SiteFooter />
    </main>
  );
}
