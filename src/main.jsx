import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "./style.css";
import ProjectArcade from "./ProjectArcade.jsx";
import profile from "./data/portfolio.json";
import github from "./data/github.json";
import { drawHero } from "./art.js";
import LearningLab from "./LearningLab.jsx";
import Gaming from "./Gaming.jsx";
import ProfileSheet from "./ProfileSheet.jsx";
import "./sections.css";

const navLinks = [["projects", "Projects"], ["skills", "Skills"], ["game", "Game"], ["contact", "Contact"]];
const external = { target: "_blank", rel: "noopener noreferrer" };
const clamp = value => Math.max(0, Math.min(1, value));
function ease(start, end, value) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

function Header() {
  return <header className="masthead"><div className="rail mast-inner">
    <a className="brand" href="#top" aria-label={profile.name + ", back to top"}><i aria-hidden="true" />{profile.name}</a>
    <nav aria-label="Main navigation">{navLinks.map(([id, label]) =>
      <a href={"#" + id} key={id}>{label}{id === "contact" && <span aria-hidden="true">↘</span>}</a>
    )}</nav>
  </div></header>;
}

function Biography() {
  const parts = profile.intro.split(/(\{(?:name|school|role|alias)\})/);
  return <p className="intro">{parts.map((part, index) => {
    if (part === "{alias}") return <strong key={index}>{profile.alias}</strong>;
    return index % 2 === 1 ? profile[part.slice(1, -1)] : part;
  })}</p>;
}

function Hero({ reduced }) {
  const track = useRef(null);
  const stage = useRef(null);
  const art = useRef(null);
  useLayoutEffect(() => {
    const region = track.current;
    const frame = stage.current;
    const screen = art.current;
    const scope = frame.querySelector(".scope");
    const mast = document.querySelector(".masthead");
    let pending = 0;
    let lastKey = "";
    function paint() {
      pending = 0;
      const header = mast.offsetHeight;
      const canPin = !reduced && frame.offsetHeight <= window.innerHeight - header + 3;
      region.dataset.pin = canPin ? "on" : "off";
      const height = canPin ? region.offsetHeight - frame.offsetHeight : frame.offsetHeight * 0.9;
      const progress = reduced ? 0 : clamp((header - region.getBoundingClientRect().top) / Math.max(1, height));
      const anchor = scope.getBoundingClientRect();
      const bounds = frame.getBoundingClientRect();
      const origin = {
        x: anchor.left - bounds.left + anchor.width / 2,
        y: anchor.top - bounds.top + anchor.height / 2,
        width: anchor.width,
        height: anchor.height,
      };
      const key = [progress.toFixed(4), screen.clientWidth, screen.clientHeight, devicePixelRatio,
        ...Object.values(origin), canPin].join("/");
      if (key === lastKey) return;
      lastKey = key;
      const copyFade = canPin ? ease(0.05, 0.37, progress) : 0;
      frame.style.setProperty("--copy-opacity", String(1 - copyFade));
      frame.style.setProperty("--copy-lift", (-copyFade * 48) + "px");
      frame.style.setProperty("--progress", String(progress));
      frame.style.setProperty("--handoff", String(canPin ? ease(0.78, 0.96, progress) : 0));
      drawHero(screen, canPin ? progress : progress * 0.25, origin);
    }
    function schedule() { if (!pending) pending = requestAnimationFrame(paint); }
    const resize = new ResizeObserver(schedule);
    resize.observe(frame);
    resize.observe(screen);
    resize.observe(scope);
    resize.observe(mast);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    paint();
    return () => {
      resize.disconnect();
      cancelAnimationFrame(pending);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reduced]);

  return <section className="hero-track" ref={track} aria-labelledby="hero-name">
    <div className="hero-stage" ref={stage}>
      <div className="rail scene-rail">
        <div className="scene-grid">
          <div className="hero-copy">
            <p className="kicker"><i aria-hidden="true" />AI/ML student <span>/</span> Game dev</p>
            <h1 id="hero-name">{profile.name}<span aria-hidden="true">.</span></h1>
            <Biography />
          </div>
          <div className="hero-screen">
            <div className="scope" aria-hidden="true"><i /><i /><i /><i /></div>
            <canvas ref={art} role="img" aria-label="A handheld console with a pixel city on its screen. Scrolling rotates the device and brings the city closer." />
          </div>
          <div className="city-label" aria-hidden="true">Project arcade</div>
        </div>
        <div className="scene-footer">
          <a className="enter-link" href="#projects"><span className="enter-arrow" aria-hidden="true">↓</span> Explore projects</a>
          <div className="scroll-meter" aria-hidden="true"><span /><b /></div>
        </div>
      </div>
    </div>
  </section>;
}

function PrintProfile() {
  return <button type="button" className="print-profile" data-print onClick={() => window.print()}>
    <svg width="19" height="21" viewBox="0 0 19 21" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M2 1h10l5 5v14H2zM12 1v6h5M5 11h9M5 15h6"/>
    </svg>
    Print or save profile as PDF
  </button>;
}

function Toolkit() {
  return <section className="chapter skills" id="skills" aria-labelledby="skills-title"><div className="rail toolkit-grid">
    <div className="toolkit-intro">
      <p className="kicker"><i aria-hidden="true" />Team projects</p>
      <h2 id="skills-title">My toolkit<span>.</span></h2>
      <p>{profile.contribution}</p>
      <PrintProfile />
    </div>
    <dl>{profile.skills.map((group, index) =>
      <div className="tool-line" key={group.area}>
        <dt><span aria-hidden="true">{String(index + 1).padStart(2, "0")} / </span>{group.area}</dt>
        <dd><div>{group.items.map(skill => <span key={skill}>{skill}</span>)}</div>
        {group.example && <p>{group.example}</p>}</dd>
      </div>)}</dl>
  </div></section>;
}

function Milestones() {
  if (!profile.achievements.length) return null;
  return <section className="chapter milestones" aria-labelledby="milestones-title"><div className="rail">
    <h2 id="milestones-title">Milestones<span>.</span></h2>{profile.achievements.map(entry =>
      <article key={entry.date + entry.title}><p className="kicker">{entry.date}</p><h3>{entry.title}</h3><p>{entry.description}</p></article>)}
  </div></section>;
}

function Contact() {
  return <footer id="contact" className="chapter contact"><div className="rail">
    <h2 data-reveal>Get in touch<span>.</span></h2>
    <p className="availability">{profile.opportunities}</p>
    <div className="contact-links"><a className="email" href={"mailto:" + profile.email}>{profile.email} <span aria-hidden="true">↗</span></a>
      <div><a {...external} href={profile.linkedin}>LinkedIn ↗</a><a {...external} href={github.profile}>GitHub ↗</a></div></div>
    <div className="footline"><PrintProfile /><a href="#top">Back to top ↑</a></div>
  </div></footer>;
}

function App() {
  const [reduced, setReduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (reduced || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("arrived");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12 });
    document.querySelectorAll("[data-reveal]").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [reduced]);
  return <><div id="top" className="portfolio"><a className="skip" href="#projects">Skip to projects</a><Header />
    <main><Hero reduced={reduced} /><ProjectArcade /><LearningLab /><Toolkit /><Gaming reduced={reduced} /><Milestones /></main><Contact />
  </div><ProfileSheet /></>;
}

createRoot(document.getElementById("root")).render(<App />);
