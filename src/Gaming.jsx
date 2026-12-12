import { useLayoutEffect, useRef, useState } from "react";
import { renderWorld, ports } from "./world.js";
import JumpLab from "./JumpLab.jsx";
import profile from "./data/portfolio.json";
import github from "./data/github.json";
import "./gaming.css";

const destinations = [
  { key: "roblox", label: "Roblox" },
  { key: "python", label: "Python" },
  { key: "lab", label: "Jump lab" },
];
const guessingRepo = github.projects.find(repo => repo.name === "Number-Guessing-Game");
const clamp = n => Math.min(1, Math.max(0, n));
const angleFor = i => -ports[i].angle * 0.86;

// Rotate at a time-based rate. Angles wrap so a destination is always a short turn away.
const turn = radians => Math.atan2(Math.sin(radians), Math.cos(radians));
const orbitSpeed = (Math.PI * 2) / 55000;
function WorldMap({ selected, select, reduced }) {
  const canvas = useRef(null);
  const control = useRef(null);
  const [paused, setPaused] = useState(false);

  useLayoutEffect(() => {
    const el = canvas.current;
    const section = el.closest("section");
    let current = 0, yaw = 0, startYaw = 0, goal = 0, started = -1000;
    let frame = 0, pointer = null, landmarks = [], lastKey;
    let visible = false, stopped = false, lastTurn = 0, resumeAt = 0;
    function schedule() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
    }
    function paint(now) {
      frame = 0;
      if (document.hidden) return;
      const top = section.getBoundingClientRect().top;
      const enter = reduced ? 1 : clamp((innerHeight - top) / (innerHeight * 0.8));
      const phase = reduced || pointer ? 1 : clamp((now - started) / 660);
      const spinning = visible && !reduced && !stopped && !pointer;
      if (!pointer && (phase < 1 || started !== -1000)) {
        yaw = goal + (startYaw - goal) * Math.pow(1 - phase, 3);
        if (phase === 1) started = -1000;
      }
      // Limit idle drawing to 30 fps and never catch up for time spent off screen.
      if (spinning && phase === 1 && now >= resumeAt) {
        if (!lastTurn) lastTurn = now;
        const elapsed = now - lastTurn;
        if (elapsed >= 32) {
          yaw = turn(yaw + Math.min(elapsed, 80) * orbitSpeed);
          lastTurn = now;
        }
      } else lastTurn = 0;
      const key = [el.clientWidth, el.clientHeight, devicePixelRatio, yaw, current, enter, phase].join("/");
      if (lastKey !== key) {
        landmarks = renderWorld(el, yaw + (1 - enter) * 0.75, current, enter, phase);
        lastKey = key;
      }
      if (spinning || phase < 1) schedule();
    }
    function travel(index, initial = false) {
      pointer = null;
      current = index;
      startYaw = yaw;
      goal = yaw + turn(angleFor(index) - yaw);
      started = initial ? -1000 : performance.now();
      if (initial) yaw = goal;
      resumeAt = initial ? 0 : started + 2600;
      lastTurn = 0;
      schedule();
    }
    function pause(value) {
      stopped = value;
      lastTurn = 0;
      schedule();
    }
    function inspect(event) {
      const bounds = el.getBoundingClientRect();
      const x = event.clientX - bounds.left, y = event.clientY - bounds.top;
      return landmarks.find(p => Math.hypot(x - p.x, y - p.y) < p.r);
    }
    function down(event) {
      if (event.button !== 0 || !event.isPrimary) return;
      pointer = { id: event.pointerId, x: event.clientX, start: yaw, moved: false };
      el.setPointerCapture(event.pointerId);
    }
    function move(event) {
      if (!pointer) {
        el.style.cursor = inspect(event) ? "pointer" : "grab";
        return;
      }
      if (event.pointerId !== pointer.id) return;
      const dx = event.clientX - pointer.x;
      if (Math.abs(dx) < 5 && !pointer.moved) return;
      pointer.moved = true;
      yaw = turn(pointer.start + 3.7 * dx / el.clientWidth);
      el.style.cursor = "grabbing";
      schedule();
    }
    function release(event) {
      if (event.pointerId !== pointer?.id) return;
      const next = event.type === "pointercancel" ? current : pointer.moved
        ? ports.reduce((best, _, i) => Math.abs(turn(angleFor(i) - yaw)) < Math.abs(turn(angleFor(best) - yaw)) ? i : best, 0)
        : inspect(event)?.index ?? current;
      el.style.cursor = "grab";
      if (next === current) travel(current);
      else select(next);
    }
    let initial = true;
    control.current = {
      pause,
      visit(index) { travel(index, initial); initial = false; },
    };
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      lastTurn = 0;
      schedule();
    });
    visibility.observe(el);
    function resume() { lastTurn = 0; schedule(); }
    document.addEventListener("visibilitychange", resume);
    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    const handlers = { pointerdown: down, pointermove: move, pointerup: release, pointercancel: release };
    for (const [name, handler] of Object.entries(handlers)) el.addEventListener(name, handler);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      visibility.disconnect();
      document.removeEventListener("visibilitychange", resume);
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      for (const [name, handler] of Object.entries(handlers)) el.removeEventListener(name, handler);
    };
  }, [select, reduced]);

  useLayoutEffect(() => { control.current.visit(selected); }, [selected, reduced]);
  useLayoutEffect(() => { control.current.pause(paused); }, [paused, reduced]);
  function key(event) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    select((selected + step + ports.length) % ports.length);
  }
  return <figure className="world-map">
    <canvas ref={canvas} tabIndex={0} onKeyDown={key} role="group" aria-describedby="world-instructions"
      aria-label={"Interactive planet. Selected landmark: " + destinations[selected].label} />
    <figcaption id="world-instructions"><span aria-hidden="true">← →</span> Drag, use arrow keys or pick a landmark
      {!reduced && <button type="button" className="orbit-control" onClick={() => setPaused(p => !p)}
        title={paused ? "Resume rotation" : "Pause rotation"} aria-label={paused ? "Resume rotation" : "Pause rotation"}>
        <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
          <path d={paused ? "M3 1l11 7L3 15Z" : "M3 2h3.5v12H3zM9.5 2H13v12H9.5z"} />
        </svg>
      </button>}
    </figcaption>
  </figure>;
}

const pickNumber = () => Math.floor(Math.random() * 100) + 1;
function NumberGame() {
  const [answer, setAnswer] = useState(pickNumber);
  const [attempts, setAttempts] = useState(0);
  const [hint, setHint] = useState("");
  const [won, setWon] = useState(false);
  const field = useRef(null);
  function play(event) {
    event.preventDefault();
    const n = field.current.valueAsNumber;
    if (won) {
      setAnswer(pickNumber());
      setWon(false);
      setAttempts(0);
      setHint("New round. Pick a number.");
    } else {
      const count = attempts + 1;
      setAttempts(count);
      setWon(n === answer);
      setHint(n === answer
        ? "Got it! " + n + " in " + count + (count === 1 ? " guess." : " guesses.")
        : n + " is too " + (n < answer ? "low. Go higher." : "high. Go lower."));
    }
    field.current.value = "";
    field.current.focus();
  }
  return <>
    <p className="location-label">Browser adaptation</p>
    <h3>{profile.game.pythonTitle}</h3>
    <form className="guess-form" onSubmit={play}>
      <label htmlFor="number-guess">Find the hidden number from 1 to 100.</label>
      <div><input id="number-guess" ref={field} type="number" min="1" max="100" step="1" inputMode="numeric"
        required={!won} readOnly={won} autoComplete="off" placeholder="1 – 100" />
        <button type="submit">{won ? "Play again" : "Guess"}</button></div>
      <output id="guess-result" aria-live="polite">{hint || "Your first guess?"}</output>
    </form>
    {guessingRepo && <a href={guessingRepo.url} target="_blank" rel="noopener noreferrer">Original Python code ↗</a>}
  </>;
}

export default function Gaming({ reduced }) {
  const [selected, select] = useState(0);
  const game = profile.game;
  return <section className="game-atlas" id="game" aria-labelledby="game-title"
    style={{ "--port-color": ports[selected].color }}>
    <div className="rail planet-spread">
      <header className="planet-intro">
        <p className="kicker"><i aria-hidden="true" />{profile.alias} <span>/</span> Game development</p>
        <h2 id="game-title">Game world<span>.</span></h2>
      </header>
      <WorldMap selected={selected} select={select} reduced={reduced} />
      <div className="planet-controls">
        <div className="destinations" role="group" aria-label="Game destinations">
          {destinations.map((place, index) =>
            <button type="button" key={place.key} aria-pressed={selected === index}
              data-destination={place.key} aria-controls="game-detail" onClick={() => select(index)}>
              <span aria-hidden="true">0{index + 1}</span> {place.label}
            </button>)}
        </div>
        <div className="game-detail" id="game-detail">
          <div key={selected}>
            {selected === 0 && <>
              <p className="location-label">{game.status}</p>
              <h3>{game.title}</h3>
              <p>{game.description}</p>
              <p className="concept-note">The egg on the map is concept art.</p>
            </>}
            {selected === 1 && <NumberGame />}
            {selected === 2 && <>
              <p className="location-label">Physics experiment</p>
              <h3>{game.labTitle}</h3>
              <p>Change gravity and see how long the jump lasts.</p>
              <JumpLab reduced={reduced} />
            </>}
          </div>
        </div>
      </div>
    </div>
  </section>;
}
