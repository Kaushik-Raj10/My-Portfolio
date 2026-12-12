import { memo, useState } from "react";
import "./lab.css";

// Fictional games. Both features use the same scale, from 0 to 100.
const arcade = [[56,46],[68,54],[44,31],[77,26],[89,12],[86,47],[59,14],[35,17],[71,38],[91,64],[52,23],[74,9]];
const strategy = [[41,55],[52,65],[30,61],[60,74],[18,72],[34,89],[15,45],[23,83],[76,83],[11,28],[46,80],[24,39]];
const examples = [...arcade, ...strategy].map(([x, y], id) => ({ x, y, id, arcade: id < arcade.length }));
const start = { x: 50, y: 50 };
const limit = n => Math.round(Math.max(0, Math.min(100, n)));

function classify(point, k) {
  const distance = other => (other.x - point.x) ** 2 + (other.y - point.y) ** 2;
  const neighbors = [...examples].sort((a, b) => distance(a) - distance(b)).slice(0, k);
  const votes = neighbors.filter(item => item.arcade).length;
  return {
    neighbors, winner: votes > k / 2 ? "Arcade" : "Strategy",
    count: Math.max(votes, k - votes), radius: Math.sqrt(distance(neighbors[k - 1])),
  };
}

// The faint pixels show what the same model predicts across the whole map.
// Cache this layer while dragging. Only changing k affects the decision regions.
const Regions = memo(function Regions({ k }) {
  const dots = ["", ""];
  for (let x = 1; x < 100; x += 2) {
    for (let y = 1; y < 100; y += 2) {
      const index = classify({ x, y }, k).winner === "Arcade" ? 0 : 1;
      dots[index] += "M" + x + " " + (100 - y) + "h.52v.52h-.52z";
    }
  }
  return <g opacity=".34">
    <path d={dots[0]} fill="var(--accent)" />
    <path d={dots[1]} fill="var(--lilac)" />
  </g>;
});

function GenreMap({ point, setPoint, k, result }) {
  function place(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    setPoint({
      x: limit((event.clientX - rect.left) * 100 / rect.width),
      y: limit((rect.bottom - event.clientY) * 100 / rect.height),
    });
  }
  function startMove(event) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    place(event);
  }
  function move(event) {
    const step = { ArrowRight: [1,0], ArrowLeft: [-1,0], ArrowUp: [0,1], ArrowDown: [0,-1] }[event.key];
    if (!step) return;
    event.preventDefault();
    setPoint({ x: limit(point.x + step[0]), y: limit(point.y + step[1]) });
  }
  const { x, y } = point;
  return <svg viewBox="0 0 100 100" id="genre-map" data-x={x} data-y={y} tabIndex="0" role="application"
    onPointerDown={startMove} onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) place(e); }}
    onKeyDown={move} aria-label="Game map. Left and right adjust pace. Up and down adjust planning."
    aria-describedby="axes-readout lab-result">
    <defs>
      <pattern width="10" height="10" id="lab-grid" patternUnits="userSpaceOnUse">
        <path d="M0 10V0H10" stroke="#556379" strokeWidth=".22" fill="none" />
      </pattern>
    </defs>
    <rect width="100" height="100" fill="url(#lab-grid)" />
    <Regions k={k} />
    <g transform="translate(0 100) scale(1 -1)">
      <path d={"M0 " + y + "h100M" + x + " 0v100"} stroke="#f9fdff70" strokeWidth=".23" strokeDasharray="1.2 1" />
      <circle cx={x} cy={y} r={result.radius} stroke="var(--prediction)" strokeWidth=".25" fill="var(--prediction)" fillOpacity=".074" />
      {result.neighbors.map(example => <line key={example.id} x1={x} y1={y} x2={example.x} y2={example.y}
        stroke={example.arcade ? "var(--accent)" : "var(--lilac)"} strokeWidth=".48" />)}
      {examples.map(example => <g key={example.id} transform={"translate(" + example.x + " " + example.y + ")"}>
        {result.neighbors.includes(example) && <circle r="2.8" stroke="#fff" strokeWidth=".27" fill="none" />}
        {example.arcade ? <circle r="1.65" fill="var(--accent)" /> : <path d="M0 2.3L2.3 0 0 -2.3 -2.3 0Z" fill="var(--lilac)" />}
      </g>)}
      <g transform={"translate(" + x + " " + y + ")"}>
        <circle r="2.3" fill="#131821" stroke="white" strokeWidth=".5"/>
        <path d="M-1.25 0h2.5M0 -1.25v2.5" stroke="white" strokeWidth=".5"/>
      </g>
    </g>
  </svg>;
}

export default function LearningLab() {
  const [point, setPoint] = useState(start);
  const [k, setK] = useState(3);
  const result = classify(point, k);
  return <section id="lab" className="chapter learning-lab" aria-labelledby="lab-title"
    style={{ "--prediction": result.winner === "Arcade" ? "var(--accent)" : "var(--lilac)" }}>
    <div className="rail lab-layout">
      <div className="lab-text">
        <p className="kicker"><i aria-hidden="true" />AI/ML lab <span>/</span> Learning experiment</p>
        <h2 id="lab-title">Arcade or<br /><span>strategy?</span></h2>
        <p>Where would your game fit? Place the white marker by pace and planning. The nearest sample games vote on its genre.</p>
        <div className="lab-options">
          <div role="group" aria-label="Number of nearest neighbors">
            <span>Neighbors (k)</span>
            {[1, 3, 5, 7].map(n => <button key={n} data-k={n} type="button" aria-pressed={k === n} onClick={() => setK(n)}>{n}</button>)}
          </div>
          <button type="button" data-lab-reset onClick={() => { setPoint(start); setK(3); }}>↺ Reset</button>
        </div>
        <div id="lab-result" aria-live="polite" aria-atomic="true">
          <strong>{result.winner}</strong>
          <span>{result.count} of {k} {k === 1 ? "vote" : "votes"}</span>
        </div>
      </div>
      <figure className="lab-plot">
        <figcaption>
          <span className="arcade-key">Arcade</span>
          <span className="strategy-key">Strategy</span>
          <span className="you-key">Your game</span>
        </figcaption>
        <GenreMap point={point} setPoint={setPoint} k={k} result={result} />
        <div id="axes-readout"><span>↑ Planning {point.y}</span><span>Pace {point.x} →</span></div>
      </figure>
      <p className="lab-context"><strong>How it works</strong> This k-nearest neighbors model compares distances to 24 fictional games. Try switching from 1 to 3 at the starting point. The two extra votes change the prediction.</p>
    </div>
  </section>;
}
