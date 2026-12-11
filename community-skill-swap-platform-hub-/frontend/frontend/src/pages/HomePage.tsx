import { Link } from "react-router-dom";
import {
  Laptop,
  GraduationCap,
  Zap,
  Scissors,
  BarChart3,
  ChefHat,
  ArrowLeftRight,
} from "lucide-react";

export function HomePage() {
  const categories = [
    { name: "Technology", icon: Laptop, desc: "Web dev, Python, AI, IT Support" },
    { name: "Education", icon: GraduationCap, desc: "Matric Maths, Science, Languages" },
    { name: "Trades", icon: Zap, desc: "Electrical, Plumbing, Carpentry" },
    { name: "Creative", icon: Scissors, desc: "Tailoring, Graphic Design, Video" },
    { name: "Business", icon: BarChart3, desc: "Bookkeeping, Marketing, Sales" },
    {
      name: "Culinary & Crafts",
      icon: ChefHat,
      desc: "Artisan Baking, Cooking, Pottery",
    },
  ];

  return (
    <div className="home-wrapper">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">LEARN • TEACH • CONNECT</p>
          <h1>
            Your skills have value.
            <br />
            <span>Share them locally.</span>
          </h1>
                   <p className="lead">
            SkillSwap connects South Africans who can teach with people who want
            to learn, using accessible, moneyless peer-to-peer exchange instead
            of costly formal training.
          </p>
          <div className="actions">
            <Link className="primary" to="/skills">
              Explore Skills Directory 
            </Link>

            <Link className="secondary" to="/register">
              Join Free & Create Profile
            </Link>
          </div>

          <div className="stats">
            <div>
              <b>01</b>
              <span>List What You Teach</span>
            </div>
            <div>
              <b>02</b>
              <span>Find Someone Nearby</span>
            </div>
            <div>
              <b>03</b>
              <span>Swap Knowledge</span>
            </div>
          </div>
        </div>

        <div className="hero-card">
          <div className="circle">
          <ArrowLeftRight size={28} strokeWidth={2} />
          </div>
          <h3>Skill exchange, simplified</h3>
          <p>
            From coding and maths tutoring to sewing, electrical work, and
            baking.
          </p>
          <div className="mini">
          <span><Zap size={14} /> Electrical</span>
          <span><Laptop size={14} /> Web Dev</span>
          <span><Scissors size={14} /> Sewing</span>
          <span><GraduationCap size={14} /> Maths</span>
          <span><BarChart3 size={14} /> Bookkeeping</span>
          <span><ChefHat size={14} /> Baking</span>
        </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <div className="section-header">
          <p className="eyebrow">HOW IT WORKS</p>
          <h2>Three simple steps to start swapping</h2>
          <p className="section-sub">
            No money required. Just trade your skills with your community.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-badge">1</div>
            <h3>Create your profile</h3>
            <p>
              List the skills you can share and the new skills you would love to
              learn.
            </p>
          </div>

          <div className="step-card">
            <div className="step-badge">2</div>
            <h3>Discover match partners</h3>
            <p>
              Search by skill category or South African location to find
              teachers in your area.
            </p>
          </div>

          <div className="step-card">
            <div className="step-badge">3</div>
            <h3>Connect and swap</h3>
            <p>
              Send a swap request, schedule practical sessions, and build mutual
              community trust.
            </p>
          </div>
        </div>
      </section>

      {/* Category Directory Highlights */}
      <section className="category-section">
        <div className="section-header">
          <p className="eyebrow">EXPLORE CATEGORIES</p>
          <h2>Popular skills in demand</h2>
          <p className="section-sub">
            Find people ready to exchange knowledge in your area today.
          </p>
        </div>

        <div className="category-grid">
         {categories.map((cat) => (
  <Link key={cat.name} to="/skills" className="cat-card">
    <cat.icon className="cat-icon" size={28} strokeWidth={1.75} />
    <h4>{cat.name}</h4>
    <p>{cat.desc}</p>
  </Link>
))}
          
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="cta-banner">
        <div className="cta-box">
          <h2>Ready to learn something new today?</h2>
                    <p>
            Join South Africans sharing practical skills in their
            neighbourhoods.
          </p>

          <div className="cta-buttons">
            <Link to="/register" className="primary">
              Get Started for Free
            </Link>

            <Link to="/skills" className="secondary-light">
              Browse Available Skills
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;