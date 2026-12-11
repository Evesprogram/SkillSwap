import { useEffect, useState } from "react";
import { api, getUser } from "../api/client";
import { SKILL_CATEGORIES, type SkillCategory, type User } from "../types";
import "./Dashboard.css";
import {
  GraduationCap,
  BookOpen,
  RefreshCw,
  Clock,
  Sparkles,
  Lightbulb,
  MapPin,
  Star,
  Handshake,
  ArrowLeftRight,
} from "lucide-react";

type DashboardSkillItem = {
  id: number;
  name: string;
  category: string;
  teach: boolean;
};

type DashboardSwapRequest = {
  id: number;
  skill: string;
  requester: string;
  recipient: string;
  isRequester: boolean;
  status: string;
  displayStatus: string;
};

export function DashboardPage() {
  const [user, setUser] = useState<User | null>(() => getUser());
  const [skills, setSkills] = useState<DashboardSkillItem[]>([]);
  const [swaps, setSwaps] = useState<DashboardSwapRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State for Adding Skills
  const [name, setName] = useState("");
  const [category, setCategory] = useState(SKILL_CATEGORIES[0]);
  const [teach, setTeach] = useState(true);
  const [message, setMessage] = useState("");
  const [addingSkill, setAddingSkill] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadDashboardData = async () => {
      try {
        setLoading(true);

        const [profileData, userSkillsData, mySwapsData] = await Promise.all([
          api.me().catch(() => getUser()),
          api.mySkills().catch(() => []),
          api.getMySwaps().catch(() => []),
        ]);

        if (cancelled) return;

        if (profileData) {
          setUser(profileData);
        }

        const currentUserId = profileData?.id || getUser()?.id || 0;

        const mappedSkills: DashboardSkillItem[] = userSkillsData.map((s) => ({
          id: s.id,
          name: s.skillName,
          category: s.category,
          teach: s.isTeaching,
        }));

        const mappedSwaps: DashboardSwapRequest[] = mySwapsData.map((swap) => {
          const isRequester = swap.requesterId === currentUserId;
          const skill = isRequester
            ? `${swap.mySkill} ⇄ ${swap.theirSkill}`
            : `${swap.theirSkill} ⇄ ${swap.mySkill}`;

          const displayStatus =
            swap.status === "Proposed"
              ? "Pending"
              : swap.status === "Accepted"
              ? "Accepted"
              : swap.status === "Completed"
              ? "Completed"
              : swap.status === "Declined"
              ? "Declined"
              : "Cancelled";

          return {
            id: swap.id,
            skill,
            requester: swap.requesterName,
            recipient: swap.recipientName,
            isRequester,
            status: swap.status,
            displayStatus,
          };
        });

        setSkills(mappedSkills);
        setSwaps(mappedSwaps);
      } catch (err) {
        if (cancelled) return;
        console.error("Failed to load dashboard data:", err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadDashboardData();

    return () => {
      cancelled = true;
    };
  }, []);

  const add = async () => {
    if (!name.trim()) {
      setMessage("Enter a skill name first.");
      return;
    }

    try {
      setAddingSkill(true);
      setMessage("");

      await api.addUserSkill({
        skillName: name.trim(),
        category,
        isTeaching: teach,
        proficiency: "Intermediate",
        deliveryMethod: "Both",
        availability: "Flexible",
        description: "",
      });

      const updatedSkillsData = await api.mySkills();
      setSkills(
        updatedSkillsData.map((s) => ({
          id: s.id,
          name: s.skillName,
          category: s.category,
          teach: s.isTeaching,
        }))
      );

      setMessage(
        teach
          ? `"${name.trim()}" added as a skill you can teach.`
          : `"${name.trim()}" added as a skill you want to learn.`
      );

      setName("");
    } catch (err) {
      console.error("Failed to add skill:", err);
      setMessage(
        err instanceof Error ? err.message : "Failed to add skill to profile."
      );
    } finally {
      setAddingSkill(false);
    }
  };

  const update = async (id: number, status: string) => {
    try {
      setActionLoading(id);
      await api.updateSwapStatus(id, status);

      const updatedSwapsData = await api.getMySwaps();
      const currentUserId = user?.id || getUser()?.id || 0;

      const mappedSwaps: DashboardSwapRequest[] = updatedSwapsData.map(
        (swap) => {
          const isRequester = swap.requesterId === currentUserId;
          const skill = isRequester
            ? `${swap.mySkill} ⇄ ${swap.theirSkill}`
            : `${swap.theirSkill} ⇄ ${swap.mySkill}`;

          const displayStatus =
            swap.status === "Proposed"
              ? "Pending"
              : swap.status === "Accepted"
              ? "Accepted"
              : swap.status === "Completed"
              ? "Completed"
              : swap.status === "Declined"
              ? "Declined"
              : "Cancelled";

          return {
            id: swap.id,
            skill,
            requester: swap.requesterName,
            recipient: swap.recipientName,
            isRequester,
            status: swap.status,
            displayStatus,
          };
        }
      );

      setSwaps(mappedSwaps);
    } catch (err) {
      console.error("Failed to update swap status:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const teachingCount = skills.filter((skill) => skill.teach).length;
  const learningCount = skills.filter((skill) => !skill.teach).length;
  const pendingCount = swaps.filter(
    (swap) => swap.status === "Proposed" || swap.displayStatus === "Pending"
  ).length;

  const displayName = user?.name || "Community Member";
  const displayLocation = user?.location || "Location not set";
  const displayRating = user?.rating ? user.rating.toFixed(1) : "0.0";
  const initialLetter = displayName.charAt(0).toUpperCase();

  return (
    <section className="page dashboard-page">
      {/* Profile Header */}
      <div className="dashboard-header">
        <div className="profile-banner">
          <div className="avatar">{initialLetter}</div>

          <div>
            <p className="eyebrow">MY DASHBOARD</p>
            <h2>Welcome back, {displayName} 👋</h2>
            <p className="profile-info">
              <MapPin size={14} style={{ verticalAlign: "-2px" }} /> {displayLocation}
              &nbsp;•&nbsp;
              <Star size={14} style={{ verticalAlign: "-2px" }} /> {displayRating} Rating
              &nbsp;•&nbsp; Active Member
            </p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <span className="stat-icon">
            <GraduationCap size={24} strokeWidth={1.75} />
          </span>
          <div>
            <strong>{loading ? "..." : teachingCount}</strong>
            <span>Skills Teaching</span>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">
            <BookOpen size={24} strokeWidth={1.75} />
          </span>
          <div>
            <strong>{loading ? "..." : learningCount}</strong>
            <span>Skills Learning</span>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">
            <RefreshCw size={24} strokeWidth={1.75} />
          </span>
          <div>
            <strong>{loading ? "..." : swaps.length}</strong>
            <span>Total Requests</span>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">
            <Clock size={24} strokeWidth={1.75} />
          </span>
          <div>
            <strong>{loading ? "..." : pendingCount}</strong>
            <span>Pending Swaps</span>
          </div>
        </div>
      </div>

      {/* Skills Section */}
      <div className="dashboard-grid">
        {/* Add Skill */}
        <div className="panel dashboard-card">
          <div className="card-heading">
            <div>
              <p className="eyebrow">CONTRIBUTE</p>
              <h3>Add a skill</h3>
            </div>
            <span className="card-icon">
              <Sparkles size={22} strokeWidth={1.75} />
            </span>
          </div>

          <p className="muted">
            Tell the community what you can teach or what you'd love to learn.
          </p>

          <div className="form-group">
            <label htmlFor="dashboard-skill-name">Skill name</label>
            <input
              id="dashboard-skill-name"
              placeholder="e.g. Graphic Design, Baking, Welding..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && add()}
              disabled={addingSkill}
            />
          </div>

          <div className="form-group">
            <label htmlFor="dashboard-skill-category">Category</label>
            <select
              id="dashboard-skill-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as SkillCategory)}
              disabled={addingSkill}
            >
              {SKILL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <label className="skill-toggle">
            <input
              type="checkbox"
              checked={teach}
              onChange={(e) => setTeach(e.target.checked)}
              disabled={addingSkill}
            />

            <span>
              <strong>I can teach this skill</strong>
              <small>
                {teach
                  ? "People can request to learn from you."
                  : "You are looking to learn this skill from others."}
              </small>
            </span>
          </label>

          <button
            type="button"
            className="primary full"
            onClick={add}
            disabled={addingSkill}
          >
            {addingSkill ? "Adding..." : "+ Add Skill to Profile"}
          </button>

          {message && <p className="notice">{message}</p>}
        </div>

        {/* My Skills */}
        <div className="panel dashboard-card">
          <div className="card-heading">
            <div>
              <p className="eyebrow">MY LIST</p>
              <h3>My Skills</h3>
            </div>
            <span className="card-icon">
              <Lightbulb size={22} strokeWidth={1.75} />
            </span>
          </div>

          {loading ? (
            <div className="empty-state">
              <Clock size={40} strokeWidth={1.5} />
              <p>Loading your skills...</p>
            </div>
          ) : skills.length === 0 ? (
            <div className="empty-state">
              <Lightbulb size={40} strokeWidth={1.5} />
              <p>You have not added any skills yet.</p>
            </div>
          ) : (
            <div className="skill-list">
              {skills.map((skill) => (
                <div className="skill-item" key={skill.id}>
                  <div className="skill-info">
                    <div className="skill-avatar">
                      {skill.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <b>{skill.name}</b>
                      <p className="muted">{skill.category}</p>
                    </div>
                  </div>

                  <span
                    className={`status ${
                      skill.teach ? "teaching" : "learning"
                    }`}
                  >
                    {skill.teach ? "Teaching" : "Learning"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Requests */}
      <div className="panel requests-panel">
        <div className="card-heading">
          <div>
            <p className="eyebrow">COMMUNITY EXCHANGE</p>
            <h3>Skill Swap Requests</h3>
          </div>

          <span className="request-count">
            {swaps.length} request{swaps.length !== 1 ? "s" : ""}
          </span>
        </div>

        {loading ? (
          <div className="empty-state">
            <Clock size={40} strokeWidth={1.5} />
            <p>Loading swap requests...</p>
          </div>
        ) : swaps.length === 0 ? (
          <div className="empty-state">
            <Handshake size={40} strokeWidth={1.5} />
            <p>No requests yet. Find a skill to get started.</p>
          </div>
        ) : (
          <div className="requests-list">
            {swaps.map((m) => {
              const isPending =
                m.status === "Proposed" || m.displayStatus === "Pending";
              const isAccepted =
                m.status === "Accepted" || m.displayStatus === "Accepted";
              const isBusy = actionLoading === m.id;

              return (
                <div className="request" key={m.id}>
                  <div className="request-main">
                    <div className="request-avatar">
                      <ArrowLeftRight size={20} strokeWidth={2} />
                    </div>

                    <div>
                      <b>{m.skill}</b>

                      <p className="muted">
                        {m.isRequester ? "To" : "From"}{" "}
                        <strong>
                          {m.isRequester ? m.recipient : m.requester}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <span className={`status ${m.displayStatus.toLowerCase()}`}>
                    {m.displayStatus}
                  </span>

                  {isPending && !m.isRequester && (
                    <div className="request-actions">
                      <button
                        type="button"
                        className="accept"
                        disabled={isBusy}
                        onClick={() => update(m.id, "Accepted")}
                      >
                        {isBusy ? "..." : "Accept"}
                      </button>

                      <button
                        type="button"
                        className="decline"
                        disabled={isBusy}
                        onClick={() => update(m.id, "Declined")}
                      >
                        {isBusy ? "..." : "Decline"}
                      </button>
                    </div>
                  )}

                  {isAccepted && (
                    <button
                      type="button"
                      className="complete"
                      disabled={isBusy}
                      onClick={() => update(m.id, "Completed")}
                    >
                      {isBusy ? "..." : "Mark Completed"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default DashboardPage;