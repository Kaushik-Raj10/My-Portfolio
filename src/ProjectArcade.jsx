import React, { useId, useRef, useState } from "react";
import profile from "./data/portfolio.json";
import github from "./data/github.json";
import "./project-arcade.css";
import BuildNotes from "./BuildNotes.jsx";

const external = { target: "_blank", rel: "noopener noreferrer" };
const byName = new Map(github.projects.map(repo => [repo.name.toLowerCase(), repo]));
const projects = profile.featured.flatMap(item => {
  const repo = byName.get(item.repo.toLowerCase());
  return repo ? [{ ...repo, ...item }] : [];
});

const metrics = {
  sleep: { name: "Sleep", values: [6.5, 7, 8.2, 6.2, 7.2, 8.5, 7.5] },
  screen: { name: "Screen time", values: [4, 3.5, 5.5, 4.5, 3, 2.5, 3.8] },
};
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function WellSyncDemo() {
  const [metric, setMetric] = useState("sleep");
  const [selectedDay, setSelectedDay] = useState(null);
  const [hoverDay, setHoverDay] = useState(null);
  const activeDay = hoverDay ?? selectedDay;
  const { name, values } = metrics[metric];
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const hours = activeDay === null ? average : values[activeDay];
  const caption = activeDay === null ? "Daily average" : days[activeDay];

  function chooseDay(index) {
    setHoverDay(null);
    setSelectedDay(index);
  }

  return <div className="pa-screen pa-monitor">
    <div className="pa-screen-label">
      Demo <span>/</span> Sample week
      {selectedDay !== null && <button type="button" data-well-average onClick={() => chooseDay(null)}>
        Show average
      </button>}
    </div>
    <div className="pa-monitor-head">
      <div>
        <span className="pa-readout-label">{caption}</span>
        <output className="pa-metric-value" aria-live="polite" aria-atomic="true"
          aria-label={name + ", " + caption}>{hours.toFixed(1)}<small> h</small></output>
      </div>
      <div className="pa-switch" role="group" aria-label="Sample metric">
        {Object.entries(metrics).map(([key, item]) =>
          <button type="button" key={key} data-metric={key} aria-pressed={metric === key}
            onClick={() => setMetric(key)}>{item.name}</button>
        )}
      </div>
    </div>
    <ol className="pa-chart" aria-label={name + " in hours for seven sample days"}>
      {values.map((value, index) => <li key={days[index]}>
        <button className="pa-day-button" type="button" data-day={days[index]}
          aria-label={days[index] + ", " + name + ", " + value + " hours"}
          aria-pressed={selectedDay === index}
          onPointerEnter={event => { if (event.pointerType === "mouse") setHoverDay(index); }}
          onPointerLeave={() => setHoverDay(null)}
          onClick={() => chooseDay(selectedDay === index ? null : index)}>
          <span className="pa-bar-track">
            <i style={{ height: (value * 10) + "%" }}>
              <span className="pa-bar-value">{value.toFixed(1)}</span>
            </i>
          </span>
          <span className="pa-day">{days[index]}</span>
        </button>
      </li>)}
    </ol>
  </div>;
}

const initialExpenses = [{ name: "Bus fare", amount: 30 }, { name: "Notebook", amount: 45 }];
const samples = [{ name: "Snack", amount: 20 }, { name: "Printing", amount: 15 }, { name: "Bus fare", amount: 30 }];
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function ExpenseDemo() {
  const [expenses, setExpenses] = useState(initialExpenses);
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  const addSample = () => setExpenses(current =>
    [...current, samples[(current.length - initialExpenses.length) % samples.length]]);
  return <div className="pa-screen pa-ledger">
    <div className="pa-screen-label">Demo <span>/</span> Sample ledger</div>
    <div className="pa-ledger-head">
      <div><span className="pa-readout-label">Total spent</span><output className="pa-metric-value" data-expense-total aria-live="polite">{currency.format(total)}</output></div>
      <span className="pa-count">{expenses.length} entries</span>
    </div>
    <ul className="pa-expense-rows" aria-label="Latest sample expenses">
      {expenses.slice(-3).map((item, index) => <li key={expenses.length - Math.min(expenses.length, 3) + index}><span>{item.name}</span><span>{currency.format(item.amount)}</span></li>)}
    </ul>
    <button type="button" className="pa-action" data-demo-action="add-expense" onClick={addSample}>Add sample expense <span aria-hidden="true">+</span></button>
  </div>;
}

const moves = ["Snake", "Water", "Gun"];
const beats = { Snake: "Water", Water: "Gun", Gun: "Snake" };

function GameDemo() {
  const [round, setRound] = useState(null);
  function play(player) {
    const computer = moves[Math.floor(Math.random() * moves.length)];
    const result = player === computer ? "Draw" : beats[player] === computer ? "You win" : "CPU wins";
    setRound(previous => ({ player, computer, result, number: (previous?.number || 0) + 1 }));
  }
  return <div className="pa-screen pa-handgame">
    <div className="pa-screen-label">Demo <span>/</span> Play a round</div>
    <div className="pa-match">
      <div className="pa-slot"><small>You</small><strong>{round?.player || "—"}</strong></div>
      <span className="pa-vs" aria-hidden="true">×</span>
      <div className="pa-slot"><small>CPU</small><strong>{round?.computer || "—"}</strong></div>
    </div>
    <div className="pa-match-state" aria-live="polite">
      <span data-game-result>{round ? round.result : "Choose your move"}</span>
      <span data-round>{round ? "Round " + round.number : ""}</span>
    </div>
    <div className="pa-moves" role="group" aria-label="Your move">
      {moves.map(move => <button key={move} type="button" data-move={move} onClick={() => play(move)}>{move}</button>)}
    </div>
  </div>;
}

const demos = { wellsync: WellSyncDemo, "expense-tracker": ExpenseDemo, "snake-game": GameDemo };

function SourceOnly({ project }) {
  return <div className="pa-screen pa-source-only">
    <div className="pa-screen-label">Repository</div>
    <p>{project.name}</p>
    <a href={project.url} {...external}>Explore the source <span aria-hidden="true">↗</span></a>
  </div>;
}

function CartridgeMark({ index }) {
  return <span className={"pa-cart-mark pa-mark-" + (index % 3)} aria-hidden="true"><i /><i /><i /><i /><i /></span>;
}

export default function ProjectArcade() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef([]);
  const id = useId();
  const tabId = index => id + "-cart-" + index;
  const panelId = index => id + "-project-" + index;

  function changeByKey(event, index) {
    const count = projects.length;
    const destinations = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index + count - 1) % count,
      Home: 0,
      End: count - 1,
    };
    if (!(event.key in destinations)) return;
    event.preventDefault();
    const target = destinations[event.key];
    setSelected(target);
    tabs.current[target]?.focus();
  }

  return <section id="projects" className="project-arcade" aria-labelledby={id + "-title"}>
    <div className="rail">
      <header className="pa-heading">
        <h2 id={id + "-title"}>Project <span>arcade.</span></h2>
        <div className="pa-actions">
          <a className="pa-all" href="#lab">Try AI/ML lab <span aria-hidden="true">↓</span></a>
          <a className="pa-all" href={github.profile} {...external}>All repositories <span aria-hidden="true">↗</span></a>
        </div>
      </header>
      {projects.length > 0 && <div className="pa-station">
        <div className="pa-tray" role="tablist" aria-label="Select a project">
          {projects.map((project, index) => <button
            className="pa-cart" type="button" role="tab" key={project.repo}
            id={tabId(index)} aria-controls={panelId(index)} aria-selected={selected === index}
            data-project-tab={project.repo} aria-label={project.title} tabIndex={selected === index ? 0 : -1}
            ref={element => { tabs.current[index] = element; }}
            onClick={() => setSelected(index)} onKeyDown={event => changeByKey(event, index)}
          >
            <CartridgeMark index={index} />
            <span>{project.title}</span>
            <i className="pa-cart-tab" aria-hidden="true" />
          </button>)}
        </div>
        {projects.map((project, index) => {
          const Demo = demos[project.repo.toLowerCase()] || SourceOnly;
          return <div role="tabpanel" tabIndex={0} key={project.repo} id={panelId(index)} aria-labelledby={tabId(index)}
            className="pa-panel" hidden={index !== selected}>
            <div className="pa-brief">
              <p className="pa-stack">{(project.stack?.length ? project.stack : [project.language]).filter(Boolean).join(" / ")}</p>
              <h3>{project.title}</h3>
              <p className="pa-summary">{project.summary || project.description}</p>
              <a className="pa-source" href={project.url} {...external}>Source on GitHub <span aria-hidden="true">↗</span></a>
            </div>
            <Demo project={project} />
          </div>;
        })}
      </div>}
      <BuildNotes project={projects[selected]} />
    </div>
  </section>;
}
