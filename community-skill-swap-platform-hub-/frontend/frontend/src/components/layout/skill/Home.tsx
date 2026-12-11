import { Link } from "react-router-dom";

export function Home() {
  return (
    <section className="hero">
      <div>
        <p className="eyebrow">LEARN • TEACH • CONNECT</p>
        <h1>
          Your skills have value.
          <br />
          <span>Share them locally.</span>
          </h1>
          <p className="lead">
          SkillSwap connects people who can teach with people who want to learn — using accessible
          peer-to-peer exchange instead of expensive formal training.
          </p>
          <div className="actions">
          <Link className="primary" to="/skills">
            Explore skills
          </Link>
          <Link className="secondary" to="/register">
            Create profile
          </Link>
          </div>
          <div className="stats">
          <div>
            <b>01</b>
            <span>List what you teach</span>
          </div>
          <div>
            <b>02</b>
            <span>Find someone nearby</span>
          </div>
          <div>
            <b>03</b>
            <span>Swap skills</span>
          </div>
          </div>
          </div>
          <div className="hero-card">
          <div className="circle">⇄</div>
          <h3>Skill exchange, simplified</h3>
          <p>From coding and maths tutoring to sewing and electrical work.</p>
          <div className="mini">
          <span>⚡ Electrical</span>
          <span>💻 Coding</span>
          <span>✂ Sewing</span>
          <span>📐 Maths</span>
          <span>   Baking</span>
        </div>
      </div>
      </section>
  );
}