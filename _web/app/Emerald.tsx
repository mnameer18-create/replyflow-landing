"use client";
import { useEffect, useRef, useState } from "react";
const captions = ["Process flow", "Control loop", "Integration"];
const { PI, sin, cos } = Math;
// A parametrised ribbon. Draw transverse slices from back to front.
function render(c: CanvasRenderingContext2D, fig: number, time: number) {
  const scale = c.canvas.width / 700;
  c.setTransform(scale, 0, 0, scale, 350 * scale, 307 * scale);
  c.clearRect(-351, -308, 702, 616);
  const phase = (time * PI) / 10,
    pulse = sin(phase);
  const angle = [-0.52, 0.5, -0.3][fig] + 0.085 * pulse;
  const tilt = 0.14 * sin(phase + 0.2),
    segments = 320;
  const strips: {
    x: number;
    y: number;
    z: number;
    u: number;
    v: number;
    light: number;
  }[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i * 2 * PI) / segments;
    let x = 220 * cos(t),
      y = 115 * sin(2 * t),
      z = 122 * sin(t);
    if (fig === 1) {
      x = 180 * cos(t);
      y = 157 * sin(t);
      z = 95 * cos(3 * t);
    }
    if (fig === 2) {
      x = 77 * (sin(t) + 2 * sin(2 * t));
      y = 70 * (cos(t) - 2 * cos(2 * t));
      z = -105 * sin(3 * t);
    }
    const twist =
      (fig === 0 ? t * 2 + 0.3 : 3 * t) +
      0.32 * sin(phase + t) +
      0.11 * sin(2 * phase - 2 * t);
    const dx = 82 * cos(twist) * cos(t + 0.35),
      dy = 82 * sin(twist),
      dz = 82 * cos(twist) * sin(t + 0.35);
    const w = fig === 0 ? 0.97 : 0.94;
    const y0 = y * cos(tilt) - z * sin(tilt),
      y1 = dy * cos(tilt) - dz * sin(tilt);
    strips.push({
      x: w * (x * cos(angle) - y0 * sin(angle)),
      y: w * (x * sin(angle) + y0 * cos(angle)) + 5 * pulse,
      z: z * cos(tilt) + y * sin(tilt),
      u: w * (dx * cos(angle) - y1 * sin(angle)),
      v: w * (dx * sin(angle) + y1 * cos(angle)),
      light:
        0.5 + 0.27 * cos(2 * t + 1 + 0.42 * pulse) + 0.18 * sin(3 * t - phase),
    });
  }
  const order = Array.from({ length: segments }, (_, i) => i).sort(
    (a, b) => strips[a].z - strips[b].z,
  );
  c.lineWidth = 1.35;
  for (const i of order) {
    const a = strips[i],
      b = strips[i + 1],
      l = 9 + 41 * a.light + 0.042 * a.z;
    c.fillStyle = c.strokeStyle =
      "hsl(" + (184 - a.light * 18) + " 76% " + l + "%)";
    c.beginPath();
    c.moveTo(a.x - a.u, a.y - a.v);
    c.lineTo(b.x - b.u, b.y - b.v);
    c.lineTo(b.x + b.u, b.y + b.v);
    c.lineTo(a.x + a.u, a.y + a.v);
    c.closePath();
    c.stroke();
    c.fill();
    c.beginPath();
    for (let j = -18; j <= 18; j++) {
      const d = j / 18;
      c.moveTo(a.x + d * a.u, a.y + d * a.v);
      c.lineTo(b.x + d * b.u, b.y + d * b.v);
    }
    c.lineWidth = 0.85;
    c.strokeStyle = "rgba(205,255,238,.78)";
    c.stroke();
    c.lineWidth = 1.35;
  }
}
export default function Emerald() {
  const canvas = useRef<HTMLCanvasElement>(null),
    clock = useRef(0);
  const [fig, select] = useState(0),
    [paused, setPause] = useState(false),
    [reduce, setReduce] = useState(false);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduce(m.matches);
    change();
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d");
    if (!ctx) return;
    let id = 0,
      visible = false,
      prev = 0;
    function tick(now: number) {
      if (!prev || now - prev >= 32) {
        if (prev) clock.current += Math.min(80, now - prev) / 1000;
        prev = now;
        render(ctx!, fig, clock.current);
      }
      id = requestAnimationFrame(tick);
    }
    const sync = () => {
      cancelAnimationFrame(id);
      prev = 0;
      if (!paused && !reduce && visible && !document.hidden)
        id = requestAnimationFrame(tick);
    };
    const resize = () => {
      el.width = Math.round(
        Math.min(1400, el.clientWidth * Math.min(2, devicePixelRatio)),
      );
      el.height = Math.round((el.width * 614) / 700);
      render(ctx, fig, clock.current);
    };
    const rs = new ResizeObserver(resize),
      io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
    rs.observe(el);
    io.observe(el);
    resize();
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(id);
      rs.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [fig, paused, reduce]);
  return (
    <figure>
      <div className="sculpture relative isolate">
        <canvas
          ref={canvas}
          width={1400}
          height={1228}
          role="img"
          aria-label={"Emerald ribbon sculpture · " + captions[fig]}
        />
      </div>
      <div className="row">
        <figcaption aria-live="polite">
          Fig. 0{fig + 1} &nbsp;/&nbsp; {captions[fig]}
        </figcaption>
        <div className="flex items-center">
          {!reduce && (
            <button
              className="round"
              aria-label={paused ? "Play animation" : "Pause animation"}
              onClick={() => setPause(!paused)}
            >
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="currentColor"
              >
                <path
                  d={paused ? "M4 2L14 8L4 14Z" : "M4 2h3v12H4zM9 2h3v12H9z"}
                />
              </svg>
            </button>
          )}
          {[-1, 1].map((n) => (
            <button
              key={n}
              className="round"
              aria-label={n < 0 ? "Previous illustration" : "Next illustration"}
              onClick={() => select((fig + 3 + n) % 3)}
            >
              {n < 0 ? "←" : "→"}
            </button>
          ))}
        </div>
      </div>
    </figure>
  );
}
