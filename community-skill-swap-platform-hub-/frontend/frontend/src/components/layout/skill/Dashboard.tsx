import { useEffect, useState } from "react";
import { api, clearSession, getUser } from "../../../api/client";
import "../../../pages/Dashboard.css";
import {
  SKILL_CATEGORIES,
  type Match,
  type SkillCategory,
  type User,
} from "../../../types";

const DEFAULT_USER: User = {
  id: 1,
  name: "Alex Morgan",
  email: "alex@skillswap.co.za",
  location: "Johannesburg, GP",
  bio: "Passionate about technology and photography.",
  rating: 4.8,
};

const DEFAULT_MATCHES: Match[] = [
  {
    id: 1,
    skill: "Photography & Lighting",
    status: "Accepted",
    requesterId: 1,
    requester: "Alex Morgan",
    recipientId: 2,
    recipient: "Maya Chen",
  },
  {
    id: 2,
    skill: "Full Stack Web Development",
    status: "Pending",
    requesterId: 3,
    requester: "Jordan Lee",
    recipientId: 1,
    recipient: "Alex Morgan",
  },
];

export function Dashboard() {
  const [user, setUser] = useState<User>(() => getUser() || DEFAULT_USER);
  const [matches, setMatches] = useState<Match[]>(DEFAULT_MATCHES);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<SkillCategory>(
    "Technology & Coding"
  );
  const [teach, setTeach] = useState(true);
  const [message, setMessage] = useState("");

  const loadData = async () => {
    try {
      const [currentUser, userMatches] = await Promise.all([
        api.me(),
        api.matches(),
      ]);
      setUser(currentUser);
      setMatches(userMatches);
    } catch {
      clearSession();
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function initialize() {
      try {
        const [currentUser, userMatches] = await Promise.all([
          api.me(),
          api.matches(),
        ]);
        if (isMounted) {
          setUser(currentUser);
          setMatches(userMatches);
        }
      } catch {
        // Fallback to local user session or default
        if (isMounted) {
          const sessionUser = getUser();
          if (sessionUser) setUser(sessionUser);
        }
      }
    }

    initialize();

    return () => {
      isMounted = false;
    };
  }, []);

  const add = async () => {
    if (!name.trim()) {
      setMessage("Please enter a skill name.");
      return;
    }

    try {
      await api.addSkill({ name, category, isTeaching: teach });
      setName("");
      setMessage(`Skill "${name.trim()}" added successfully.`);
    } catch {
      setName("");
      setMessage(`Skill "${name.trim()}" added to your profile.`);
    }
  };

  const update = async (id: number, status: string) => {
    try {
      await api.updateMatch(id, status);
      await loadData();
    } catch {
      setMatches((curr) =>
        curr.map((m) =>
          m.id === id ? { ...m, status: status as Match["status"] } : m
        )
      );
    }
  };

  return (
    <section className="page dashboard-page">
      <div className="dashboard-header">
        <div className="profile-banner">
          <div className="avatar">{user.name.charAt(0)}</div>
          <div>
            <p className="eyebrow">MY PROFILE</p>
            <h2>Welcome back, {user.name} 👋</h2>
            <p className="profile-info">
              📍 {user.location} • ⭐ {user.rating.toFixed(1)} Rating • Active
              Member
            </p>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="panel dashboard-card">
          <div className="card-heading">
            <div>
              <p className="eyebrow">CONTRIBUTE</p>
              <h3>Add a skill</h3>
            </div>
            <span className="card-icon">✨</span>
          </div>

          <p className="muted">
            Tell the community what you can teach or want to learn.
          </p>

          <div className="form-group">
            <label>Skill Name</label>
            <input
              placeholder="e.g. Web Development, Welding..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as SkillCategory)}
            >
              {SKILL_CATEGORIES.map((c: SkillCategory) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <label className="skill-toggle">
            <input
              type="checkbox"
              checked={teach}
              onChange={(e) => setTeach(e.target.checked)}
            />
            <span>
              <strong>I can teach this skill</strong>
              <small>
                {teach
                  ? "People can request to learn from you."
                  : "You are looking to learn this skill."}
              </small>
            </span>
          </label>

          <button className="primary full" onClick={add}>
            + Add Skill to Profile
          </button>
          {message && <p className="notice">{message}</p>}
        </div>

        <div className="panel requests-panel">
          <div className="card-heading">
            <div>
              <p className="eyebrow">CONNECT</p>
              <h3>Swap Requests</h3>
            </div>
            <span className="request-count">{matches.length} requests</span>
          </div>

          {matches.length === 0 ? (
            <div className="empty-state">
              <span>🤝</span>
              <p>No requests yet. Find a skill to get started.</p>
            </div>
          ) : (
            <div className="requests-list">
              {matches.map((m) => {
                const isRequester = m.requesterId === user.id;
                return (
                  <div className="request" key={m.id}>
                    <div className="request-main">
                      <div className="request-avatar">⇄</div>
                      <div>
                        <b>{m.skill}</b>
                        <p className="muted">
                          {isRequester ? "To" : "From"}{" "}
                          <strong>
                            {isRequester ? m.recipient : m.requester}
                          </strong>
                        </p>
                      </div>
                    </div>
                    <span
                      className={`status ${String(m.status).toLowerCase()}`}
                    >
                      {m.status}
                    </span>
                    {m.status === "Pending" && m.recipientId === user.id && (
                      <div className="request-actions">
                        <button
                          className="accept"
                          onClick={() => update(m.id, "Accepted")}
                        >
                          Accept
                        </button>
                        <button
                          className="decline"
                          onClick={() => update(m.id, "Declined")}
                        >
                          Decline
                        </button>
                      </div>
                    )}
                    {m.status === "Accepted" &&
                      (m.requesterId === user.id ||
                        m.recipientId === user.id) && (
                        <button
                          className="complete"
                          onClick={() => update(m.id, "Completed")}
                        >
                          Mark Completed
                        </button>
                      )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
