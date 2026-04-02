import { motion } from "framer-motion";
import { useMemo } from "react";
import { OverlayType } from "../types";
import styles from "./VisualOverlays.module.css";

interface AmbientStageProps {
  gradientColors: [string, string, string];
  gradientAngle: number;
  overlayType: OverlayType;
}

export const AmbientStage = ({
  gradientColors,
  gradientAngle,
  overlayType,
}: AmbientStageProps) => {
  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, index) => ({
        id: index,
        left: `${(index * 5.2 + 8) % 96}%`,
        duration: `${15 + (index % 7) * 2}s`,
        delay: `${(index % 6) * 0.8}s`,
      })),
    [],
  );
  const clouds = useMemo(
    () =>
      Array.from({ length: 4 }, (_, index) => ({
        id: index,
        top: `${14 + index * 18}%`,
        delay: `${index * 6}s`,
        opacity: 0.18 + index * 0.04,
      })),
    [],
  );

  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute inset-0"
        animate={{
          background: `linear-gradient(${gradientAngle}deg, ${gradientColors[0]}, ${gradientColors[1]}, ${gradientColors[2]})`,
        }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_32%)]" />
      <div className={styles.overlayRoot}>
        {overlayType === "particles" &&
          particles.map((particle) => (
            <span
              key={particle.id}
              className={styles.particle}
              style={{
                left: particle.left,
                animationDuration: particle.duration,
                animationDelay: particle.delay,
              }}
            />
          ))}
        {overlayType === "clouds" &&
          clouds.map((cloud) => (
            <span
              key={cloud.id}
              className={styles.cloud}
              style={{
                top: cloud.top,
                animationDelay: cloud.delay,
                opacity: cloud.opacity,
              }}
            />
          ))}
        {overlayType === "grain" && <span className={styles.grain} />}
      </div>
    </div>
  );
};
