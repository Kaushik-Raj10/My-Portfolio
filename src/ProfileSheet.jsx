import profile from "./data/portfolio.json";
import github from "./data/github.json";
import "./profile-sheet.css";

const featured = profile.featured.flatMap(item => {
  const repo = github.projects.find(entry => entry.name.toLowerCase() === item.repo.toLowerCase());
  return repo ? [{ ...repo, ...item }] : [];
}).slice(0, 3);

function WebAddress({ url }) {
  return <a href={url}>{url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a>;
}

export default function ProfileSheet() {
  return (
    <article className="profile-sheet" aria-label={profile.name + " — printable portfolio"}>
      <header className="sheet-heading">
        <div>
          <h1>{profile.name}</h1>
          <p className="sheet-alias">Online as {profile.alias}</p>
        </div>
        <address>
          <a href={"mailto:" + profile.email}>{profile.email}</a>
          <WebAddress url={github.profile} />
          <WebAddress url={profile.linkedin} />
        </address>
      </header>

      <div className="sheet-summary">
        <p>{profile.role} at {profile.school}</p>
        {profile.opportunities && <p>{profile.opportunities}</p>}
      </div>

      <section>
        <h2>Selected projects</h2>
        {featured.map(project => (
          <div className="sheet-project" key={project.repo}>
            <div className="sheet-row">
              <h3>{project.title}</h3>
              <span>{project.stack?.join(" · ") || project.language}</span>
            </div>
            <p>{project.summary || project.description}</p>
            <WebAddress url={project.url} />
            {project.demo && <> &nbsp; · &nbsp; <WebAddress url={project.demo} /></>}
          </div>
        ))}
      </section>

      <section>
        <h2>AI/ML learning experiment</h2>
        <p>{profile.labProfile}</p>
      </section>

      <section>
        <h2>Technical skills</h2>
        <dl>
          {profile.skills.map(group => (
            <div key={group.area}>
              <dt>{group.area}</dt>
              <dd>{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <div className="sheet-row">
          <h2>Game development</h2>
          <span>{profile.game.status}</span>
        </div>
        <p>{profile.game.description}</p>
      </section>
    </article>
  );
}