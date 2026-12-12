import "./build-notes.css";

const gameFile = "Snake-water-gun-game-main/main.py";

const walkthroughs = {
  wellsync: {

    steps: [
      {
        heading: "One entry per day",
        text: "A second check-in can change the day’s numbers. I use the user and date together so Supabase updates the same record.",
        source: "src/components/DailyCheckIn.jsx#L126-L154",
        link: "Saving a check-in",
      },
      {
        heading: "Keep the charts available",
        text: "When cloud history is unavailable, the dashboard can read local check-ins. Both sources feed the same chart format.",
        source: "src/components/Analytics.jsx#L127-L165",
        link: "Loading history",
      },
      {
        heading: "Wait for a pattern",
        text: "I compare sleep with energy at the next check-in. The app waits for four short-sleep observations before it can flag a pattern.",
        source: "src/components/PersonalPatternEngine.jsx#L55-L103",
        link: "Pattern logic",
      },
    ],
  },
  "expense-tracker": {
    steps: [
      {
        heading: "Log a purchase",
        text: "I built a Tkinter form for entering an amount, category and description. The date defaults to today for quick entries.",
        source: "gui.py#L90-L115",
        link: "Desktop form",
      },
      {
        heading: "Share one ledger",
        text: "The desktop app and Flask API both call the same SQLite layer. A purchase added through either interface appears in the same history.",
        source: "api.py#L29-L65",
        link: "Flask endpoints",
      },
      {
        heading: "Find the biggest costs",
        text: "I group purchases by category in SQL, add the amounts and sort the totals. A month filter narrows the comparison.",
        source: "db.py#L123-L149",
        link: "Summary query",
      },
    ],
  },
  "snake-game": {
    steps: [
      {
        heading: "Choose a move",
        text: "In the original terminal game, the player types one letter. A Python dictionary maps that key to a move.",
        source: gameFile + "#L12-L16",
        link: "Keyboard input",
      },
      {
        heading: "Reveal both choices",
        text: "The computer draws a random move. I translate both choices back into words so the player can see the matchup.",
        source: gameFile + "#L11-L23",
        link: "Computer choice",
      },
      {
        heading: "Play in the browser",
        text: "This browser adaptation uses three buttons and counts rounds. Each move beats one other move. The original Python rules differ for one matchup.",
        source: gameFile + "#L26-L48",
        link: "Original Python rules",
      },
    ],
  },
};

export default function BuildNotes({ project }) {
  const notes = walkthroughs[project?.repo?.toLowerCase()];
  if (!notes) return null;

  return (
    <section className="build-notes" aria-label={project.title + " build notes"} key={project.repo}>
      <div className="build-notes-head">
        <h3>Under the hood <span>{project.title}</span></h3>
        {project.demo && (
          <a className="build-live" href={project.demo} target="_blank" rel="noopener noreferrer">
            Open live demo <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
      <ol className="build-steps">
        {notes.steps.map(step => (
          <li key={step.source}>
            <h4>{step.heading}</h4>
            <p>{step.text}</p>
            <a href={project.url + "/blob/main/" + step.source} target="_blank" rel="noopener noreferrer"
              aria-label={step.link + " — view " + project.title + " code on GitHub"}>
              {step.link} <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}