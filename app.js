const MODELS = {
  "911-gt3": {
    name: "Porsche 911 GT3",
    basePrice: 228500,
    power: "510 CV",
    weightKg: 1435,
    image: "./images/hero-911-gt3.jpg",
    alt: "Vista previa de Porsche 911 GT3 en el Atelier",
  },
  "taycan-turbo-gt": {
    name: "Porsche Taycan Turbo GT",
    basePrice: 248600,
    power: "789 CV",
    weightKg: 2220,
    image: "./images/taycan-turbo-gt.jpg",
    alt: "Vista previa de Porsche Taycan Turbo GT en el Atelier",
  },
  "718-spyder-rs": {
    name: "Porsche 718 Spyder RS",
    basePrice: 180080,
    power: "500 CV",
    weightKg: 1410,
    image: "./images/spyder-rs.jpg",
    alt: "Vista previa de Porsche 718 Spyder RS en el Atelier",
  },
};

const PAINTS = {
  crayon: { label: "Crayón", price: 3850 },
  jet: { label: "Negro Jet", price: 1420 },
  guards: { label: "Rojo Guardia", price: 0 },
};

const PACKS = {
  standard: { label: "Serie", price: 0, weightDelta: 0 },
  weissach: { label: "Weissach carbono", price: 18400, weightDelta: -15 },
};

const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const prefersReducedMotion = () => reducedMotionQuery.matches;

const state = {
  model: "911-gt3",
  paint: "crayon",
  pack: "standard",
  displayedPrice: 228500 + 3850,
  displayedWeight: 1435,
};

let priceRaf = 0;
let weightRaf = 0;
let activeStageAnim = null;
let activePaintAnim = null;

const formatEuro = (amount) =>
  `${new Intl.NumberFormat("es-ES").format(Math.round(amount))} €`;

const formatWeight = (kg) =>
  `${new Intl.NumberFormat("es-ES").format(Math.round(kg))} kg`;

function animateNumber(from, to, duration, onUpdate, rafSetter) {
  if (prefersReducedMotion() || from === to) {
    onUpdate(to);
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 4);
    const current = from + (to - from) * eased;
    onUpdate(current);
    if (progress < 1) {
      rafSetter(requestAnimationFrame(step));
    } else {
      onUpdate(to);
    }
  };
  rafSetter(requestAnimationFrame(step));
}

function runOpeningChoreography() {
  if (prefersReducedMotion()) return;

  const backdropImg = document.querySelector(".hero-backdrop img");
  if (backdropImg) {
    backdropImg.animate(
      [
        { transform: "scale(1.045)", opacity: 0.72 },
        { transform: "scale(1)", opacity: 1 },
      ],
      { duration: 780, easing: EASE_OUT, fill: "both" }
    );
  }

  const sequence = [
    document.querySelector(".hero-title"),
    document.querySelector(".hero-lead"),
    document.querySelector(".hero-actions"),
    document.querySelector(".hero-telemetry"),
  ].filter(Boolean);

  sequence.forEach((el, index) => {
    el.animate(
      [
        { opacity: 0, transform: "translateY(18px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      {
        duration: 520,
        delay: 70 + index * 65,
        easing: EASE_OUT,
        fill: "both",
      }
    );
  });
}

function initScrollReveals() {
  if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;

  const targets = document.querySelectorAll(
    ".model-row, .atelier-grid, .service-item, .booking-form"
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        observer.unobserve(el);
        el.animate(
          [
            { opacity: 0, transform: "translateY(20px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 480, easing: EASE_OUT, fill: "both" }
        );
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function animateStageImageSwap(stageImg, nextSrc, nextAlt) {
  if (activeStageAnim) activeStageAnim.cancel();

  const applySwap = () => {
    stageImg.src = nextSrc;
    stageImg.alt = nextAlt;
    if (prefersReducedMotion()) {
      activeStageAnim = stageImg.animate(
        [{ opacity: 0.6 }, { opacity: 1 }],
        { duration: 180, easing: EASE_OUT }
      );
      return;
    }
    activeStageAnim = stageImg.animate(
      [
        { clipPath: "inset(0 0 0 100%)", transform: "scale(1.03)", opacity: 0.85 },
        { clipPath: "inset(0 0 0 0)", transform: "scale(1)", opacity: 1 },
      ],
      { duration: 420, easing: EASE_OUT }
    );
  };

  if (stageImg.getAttribute("src") === nextSrc) return;
  applySwap();
}

function animatePaintSweep(paintBar, paintKey) {
  paintBar.dataset.paint = paintKey;
  if (activePaintAnim) activePaintAnim.cancel();
  if (prefersReducedMotion()) return;

  activePaintAnim = paintBar.animate(
    [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
    { duration: 320, easing: EASE_OUT }
  );
}

function renderConfigurator(animateChanges = false) {
  const m = MODELS[state.model];
  const p = PAINTS[state.paint];
  const k = PACKS[state.pack];
  const targetPrice = m.basePrice + p.price + k.price;
  const targetWeight = m.weightKg + k.weightDelta;

  const stageImg = document.getElementById("stage-image");
  const paintBar = document.getElementById("stage-paint-bar");
  const priceEl = document.getElementById("summary-price");
  const weightEl = document.getElementById("summary-weight");

  if (animateChanges) {
    animateStageImageSwap(stageImg, m.image, m.alt);
    if (paintBar.dataset.paint !== state.paint) {
      animatePaintSweep(paintBar, state.paint);
    }
  } else {
    stageImg.src = m.image;
    stageImg.alt = m.alt;
    paintBar.dataset.paint = state.paint;
  }

  document.getElementById("summary-model").textContent = m.name;
  document.getElementById("summary-paint").textContent = p.label;
  document.getElementById("summary-pack").textContent = k.label;
  document.getElementById("summary-power").textContent = m.power;

  cancelAnimationFrame(priceRaf);
  if (animateChanges) {
    animateNumber(
      state.displayedPrice,
      targetPrice,
      360,
      (val) => {
        state.displayedPrice = val;
        priceEl.textContent = formatEuro(val);
      },
      (id) => {
        priceRaf = id;
      }
    );
  } else {
    state.displayedPrice = targetPrice;
    priceEl.textContent = formatEuro(targetPrice);
  }

  cancelAnimationFrame(weightRaf);
  const weightSuffix = k.weightDelta < 0 ? ` (${k.weightDelta} kg)` : "";
  if (animateChanges) {
    animateNumber(
      state.displayedWeight,
      targetWeight,
      320,
      (val) => {
        state.displayedWeight = val;
        weightEl.textContent = `${formatWeight(val)}${weightSuffix}`;
      },
      (id) => {
        weightRaf = id;
      }
    );
  } else {
    state.displayedWeight = targetWeight;
    weightEl.textContent = `${formatWeight(targetWeight)}${weightSuffix}`;
  }

  document.querySelectorAll("[data-cfg-model]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.cfgModel === state.model));
  });
  document.querySelectorAll("[data-cfg-paint]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.cfgPaint === state.paint));
  });
  document.querySelectorAll("[data-cfg-pack]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.cfgPack === state.pack));
  });
}

// Inventory filter with FLIP continuity
document.querySelectorAll("[data-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    const rows = Array.from(document.querySelectorAll(".model-row"));

    const firstRects = new Map();
    rows.forEach((row) => {
      if (!row.hidden) firstRects.set(row, row.getBoundingClientRect());
    });

    document.querySelectorAll("[data-filter]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b === btn));
    });

    rows.forEach((row) => {
      const visible = filter === "all" || row.dataset.category === filter;
      row.hidden = !visible;
    });

    if (prefersReducedMotion()) return;

    rows.forEach((row) => {
      if (row.hidden) return;
      const first = firstRects.get(row);
      const last = row.getBoundingClientRect();
      if (first) {
        const dy = first.top - last.top;
        if (Math.abs(dy) > 1) {
          row.animate(
            [
              { transform: `translateY(${dy}px)` },
              { transform: "translateY(0)" },
            ],
            { duration: 360, easing: EASE_OUT }
          );
        }
      } else {
        row.animate(
          [
            { opacity: 0, transform: "translateY(14px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 320, easing: EASE_OUT }
        );
      }
    });
  });
});

// Jump from model row to configurator
document.querySelectorAll("[data-configure-model]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.model = btn.dataset.configureModel;
    renderConfigurator(true);
    document.getElementById("configurador").scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  });
});

// Jump from model row to booking form
document.querySelectorAll("[data-select-booking]").forEach((link) => {
  link.addEventListener("click", () => {
    const select = document.getElementById("booking-model");
    select.value = link.dataset.selectBooking;
  });
});

// Configurator choices
document.querySelectorAll("[data-cfg-model]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.model = btn.dataset.cfgModel;
    renderConfigurator(true);
  });
});

document.querySelectorAll("[data-cfg-paint]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.paint = btn.dataset.cfgPaint;
    renderConfigurator(true);
  });
});

document.querySelectorAll("[data-cfg-pack]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.pack = btn.dataset.cfgPack;
    renderConfigurator(true);
  });
});

// Attach current configuration directly to appointment booking with visual confirmation
document.getElementById("apply-config-btn").addEventListener("click", () => {
  const m = MODELS[state.model];
  const p = PAINTS[state.paint];
  const k = PACKS[state.pack];
  const total = formatEuro(m.basePrice + p.price + k.price);
  const label = `${m.name} (${p.label}, ${k.label}, ${total})`;
  const select = document.getElementById("booking-model");

  let customOption = select.querySelector('option[data-custom="true"]');
  if (!customOption) {
    customOption = document.createElement("option");
    customOption.dataset.custom = "true";
    select.prepend(customOption);
  }
  customOption.value = label;
  customOption.textContent = label;
  select.value = label;

  select.classList.add("is-synced");
  if (!prefersReducedMotion()) {
    select.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.012)" },
        { transform: "scale(1)" },
      ],
      { duration: 360, easing: EASE_OUT }
    );
  }
  setTimeout(() => select.classList.remove("is-synced"), 1600);

  document.getElementById("visita").scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
  document.getElementById("booking-name").focus({ preventScroll: true });
});

// Booking form validation and feedback
const form = document.getElementById("booking-form");
const statusEl = document.getElementById("form-status");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const nameInput = document.getElementById("booking-name");
  const emailInput = document.getElementById("booking-email");
  const dateInput = document.getElementById("booking-date");
  const modelInput = document.getElementById("booking-model");

  const errName = document.getElementById("error-name");
  const errEmail = document.getElementById("error-email");
  const errDate = document.getElementById("error-date");

  let valid = true;

  if (nameInput.value.trim().length < 2) {
    errName.textContent = "Introduce tu nombre para registrar la cita.";
    nameInput.setAttribute("aria-invalid", "true");
    valid = false;
  } else {
    errName.textContent = "";
    nameInput.removeAttribute("aria-invalid");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
    errEmail.textContent = "Introduce un correo electrónico válido.";
    emailInput.setAttribute("aria-invalid", "true");
    valid = false;
  } else {
    errEmail.textContent = "";
    emailInput.removeAttribute("aria-invalid");
  }

  if (!dateInput.value) {
    errDate.textContent = "Selecciona una fecha disponible para tu visita.";
    dateInput.setAttribute("aria-invalid", "true");
    valid = false;
  } else {
    errDate.textContent = "";
    dateInput.removeAttribute("aria-invalid");
  }

  if (!valid) {
    statusEl.className = "form-status is-error";
    statusEl.textContent = "Revisa los campos marcados antes de enviar la solicitud.";
    return;
  }

  statusEl.className = "form-status is-success";
  statusEl.textContent = `Solicitud registrada para ${modelInput.value} el ${dateInput.value}. Este formulario es una demostración local.`;
  if (!prefersReducedMotion()) {
    statusEl.animate(
      [
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 280, easing: EASE_OUT }
    );
  }
  form.reset();
});

renderConfigurator(false);
runOpeningChoreography();
initScrollReveals();
