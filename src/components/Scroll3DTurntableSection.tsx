import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { Camera, Eye, EyeOff, Pause, RotateCw, Sun } from "lucide-react";
import {
  CAMERA_SHOTS,
  LIGHTING_MOODS,
  PAINTS,
  SCROLL_CHAPTERS,
  type CameraShotKey,
  type LightingMoodKey,
  type PackKey,
  type PaintKey,
} from "../data/porscheData";
import { Porsche3DStage } from "./Porsche3DStage";

interface Scroll3DTurntableSectionProps {
  paintKey: PaintKey;
  packKey: PackKey;
  onPaintChange: (paint: PaintKey) => void;
  onPackChange: (pack: PackKey) => void;
}

export function Scroll3DTurntableSection({
  paintKey,
  packKey,
  onPaintChange,
  onPackChange,
}: Scroll3DTurntableSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);
  const prefersReduced = Boolean(useReducedMotion());

  const [chapterIdx, setChapterIdx] = useState(0);
  const [degrees, setDegrees] = useState(0);
  const [autoSpin, setAutoSpin] = useState(false);
  const [lightingMood, setLightingMood] = useState<LightingMoodKey>("stuttgart");
  const [cameraShot, setCameraShot] = useState<CameraShotKey>("scroll");
  const [cleanView, setCleanView] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothBarScale = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    scrollProgressRef.current = latest;
    setDegrees(Math.round(latest * 360));
    const idx = latest < 0.34 ? 0 : latest < 0.68 ? 1 : 2;
    setChapterIdx((prev) => (prev === idx ? prev : idx));
  });

  const activeChapter = SCROLL_CHAPTERS[chapterIdx];
  const isWeissach = packKey === "weissach";

  return (
    <section
      id="experiencia-3d"
      ref={sectionRef}
      aria-labelledby="turntable-heading"
      className="relative h-[320vh] border-t border-[#272a31] bg-[#090b0f] text-[#f5f4f1]"
    >
      <div className="sticky top-[68px] h-[calc(100svh-68px)] min-h-[600px] overflow-hidden">
        {/* Full-bleed WebGL 3D Commercial Studio Canvas */}
        <div className="absolute inset-0">
          <Porsche3DStage
            paintKey={paintKey}
            weissach={isWeissach}
            lightingMood={lightingMood}
            cameraShot={cameraShot}
            scrollProgressRef={scrollProgressRef}
            autoSpin={autoSpin}
            reducedMotion={prefersReduced}
          />
        </div>

        {/* Continuous hairline scroll progress bar across top of studio stage */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 z-20 h-[2px] origin-left bg-[#c8102e]/85"
          style={{ scaleX: smoothBarScale }}
        />

        {/* Floating Clean-View Toggle (Always reachable) */}
        <div className="pointer-events-auto absolute right-6 top-6 z-30 flex items-center gap-2 md:right-12">
          <button
            type="button"
            onClick={() => setCleanView((v) => !v)}
            aria-pressed={cleanView}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[#2b303a] bg-[#111318]/85 px-3.5 text-xs font-medium text-[#f5f4f1] backdrop-blur-md transition-colors hover:border-[#f5f4f1] cursor-pointer"
          >
            {cleanView ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{cleanView ? "Mostrar controles" : "Vista limpia"}</span>
          </button>
        </div>

        {/* Architectural Studio HUD Overlay */}
        <AnimatePresence>
          {!cleanView && (
            <motion.div
              key="studio-hud"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, filter: "blur(6px)" }}
              animate={prefersReduced ? { opacity: 1 } : { opacity: 1, filter: "blur(0px)" }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, filter: "blur(6px)" }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1320px] flex-col justify-between px-6 py-7 md:px-12"
            >
              {/* Top row: title + lighting mood switcher + auto-spin */}
              <div className="flex flex-wrap items-start justify-between gap-4 pr-36">
                <div className="max-w-md">
                  <h2
                    id="turntable-heading"
                    className="font-display text-2xl font-bold tracking-[-0.03em] text-[#f5f4f1] md:text-4xl"
                  >
                    Estudio 360° sincronizado al scroll
                  </h2>
                  <p className="mt-1.5 text-sm text-[#a9acb5]">
                    Desplaza para orbitar en 3 actos, cambia de iluminación o elige un encuadre de cámara.
                  </p>
                </div>

                <div className="pointer-events-auto flex flex-wrap items-center gap-2.5">
                  {/* Lighting Mood Switcher */}
                  <div
                    className="inline-flex items-center gap-1 rounded-sm border border-[#2b303a] bg-[#111318]/85 p-1 backdrop-blur-md"
                    role="group"
                    aria-label="Iluminación de estudio"
                  >
                    <Sun className="ml-2 mr-1 h-3.5 w-3.5 text-[#a9acb5]" aria-hidden="true" />
                    {(Object.keys(LIGHTING_MOODS) as LightingMoodKey[]).map((key) => {
                      const m = LIGHTING_MOODS[key];
                      const active = lightingMood === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setLightingMood(key)}
                          aria-pressed={active}
                          className={`relative rounded-[2px] px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            active ? "text-[#0e0e10]" : "text-[#a9acb5] hover:text-[#f5f4f1]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="lighting-mood-pill"
                              transition={{ type: "spring", stiffness: 380, damping: 32 }}
                              className="absolute inset-0 rounded-[2px] bg-[#f5f4f1]"
                            />
                          )}
                          <span className="relative z-10">{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Live angle + Auto-spin */}
                  <div className="rounded-sm border border-[#2b303a] bg-[#111318]/85 px-3 py-1.5 text-right backdrop-blur-md">
                    <div className="text-[11px] text-[#a9acb5]">Ángulo</div>
                    <div className="font-display text-sm font-semibold tabular-nums text-[#f5f4f1]">
                      {degrees}°
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCameraShot("scroll");
                      setAutoSpin((v) => !v);
                    }}
                    aria-pressed={autoSpin}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border border-[#2b303a] bg-[#111318]/85 px-3.5 text-xs font-medium text-[#f5f4f1] backdrop-blur-md transition-colors hover:border-[#f5f4f1] cursor-pointer"
                  >
                    {autoSpin ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <RotateCw className="h-3.5 w-3.5" />
                    )}
                    <span>{autoSpin ? "Pausar" : "Auto-giro"}</span>
                  </button>
                </div>
              </div>

              {/* Bottom row: optical chapter callout + camera shots & paint/Weissach */}
              <div className="grid grid-cols-1 items-end gap-5 lg:grid-cols-12">
                {/* Chapter narrative with smooth optical blur cross-dissolve */}
                <div className="lg:col-span-5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeChapter.id}
                      initial={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, y: 12, filter: "blur(6px)" }
                      }
                      animate={
                        prefersReduced
                          ? { opacity: 1 }
                          : { opacity: 1, y: 0, filter: "blur(0px)" }
                      }
                      exit={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, y: -10, filter: "blur(4px)" }
                      }
                      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                      className="rounded-sm border border-[#2b303a] bg-[#111318]/82 p-5 backdrop-blur-md"
                    >
                      <div className="flex items-baseline justify-between gap-4 border-b border-[#272a31] pb-2.5">
                        <h3 className="font-display text-lg font-semibold text-[#f5f4f1]">
                          {activeChapter.title}
                        </h3>
                        <span className="font-display text-xs font-medium tabular-nums text-[#a9acb5]">
                          {activeChapter.rangeLabel}
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#a9acb5]">
                        {activeChapter.detail}
                      </p>
                      <div className="mt-3.5 flex items-baseline justify-between">
                        <span className="text-xs text-[#a9acb5]">
                          {activeChapter.metricLabel}
                        </span>
                        <span className="font-display text-xl font-bold tabular-nums text-[#f5f4f1]">
                          {activeChapter.metricValue}
                        </span>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Right stack: Camera angle presets + Live Paint & Weissach */}
                <div className="pointer-events-auto flex flex-col items-start gap-2.5 lg:col-span-7 lg:items-end">
                  {/* Camera Shot Presets */}
                  <div
                    className="inline-flex flex-wrap items-center gap-1 rounded-sm border border-[#2b303a] bg-[#111318]/85 p-1 backdrop-blur-md"
                    role="group"
                    aria-label="Ángulos de cámara 3D"
                  >
                    <Camera
                      className="ml-2 mr-1 h-3.5 w-3.5 text-[#a9acb5]"
                      aria-hidden="true"
                    />
                    {CAMERA_SHOTS.map((shot) => {
                      const active = cameraShot === shot.key;
                      return (
                        <button
                          key={shot.key}
                          type="button"
                          onClick={() => {
                            setCameraShot(shot.key);
                            if (shot.key !== "scroll") setAutoSpin(false);
                          }}
                          aria-pressed={active}
                          className={`relative rounded-[2px] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            active ? "text-white" : "text-[#a9acb5] hover:text-[#f5f4f1]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="camera-shot-pill"
                              transition={{ type: "spring", stiffness: 380, damping: 32 }}
                              className="absolute inset-0 rounded-[2px] bg-[#c8102e]"
                            />
                          )}
                          <span className="relative z-10">{shot.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Paint Swatches + Weissach Toggle */}
                  <div className="flex flex-wrap items-center gap-2 rounded-sm border border-[#2b303a] bg-[#111318]/85 p-2.5 backdrop-blur-md">
                    <div
                      className="flex flex-wrap items-center gap-1.5"
                      role="group"
                      aria-label="Pintura del modelo 3D"
                    >
                      {(Object.keys(PAINTS) as PaintKey[]).map((key) => {
                        const p = PAINTS[key];
                        const selected = paintKey === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => onPaintChange(key)}
                            aria-pressed={selected}
                            className={`relative flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                              selected
                                ? "border-[#c8102e] text-[#f5f4f1]"
                                : "border-[#272a31] text-[#a9acb5] hover:border-[#a9acb5]"
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-[2px] border border-white/25"
                              style={{ backgroundColor: p.swatchHex }}
                              aria-hidden="true"
                            />
                            <span>{p.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => onPackChange(isWeissach ? "standard" : "weissach")}
                      aria-pressed={isWeissach}
                      className={`rounded-sm border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        isWeissach
                          ? "border-[#c8102e] bg-[#c8102e] text-white"
                          : "border-[#272a31] text-[#f5f4f1] hover:border-[#f5f4f1]"
                      }`}
                    >
                      {isWeissach ? "Weissach oscuro activo" : "Paquete oscuro"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
