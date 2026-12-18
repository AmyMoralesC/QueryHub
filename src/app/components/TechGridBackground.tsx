import type { CSSProperties } from "react";

/**
 * The page background: a fine blue grid that fades out from the top centre,
 * with short pulses of light travelling along some of its lines, like data
 * moving through a circuit. Beams sit exactly on grid lines (multiples of the
 * 64px cell), so they read as the grid lighting up rather than as separate
 * shapes. With reduced motion only the still grid and glow remain.
 */

const CELL = 64;

/** [grid line index, seconds to cross, seconds already travelled at load] */
type Beam = [line: number, duration: number, offset: number];

const HORIZONTAL_BEAMS: Beam[] = [
  [2, 9, 1],
  [5, 12, 7],
  [8, 10, 3],
  [11, 14, 10],
];

const VERTICAL_BEAMS: Beam[] = [
  [3, 8, 2],
  [7, 11, 6],
  [12, 9, 0],
  [17, 13, 9],
  [22, 10, 4],
  [27, 12, 8],
];

function beamTiming(duration: number, offset: number): CSSProperties {
  // A negative delay starts each beam part-way along its line, so the page never loads empty.
  return { animationDuration: `${duration}s`, animationDelay: `-${offset}s` };
}

export function TechGridBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-[30vh] left-1/2 h-[70vh] w-[90vw] -translate-x-1/2 rounded-full bg-branch/20 blur-[120px]" />

      <div className="tech-grid grid-fade absolute inset-0">
        {HORIZONTAL_BEAMS.map(([line, duration, offset]) => (
          <span key={`h${line}`} className="absolute inset-x-0 h-px" style={{ top: line * CELL }}>
            <span
              className="animate-beam-x block h-px w-64 bg-linear-to-r from-transparent via-branch-soft to-transparent shadow-[0_0_12px_2px_rgb(76_141_255/0.45)]"
              style={beamTiming(duration, offset)}
            />
          </span>
        ))}
        {VERTICAL_BEAMS.map(([line, duration, offset]) => (
          <span key={`v${line}`} className="absolute inset-y-0 w-px" style={{ left: line * CELL }}>
            <span
              className="animate-beam-y block h-64 w-px bg-linear-to-b from-transparent via-merge to-transparent shadow-[0_0_12px_2px_rgb(63_193_232/0.4)]"
              style={beamTiming(duration, offset)}
            />
          </span>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-abyss to-transparent" />
    </div>
  );
}
