import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { SkillCard } from "../components/skill/SkillCard";
import type { Skill } from "../types";
import "./Skills.css";

const CATEGORIES = [
  "All",
  "Technology",
  "Education",
  "Trades",
  "Creative",
  "Business",
  "Other",
];

const DEMO_SKILLS: Skill[] = [
  {
    id: 1,
    name: "Full Stack Web Development (React & Node)",
    category: "Technology",
    isTeaching: true,
    userId: 101,
    userName: "Thabo Mokoena",
    location: "Johannesburg, GP",
  },
  {
    id: 2,
    name: "Matric Maths & Physical Sciences",
    category: "Education",
    isTeaching: true,
    userId: 102,
    userName: "Naledi Khumalo",
    location: "Pretoria, GP",
  },
  {
    id: 3,
    name: "Domestic Electrical Wiring & Solar",
    category: "Trades",
    isTeaching: true,
    userId: 103,
    userName: "Sipho Dlamini",
    location: "Durban, KZN",
  },
  {
    id: 4,
    name: "Fashion Design & Traditional Sewing",
    category: "Creative",
    isTeaching: true,
    userId: 104,
    userName: "Zola Ndlovu",
    location: "Cape Town, WC",
  },
  {
    id: 5,
    name: "Small Business Bookkeeping & Tax",
    category: "Business",
    isTeaching: true,
    userId: 105,
    userName: "Keletso Molefe",
    location: "Bloemfontein, FS",
  },
  {
    id: 6,
    name: "Artisan Bread & Sourdough Baking",
    category: "Other",
    isTeaching: true,
    userId: 106,
    userName: "Anika Van Der Merwe",
    location: "Stellenbosch, WC",
  },
  {
    id: 7,
    name: "Python for Data Analysis & Automation",
    category: "Technology",
    isTeaching: true,
    userId: 107,
    userName: "Lwazi Sithole",
    location: "Johannesburg, GP",
  },
  {
    id: 8,
    name: "Portrait & Event Photography",
    category: "Creative",
    isTeaching: true,
    userId: 108,
    userName: "Tariq Adams",
    location: "Cape Town, WC",
  },
];

export function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>(DEMO_SKILLS);
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const filterList = useCallback(
    (
      items: Skill[],
      queryTerm = q,
      locTerm = location,
      cat = selectedCategory
    ) => {
      return items.filter((s) => {
        const matchQuery =
          !queryTerm ||
          s.name.toLowerCase().includes(queryTerm.toLowerCase()) ||
          s.category.toLowerCase().includes(queryTerm.toLowerCase());
        const matchLocation =
          !locTerm || s.location.toLowerCase().includes(locTerm.toLowerCase());
        const matchCat = cat === "All" || s.category === cat;
        return matchQuery && matchLocation && matchCat;
      });
    },
    [q, location, selectedCategory]
  );

  const executeSearch = async () => {
    setLoading(true);
    setError("");

    try {
      const queryParams = new URLSearchParams();
      if (q) queryParams.append("q", q);
      if (location) queryParams.append("location", location);
      if (selectedCategory !== "All")
        queryParams.append("category", selectedCategory);
      queryParams.append("teaching", "true");

      const data = await api.skills(`?${queryParams.toString()}`);
      if (data && data.length > 0) {
        setSkills(data);
      } else {
        setSkills(filterList(DEMO_SKILLS, q, location, selectedCategory));
      }
    } catch {
      setSkills(filterList(DEMO_SKILLS, q, location, selectedCategory));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    async function fetchSkills() {
      try {
        const queryParams = new URLSearchParams();
        if (selectedCategory !== "All")
          queryParams.append("category", selectedCategory);
        queryParams.append("teaching", "true");

        const data = await api.skills(`?${queryParams.toString()}`);
        if (!ignore) {
          if (data && data.length > 0) {
            setSkills(data);
          } else {
            setSkills(filterList(DEMO_SKILLS, "", "", selectedCategory));
          }
        }
      } catch {
        if (!ignore) {
          setSkills(filterList(DEMO_SKILLS, "", "", selectedCategory));
        }
      }
    }

    fetchSkills();

    return () => {
      ignore = true;
    };
  }, [selectedCategory, filterList]);

  return (
    <section className="skills-page">
      <div className="skills-container">
        <div className="skills-hero">
          <p className="eyebrow">COMMUNITY DIRECTORY</p>
          <h1>
            Discover skills to <span>learn</span>
          </h1>
          <p className="hero-description">
            Connect with skilled locals across South Africa offering practical,
            hands-on knowledge sharing.
          </p>
        </div>

        {/* Search & Location Bar */}
        <div className="search-box">
          <div className="input-group">
            <label>🔍 Skill Keyword</label>
            <input
              placeholder="e.g. Web Development, Sewing, Electrical..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && executeSearch()}
            />
          </div>

          <div className="input-group">
            <label>📍 City or Province</label>
            <input
              placeholder="e.g. Johannesburg, Cape Town, Durban..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && executeSearch()}
            />
          </div>

          <button className="search-button" onClick={executeSearch}>
            Search Directory
          </button>
        </div>

        {/* Category Pills */}
        <div className="category-pills">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`pill-btn ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {error && <div className="error">{error}</div>}

        <div className="results-header">
          <div>
            <h2>Available Skill Swaps</h2>
            <p>
              Showing {skills.length} matching skill
              {skills.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {/* Skills Grid */}
        <div className="skills-grid">
          {loading ? (
            <div className="empty">
              <p>Loading skills...</p>
            </div>
          ) : skills.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">🔎</div>
              <h3>No matching skills found</h3>
              <p>
                Try searching for a different keyword or adjusting your filters.
              </p>
            </div>
          ) : (
            skills.map((s) => <SkillCard key={s.id} skill={s} />)
          )}
        </div>
      </div>
    </section>
  );
}

export default SkillsPage;
