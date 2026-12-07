"use client";

import dynamic from "next/dynamic";
import { BrandWordmark } from "./brand-wordmark";

const ElectricLogo = dynamic(() => import("./electric-logo"), { ssr: false });

type ProductHeroHeadlineProps = {
  compact?: boolean;
};

export function ProductHeroHeadline({ compact = false }: ProductHeroHeadlineProps) {
  return (
    <div
      className={
        compact
          ? "relative mt-2 min-h-[12rem] sm:min-h-[14rem]"
          : "relative mt-4 min-h-[14rem] sm:min-h-[18rem] md:min-h-[22rem]"
      }
    >
      <div
        className="pointer-events-none absolute inset-0 -left-4 flex items-center justify-center opacity-[0.42] sm:opacity-50"
        aria-hidden
      >
        <div className="h-full w-full max-w-2xl">
          <ElectricLogo
            src="/logo-hero.svg"
            theme="dark"
            color="#ffffff"
            glowColor="#dc2626"
            scale={0.82}
            strands={3}
            bend={0.45}
            crackle={1}
            arcs={0.65}
            speed={1.8}
            interactive={false}
            flicker={0.35}
            fill={0.08}
            intensity={0.95}
            glow={1.2}
            thickness={1.25}
          />
        </div>
      </div>

      <h1
        className={`relative z-10 ${compact ? "text-[clamp(2.5rem,15cqw,7rem)]" : "text-[clamp(3rem,18cqw,9.5rem)]"}`}
      >
        <BrandWordmark inline={false} />
      </h1>
    </div>
  );
}