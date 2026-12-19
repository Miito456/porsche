import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  MODELS,
  PACKS,
  PAINTS,
  formatEuro,
  type ModelKey,
  type PackKey,
  type PaintKey,
} from "./data/porscheData";
import { Scroll3DTurntableSection } from "./components/Scroll3DTurntableSection";
import { SplitText } from "./components/reactbits/SplitText";
import { MagneticButton } from "./components/reactbits/MagneticButton";
import { SpotlightCard } from "./components/reactbits/SpotlightCard";
import { CountUpValue } from "./components/reactbits/CountUpValue";
import { ScrollProgressBar } from "./components/reactbits/ScrollProgressBar";

const FILTER_OPTIONS = [
  { key: "all", label: "Todos" },
  { key: "combustion", label: "Atmosférico" },
  { key: "electric", label: "Eléctrico" },
] as const;

type FilterKey = (typeof FILTER_OPTIONS)[number]["key"];

export default function App() {
  const prefersReduced = Boolean(useReducedMotion());
  const heroRef = useRef<HTMLElement>(null);

  const [filter, setFilter] = useState<FilterKey>("all");
  const [selectedModel, setSelectedModel] = useState<ModelKey>("911-gt3");
  const [selectedPaint, setSelectedPaint] = useState<PaintKey>("crayon");
  const [selectedPack, setSelectedPack] = useState<PackKey>("standard");

  const [bookingModel, setBookingModel] = useState("Porsche 911 GT3");
  const [bookingName, setBookingName] = useState("");
  const [bookingEmail, setBookingEmail] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");
  const [syncedFlash, setSyncedFlash] = useState(false);

  // Smooth inertial scrolling via Lenis + synced deep-link hash/query jump
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialTargetId =
      params.get("section") || window.location.hash.replace(/^#/, "");

    if (prefersReduced) {
      if (initialTargetId) {
        const el = document.getElementById(initialTargetId);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 68;
          window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
        }
      }
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    if (initialTargetId) {
      const el = document.getElementById(initialTargetId);
      if (el) {
        const extraOffset = initialTargetId === "experiencia-3d" ? 420 : -68;
        lenis.scrollTo(el, { immediate: true, offset: extraOffset });
      }
    }

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [prefersReduced]);

  // Hero scroll-linked parallax & scale
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImgY = useTransform(heroScroll, [0, 1], ["0%", "18%"]);
  const heroImgScale = useTransform(heroScroll, [0, 1], [1, 1.12]);
  const heroTextY = useTransform(heroScroll, [0, 1], ["0%", "26%"]);
  const heroTextOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.15]);

  const filteredModels = MODELS.filter(
    (m) => filter === "all" || m.category === filter
  );

  const activeModel = MODELS.find((m) => m.key === selectedModel) ?? MODELS[0];
  const activePaint = PAINTS[selectedPaint];
  const activePack = PACKS[selectedPack];
  const totalPrice = activeModel.basePrice + activePaint.price + activePack.price;
  const totalWeight = activeModel.weightKg + activePack.weightDelta;

  const handleAttachConfig = () => {
    const label = `${activeModel.name} (${activePaint.label}, ${activePack.label}, ${formatEuro(totalPrice)})`;
    setBookingModel(label);
    setSyncedFlash(true);
    setTimeout(() => setSyncedFlash(false), 1500);
    document.getElementById("visita")?.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingSuccess("");
    if (bookingName.trim().length < 2) {
      setBookingError("Introduce tu nombre completo para registrar la cita.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingEmail.trim())) {
      setBookingError("Introduce un correo electrónico válido.");
      return;
    }
    if (!bookingDate) {
      setBookingError("Selecciona una fecha para tu visita privada.");
      return;
    }
    setBookingError("");
    setBookingSuccess(
      `Cita confirmada para ${bookingModel} el ${bookingDate}. Demostración interactiva local.`
    );
    setBookingName("");
    setBookingEmail("");
    setBookingDate("");
  };

  return (
    <div className="min-h-screen bg-[#0c0d0f] text-[#f5f4f1]">
      <ScrollProgressBar />

      {/* Integrated Obsidian Header */}
      <header className="sticky top-0 z-40 border-b border-[#272a31] bg-[#0c0d0f]/92 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between px-6 md:px-12">
          <a
            href="#inicio"
            className="font-display text-lg font-bold tracking-[-0.02em] text-[#f5f4f1] no-underline"
          >
            Zentrum Stuttgart
          </a>
          <nav aria-label="Principal" className="hidden md:block">
            <ul className="flex items-center gap-8 text-sm font-medium text-[#a9acb5]">
              <li>
                <a href="#experiencia-3d" className="transition-colors hover:text-[#f5f4f1]">
                  Estudio 3D
                </a>
              </li>
              <li>
                <a href="#modelos" className="transition-colors hover:text-[#f5f4f1]">
                  Modelos
                </a>
              </li>
              <li>
                <a href="#atelier" className="transition-colors hover:text-[#f5f4f1]">
                  Atelier
                </a>
              </li>
            </ul>
          </nav>
          <MagneticButton
            href="#visita"
            className="inline-flex min-h-[42px] items-center justify-center rounded-sm bg-[#c8102e] px-5 text-sm font-medium text-white transition-colors hover:bg-[#a00c24]"
          >
            Reservar prueba
          </MagneticButton>
        </div>
      </header>

      <main>
        {/* Peak 1: Full-Bleed Parallax Cinema Hero */}
        <section
          id="inicio"
          ref={heroRef}
          aria-labelledby="hero-heading"
          className="relative flex h-[calc(100svh-68px)] min-h-[620px] max-h-[860px] items-end overflow-hidden bg-[#0c0d0f]"
        >
          <motion.div
            aria-hidden="true"
            className="absolute inset-0"
            style={prefersReduced ? undefined : { y: heroImgY, scale: heroImgScale }}
          >
            <img
              src="/images/hero-911-gt3.jpg"
              alt=""
              className="h-full w-full object-cover object-[center_46%]"
            />
          </motion.div>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0c0d0f] via-[#0c0d0f]/55 to-[#0c0d0f]/25"
          />

          <motion.div
            style={
              prefersReduced ? undefined : { y: heroTextY, opacity: heroTextOpacity }
            }
            className="relative z-10 mx-auto w-full max-w-[1320px] px-6 pb-12 pt-16 md:px-12"
          >
            <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <SplitText
                  as="h1"
                  text="911 GT3. Nacido en circuito."
                  className="font-display text-5xl font-bold leading-[0.95] tracking-[-0.04em] text-[#f5f4f1] sm:text-6xl lg:text-[5.25rem]"
                />
                <motion.p
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-5 max-w-[40ch] text-lg text-[#c7cad2]"
                >
                  Motor bóxer atmosférico de 510 CV disponible para entrega inmediata.
                </motion.p>
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-7 flex flex-wrap gap-3"
                >
                  <MagneticButton
                    href="#experiencia-3d"
                    className="inline-flex min-h-[46px] items-center justify-center rounded-sm bg-[#c8102e] px-6 text-sm font-medium text-white transition-colors hover:bg-[#a00c24]"
                  >
                    Girar en 3D con scroll
                  </MagneticButton>
                  <MagneticButton
                    href="#modelos"
                    className="inline-flex min-h-[46px] items-center justify-center rounded-sm border border-[#4a4e58] px-6 text-sm font-medium text-[#f5f4f1] transition-colors hover:border-[#f5f4f1]"
                  >
                    Ver inventario
                  </MagneticButton>
                </motion.div>
              </div>

              <motion.dl
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-3 gap-6 border-t border-[#2d313a] pt-6 lg:col-span-5"
              >
                <div>
                  <dt className="text-xs text-[#a9acb5]">Potencia</dt>
                  <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-[#f5f4f1] md:text-3xl">
                    510 CV
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#a9acb5]">0 a 100 km/h</dt>
                  <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-[#f5f4f1] md:text-3xl">
                    3,4 s
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#a9acb5]">Velocidad</dt>
                  <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-[#f5f4f1] md:text-3xl">
                    318 km/h
                  </dd>
                </div>
              </motion.dl>
            </div>
          </motion.div>
        </section>

        {/* Peak 2: Pinned 300vh Scroll-Spinning 3D WebGL Porsche Stage */}
        <Scroll3DTurntableSection
          paintKey={selectedPaint}
          packKey={selectedPack}
          onPaintChange={setSelectedPaint}
          onPackChange={setSelectedPack}
        />

        {/* Peak 3: Alabaster Editorial Inventory with Motion layoutId & SpotlightCard */}
        <section
          id="modelos"
          aria-labelledby="modelos-heading"
          className="scroll-mt-[68px] bg-[#f5f4f1] py-24 text-[#0e0e10]"
        >
          <div className="mx-auto max-w-[1320px] px-6 md:px-12">
            <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#0e0e10] pb-8">
              <SplitText
                as="h2"
                text="Inventario seleccionado"
                className="font-display text-3xl font-bold tracking-[-0.03em] text-[#0e0e10] md:text-5xl"
              />

              {/* Shared-element layoutId spring filter tabs */}
              <div
                className="inline-flex rounded-sm border border-[#d6d3cb] bg-[#eceae4] p-1"
                role="group"
                aria-label="Filtrar modelos por propulsión"
              >
                {FILTER_OPTIONS.map((opt) => {
                  const active = filter === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setFilter(opt.key)}
                      aria-pressed={active}
                      className={`relative rounded-[2px] px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                        active ? "text-white" : "text-[#424349] hover:text-[#0e0e10]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="inventory-filter-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-[2px] bg-[#0e0e10]"
                        />
                      )}
                      <span className="relative z-10">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <motion.div layout className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filteredModels.map((car) => (
                  <motion.div
                    key={car.key}
                    layout
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
                    animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 260, damping: 28 }}
                  >
                    <SpotlightCard
                      spotlightColor="rgba(200, 16, 46, 0.08)"
                      className="flex h-full flex-col justify-between rounded-sm border border-[#dedcd6] bg-[#fdfdfc]"
                    >
                      <div>
                        <div className="aspect-[4/3] overflow-hidden border-b border-[#dedcd6] bg-[#eae8e2]">
                          <img
                            src={car.image}
                            alt={car.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="p-6">
                          <div className="flex items-baseline justify-between gap-4">
                            <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#0e0e10]">
                              {car.shortName}
                            </h3>
                            <span className="font-display text-lg font-semibold tabular-nums text-[#0e0e10]">
                              {formatEuro(car.basePrice)}
                            </span>
                          </div>
                          <p className="mt-3 text-sm leading-relaxed text-[#424349]">
                            {car.description}
                          </p>
                          <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-[#dedcd6] py-4 text-sm">
                            <div>
                              <dt className="text-xs text-[#666870]">Potencia</dt>
                              <dd className="font-display font-semibold tabular-nums">
                                {car.power}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-[#666870]">0 a 100 km/h</dt>
                              <dd className="font-display font-semibold tabular-nums">
                                {car.accel}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-[#666870]">Transmisión</dt>
                              <dd className="font-medium">{car.transmission}</dd>
                            </div>
                            <div>
                              <dt className="text-xs text-[#666870]">Entrega</dt>
                              <dd className="font-medium">{car.delivery}</dd>
                            </div>
                          </dl>
                        </div>
                      </div>

                      <div className="flex gap-3 px-6 pb-6">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedModel(car.key);
                            document.getElementById("atelier")?.scrollIntoView({
                              behavior: prefersReduced ? "auto" : "smooth",
                            });
                          }}
                          className="flex-1 rounded-sm bg-[#c8102e] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#a00c24] cursor-pointer"
                        >
                          Configurar
                        </button>
                        <a
                          href="#visita"
                          onClick={() => setBookingModel(car.name)}
                          className="rounded-sm border border-[#bdb9b0] px-4 py-2.5 text-sm font-medium text-[#0e0e10] transition-colors hover:border-[#0e0e10]"
                        >
                          Visita
                        </a>
                      </div>
                    </SpotlightCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        </section>

        {/* Peak 4: Synchronized Obsidian Atelier with Shutter Transitions & Spring Odometer */}
        <section
          id="atelier"
          aria-labelledby="atelier-heading"
          className="scroll-mt-[68px] bg-[#0c0d0f] py-24 text-[#f5f4f1]"
        >
          <div className="mx-auto max-w-[1320px] px-6 md:px-12">
            <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#272a31] pb-8">
              <SplitText
                as="h2"
                text="Atelier de especificación"
                className="font-display text-3xl font-bold tracking-[-0.03em] text-[#f5f4f1] md:text-5xl"
              />
              <p className="max-w-md text-sm text-[#a9acb5]">
                Sincronizado en tiempo real con el modelo 3D: cada pintura y paquete actualiza precio, peso y ficha de visita.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="space-y-8 lg:col-span-6">
                {/* Model picker */}
                <div>
                  <div className="mb-3 text-sm font-medium text-[#a9acb5]">Modelo base</div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {MODELS.map((car) => {
                      const active = selectedModel === car.key;
                      return (
                        <button
                          key={car.key}
                          type="button"
                          onClick={() => setSelectedModel(car.key)}
                          aria-pressed={active}
                          className="relative rounded-sm border border-[#272a31] bg-[#16181c] p-4 text-left transition-colors hover:border-[#6a6f7d] cursor-pointer"
                        >
                          {active && (
                            <motion.span
                              layoutId="atelier-model-ring"
                              transition={{ type: "spring", stiffness: 360, damping: 30 }}
                              className="pointer-events-none absolute inset-0 rounded-sm border-2 border-[#c8102e]"
                            />
                          )}
                          <div className="font-display text-sm font-semibold text-[#f5f4f1]">
                            {car.shortName}
                          </div>
                          <div className="mt-1 text-xs tabular-nums text-[#a9acb5]">
                            {formatEuro(car.basePrice)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Paint picker */}
                <div>
                  <div className="mb-3 text-sm font-medium text-[#a9acb5]">Pintura exterior</div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {(Object.keys(PAINTS) as PaintKey[]).map((key) => {
                      const p = PAINTS[key];
                      const active = selectedPaint === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedPaint(key)}
                          aria-pressed={active}
                          className="relative rounded-sm border border-[#272a31] bg-[#16181c] p-3.5 text-left transition-colors hover:border-[#6a6f7d] cursor-pointer"
                        >
                          {active && (
                            <motion.span
                              layoutId="atelier-paint-ring"
                              transition={{ type: "spring", stiffness: 360, damping: 30 }}
                              className="pointer-events-none absolute inset-0 rounded-sm border-2 border-[#c8102e]"
                            />
                          )}
                          <span
                            className="mb-2.5 block h-4 w-7 rounded-[2px] border border-white/20"
                            style={{ backgroundColor: p.swatchHex }}
                            aria-hidden="true"
                          />
                          <div className="text-sm font-semibold text-[#f5f4f1]">{p.label}</div>
                          <div className="text-xs tabular-nums text-[#a9acb5]">
                            {p.price > 0 ? `+ ${formatEuro(p.price)}` : "Incluida"}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Technical package picker */}
                <div>
                  <div className="mb-3 text-sm font-medium text-[#a9acb5]">Paquete técnico</div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(Object.keys(PACKS) as PackKey[]).map((key) => {
                      const pack = PACKS[key];
                      const active = selectedPack === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedPack(key)}
                          aria-pressed={active}
                          className="relative rounded-sm border border-[#272a31] bg-[#16181c] p-4 text-left transition-colors hover:border-[#6a6f7d] cursor-pointer"
                        >
                          {active && (
                            <motion.span
                              layoutId="atelier-pack-ring"
                              transition={{ type: "spring", stiffness: 360, damping: 30 }}
                              className="pointer-events-none absolute inset-0 rounded-sm border-2 border-[#c8102e]"
                            />
                          )}
                          <div className="text-sm font-semibold text-[#f5f4f1]">{pack.label}</div>
                          <div className="mt-1 text-xs tabular-nums text-[#a9acb5]">
                            {pack.price > 0
                              ? `+ ${formatEuro(pack.price)} (${pack.weightDelta} kg)`
                              : "Incluido"}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right live shutter preview + spring odometer */}
              <div className="lg:col-span-6">
                <div className="rounded-sm border border-[#272a31] bg-[#16181c] p-6">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-[2px] border border-[#272a31] bg-[#0c0d0f]">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeModel.key}
                        src={activeModel.image}
                        alt={activeModel.name}
                        initial={
                          prefersReduced
                            ? { opacity: 0 }
                            : {
                                clipPath: "inset(0 0 0 100%)",
                                scale: 1.07,
                                filter: "blur(6px)",
                              }
                        }
                        animate={
                          prefersReduced
                            ? { opacity: 1 }
                            : {
                                clipPath: "inset(0 0 0 0%)",
                                scale: 1,
                                filter: "blur(0px)",
                              }
                        }
                        exit={
                          prefersReduced
                            ? { opacity: 0 }
                            : { opacity: 0.25, scale: 0.985, filter: "blur(4px)" }
                        }
                        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full w-full object-cover"
                      />
                    </AnimatePresence>
                  </div>

                  {/* Paint finish accent sweep */}
                  <motion.div
                    key={activePaint.key}
                    initial={prefersReduced ? false : { scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-4 h-1 w-full origin-left rounded-sm"
                    style={{ backgroundColor: activePaint.swatchHex }}
                  />

                  <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4">
                    <h3 className="font-display text-2xl font-bold text-[#f5f4f1]">
                      {activeModel.name}
                    </h3>
                    <CountUpValue
                      value={totalPrice}
                      formatter={formatEuro}
                      className="font-display text-2xl font-bold text-[#f5f4f1]"
                    />
                  </div>

                  <dl className="mt-5 space-y-2.5 border-y border-[#272a31] py-4 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-[#a9acb5]">Pintura</dt>
                      <dd className="font-medium text-[#f5f4f1]">{activePaint.label}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#a9acb5]">Paquete</dt>
                      <dd className="font-medium text-[#f5f4f1]">{activePack.label}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#a9acb5]">Potencia</dt>
                      <dd className="font-medium tabular-nums text-[#f5f4f1]">
                        {activeModel.power}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#a9acb5]">Peso DIN</dt>
                      <dd className="font-medium text-[#f5f4f1]">
                        <CountUpValue
                          value={totalWeight}
                          formatter={(v) =>
                            `${new Intl.NumberFormat("es-ES").format(Math.round(v))} kg`
                          }
                        />
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6">
                    <MagneticButton
                      onClick={handleAttachConfig}
                      className="inline-flex min-h-[46px] w-full items-center justify-center rounded-sm bg-[#c8102e] px-6 text-sm font-medium text-white transition-colors hover:bg-[#a00c24] cursor-pointer"
                    >
                      Adjuntar configuración a mi visita
                    </MagneticButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet Gallery Booking Section */}
        <section
          id="visita"
          aria-labelledby="visita-heading"
          className="bg-[#f5f4f1] py-24 text-[#0e0e10]"
        >
          <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-12 px-6 md:px-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SplitText
                as="h2"
                text="Agenda una visita privada"
                className="font-display text-3xl font-bold tracking-[-0.03em] text-[#0e0e10] md:text-5xl"
              />
              <p className="mt-4 text-base text-[#424349]">
                Reserva una sesión individual en el showroom para revisar el vehículo y confirmar tu configuración Exclusive Manufaktur.
              </p>
            </div>

            <form
              onSubmit={handleBookingSubmit}
              noValidate
              className="grid grid-cols-1 gap-5 rounded-sm border border-[#dedcd6] bg-[#fdfdfc] p-7 sm:grid-cols-2 lg:col-span-7"
            >
              <div className="sm:col-span-2">
                <label
                  htmlFor="booking-model"
                  className="mb-1.5 block text-sm font-medium text-[#0e0e10]"
                >
                  Modelo y configuración
                </label>
                <motion.input
                  id="booking-model"
                  type="text"
                  value={bookingModel}
                  onChange={(e) => setBookingModel(e.target.value)}
                  animate={
                    syncedFlash && !prefersReduced
                      ? { scale: [1, 1.015, 1] }
                      : undefined
                  }
                  transition={{ duration: 0.35 }}
                  className={`min-h-[44px] w-full rounded-sm border bg-white px-3.5 text-sm text-[#0e0e10] transition-colors ${
                    syncedFlash ? "border-[#c8102e]" : "border-[#bdb9b0]"
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="booking-name"
                  className="mb-1.5 block text-sm font-medium text-[#0e0e10]"
                >
                  Nombre completo
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={bookingName}
                  onChange={(e) => setBookingName(e.target.value)}
                  placeholder="Ej. Carlos Mendoza"
                  className="min-h-[44px] w-full rounded-sm border border-[#bdb9b0] bg-white px-3.5 text-sm text-[#0e0e10]"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-email"
                  className="mb-1.5 block text-sm font-medium text-[#0e0e10]"
                >
                  Correo electrónico
                </label>
                <input
                  id="booking-email"
                  type="email"
                  value={bookingEmail}
                  onChange={(e) => setBookingEmail(e.target.value)}
                  placeholder="nombre@correo.com"
                  className="min-h-[44px] w-full rounded-sm border border-[#bdb9b0] bg-white px-3.5 text-sm text-[#0e0e10]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="booking-date"
                  className="mb-1.5 block text-sm font-medium text-[#0e0e10]"
                >
                  Fecha preferida
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="min-h-[44px] w-full rounded-sm border border-[#bdb9b0] bg-white px-3.5 text-sm text-[#0e0e10]"
                />
              </div>

              <div className="sm:col-span-2">
                <MagneticButton
                  type="submit"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-sm bg-[#c8102e] px-7 text-sm font-medium text-white transition-colors hover:bg-[#a00c24] cursor-pointer"
                >
                  Confirmar cita
                </MagneticButton>
              </div>

              {bookingError && (
                <p role="alert" className="text-sm font-medium text-[#b80f28] sm:col-span-2">
                  {bookingError}
                </p>
              )}
              {bookingSuccess && (
                <motion.p
                  role="status"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm font-medium text-[#1b6e42] sm:col-span-2"
                >
                  {bookingSuccess}
                </motion.p>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#272a31] bg-[#0c0d0f] py-10 text-[#a9acb5]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-baseline justify-between gap-4 px-6 md:px-12">
          <span className="font-display text-base font-bold text-[#f5f4f1]">
            Zentrum Stuttgart
          </span>
          <p className="text-sm">
            Demo construida con React, Motion, React Three Fiber, Postprocessing, Lenis y DESIGN.md. Modelo 3D Porsche 911 (992) GT3 RS por Black Snow (CC-BY-4.0).
          </p>
        </div>
      </footer>
    </div>
  );
}
