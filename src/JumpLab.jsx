import { useEffect, useRef, useState } from "react";
import "./jump-lab.css";

const gravityOptions = { low: 6.4, normal: 9.8, high: 14 };
const speed = 5;
const sprite = [
  "  oooo  ",
  " oooooo ",
  " o  mmw ",
  " o  mmw ",
  "  oooo  ",
  " mwwwwm ",
  "  oooo  ",
  "  w  w  ",
  " mm  mm ",
];
const colors = { o: "#fd785d", m: "#98ebcd", w: "#f3eddf" };

function drawScene(ctx, width, height, gravity, progress, fromRight) {
  const floor = height - 18;
  const inset = Math.round(width * 0.13);
  const span = width - inset * 2;
  // With constant launch speed and level platforms, peak height = v² / (2g).
  const peak = (speed ** 2 / (2 * gravity)) * 31;
  const arc = t => Math.round(floor - 4 * peak * t * (1 - t));
  const at = t => Math.round(inset + span * t);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#0e1a29";
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 43; i++) {
    ctx.fillStyle = i % 4 === 0 ? "#b0ced2" : "#53697e";
    ctx.fillRect((i * 97 + 13) % width, 6 + (i * i * 31) % 56, i % 7 ? 1 : 2, 1);
  }
  const moon = Math.round(width * 0.8);
  ctx.fillStyle = "#f3eddf";
  ctx.fillRect(moon, 13, 8, 12);
  ctx.fillRect(moon - 2, 15, 12, 8);
  ctx.fillStyle = "#0e1a29";
  ctx.fillRect(moon - 2, 12, 7, 9);
  ctx.fillRect(moon + 4, 13, 3, 6);

  // Two layers of stepped hills behind a pair of floating platforms.
  for (let x = 0; x < width; x += 4) {
    const far = Math.round(16 + 9 * Math.sin(x / 39) + 8 * Math.cos(x / 21));
    const near = Math.round(8 + 5 * Math.cos(x / 29) - 4 * Math.sin(x / 16));
    ctx.fillStyle = "#1c3546";
    ctx.fillRect(x, floor - far, 4, height);
    ctx.fillStyle = "#122638";
    ctx.fillRect(x, floor - near, 4, height);
  }
  const ledge = inset + 23;
  for (const left of [0, width - ledge]) {
    ctx.fillStyle = "#254a50";
    ctx.fillRect(left, floor, ledge, 18);
    ctx.fillStyle = "#98ebcd";
    ctx.fillRect(left, floor, ledge, 3);
    ctx.fillStyle = "#44676c";
    for (let x = 4; x < ledge - 3; x += 11) ctx.fillRect(left + x, floor + 7, 4, 3);
  }
  const steps = Math.max(16, Math.round(span / 10));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    ctx.fillStyle = (fromRight ? 1 - t : t) < progress ? "#fd785d" : "#98ebcd";
    ctx.fillRect(at(t) - 1, arc(t) - 2, 2, 2);
  }

  const x = at(fromRight ? 1 - progress : progress);
  const y = arc(progress);
  ctx.save();
  ctx.translate(x, y);
  if (fromRight) ctx.scale(-1, 1);
  sprite.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const tone = colors[row[i]];
      if (!tone) continue;
      ctx.fillStyle = tone;
      ctx.fillRect((i - 4) * 2, (j - sprite.length) * 2, 2, 2);
    }
  });
  ctx.restore();
}

export default function JumpLab({ reduced }) {
  const canvas = useRef(null);
  const [gravity, setGravity] = useState("normal");
  const [jumps, setJumps] = useState(0);
  const [flying, setFlying] = useState(false);
  const acceleration = gravityOptions[gravity];
  const airtime = (2 * speed) / acceleration;

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext("2d");
    let frame;
    let progress = 0;
    const start = performance.now();
    const paint = () => {
      drawScene(ctx, el.width, el.height, acceleration, progress, jumps % 2 === 1);
    };
    function resize() {
      el.width = el.clientWidth;
      el.height = el.clientHeight;
      paint();
    }
    function advance(time) {
      progress = reduced ? 1 : Math.max(0, Math.min(1, (time - start) / (airtime * 1000)));
      paint();
      if (progress < 1) {
        frame = requestAnimationFrame(advance);
      } else {
        setJumps(count => count + 1);
        setFlying(false);
      }
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    if (flying) frame = requestAnimationFrame(advance);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [acceleration, airtime, flying, jumps, reduced]);

  const state = flying ? "flying" : jumps ? "landed" : "ready";
  return <div className="jump-lab" data-state={state}>
    <canvas ref={canvas} aria-label="Pixel character jumping between platforms along a dotted arc" role="img" />
    <div className="jump-stats">
      <span>Gravity</span>
      <output data-airtime aria-live="polite">Airtime <b>{airtime.toFixed(2)} s</b></output>
    </div>
    <div className="jump-controls">
      <div role="group" aria-label="Gravity">
        {Object.keys(gravityOptions).map(option =>
          <button type="button" key={option} data-gravity={option} aria-pressed={option === gravity}
            aria-disabled={flying} onClick={() => { if (!flying) setGravity(option); }}>{option}</button>
        )}
      </div>
      <button type="button" data-jump aria-disabled={flying} onClick={() => setFlying(true)}>
        {flying ? "In air" : "Jump"}
      </button>
    </div>
  </div>;
}