import { useEffect, useState } from "react";
import { useReducedMotion, useSpring } from "motion/react";

interface CountUpValueProps {
  value: number;
  formatter: (val: number) => string;
  className?: string;
}

export function CountUpValue({
  value,
  formatter,
  className = "",
}: CountUpValueProps) {
  const prefersReduced = useReducedMotion();
  const spring = useSpring(value, { stiffness: 130, damping: 24, mass: 0.7 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    spring.set(value);
  }, [value, spring, prefersReduced]);

  useEffect(() => {
    if (prefersReduced) return;
    return spring.on("change", (latest) => {
      setDisplay(latest);
    });
  }, [spring, prefersReduced]);

  return <span className={`tabular-nums ${className}`}>{formatter(display)}</span>;
}
