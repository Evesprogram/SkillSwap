import { Link } from "react-router-dom";
import { Laptop, GraduationCap, Zap, Scissors, BarChart3, Lightbulb, User, MapPin } from "lucide-react";
import type { Skill } from "../../types";
import { getUser } from "../../api/client";

// Maps each skill category to a display icon shown on the card.
// "Other" is the fallback for any category not explicitly listed here.
const CATEGORY_ICONS: Record<string, typeof Laptop> = {
  Technology: Laptop,
  Education: GraduationCap,
  Trades: Zap,
  Creative: Scissors,
  Business: BarChart3,
  Other: Lightbulb,
};

export interface SkillCardProps {
  skill: Skill;
}

// Renders a single skill listing in the Browse Skills grid.
// Clicking the user's name or the "View Profile & Swap" link both route to
// that user's profile page, where the actual swap request is initiated
// (via ContactPartnerModal), not from this card directly.
//
// Browsing is public (POPIA consideration), so the skill itself is always
// visible, but the listing owner's name and location only show once the
// visitor is signed in.
export function SkillCard({ skill }: SkillCardProps) {
  // Falls back to a generic icon if the category isn't in our known list.
  const Icon = CATEGORY_ICONS[skill.category] || Lightbulb;
  const isAuthenticated = !!getUser();

  return (
    <div className="skill-card">
      <div className="skill-icon">
        <Icon size={24} strokeWidth={1.75} />
      </div>

      <div className="skill-card-content">
        {/* Category and teach/learn status shown as small tags at the top of the card */}
        <div className="skill-tags">
          <span className="category-tag">{skill.category}</span>
          <span
            className={`badge ${skill.isTeaching ? "teaching" : "learning"}`}
          >
            {skill.isTeaching ? "Teaching" : "Learning"}
          </span>
        </div>

        <h3>{skill.name}</h3>

        <div className="skill-meta">
          {isAuthenticated ? (
            <>
              {/* Clicking the user's name goes straight to their profile page.
                  Falls back to user id 1 if userId is missing, so the link
                  never breaks even with incomplete demo data. */}
              <Link
                to={`/users/${skill.userId || 1}`}
                className="user-name"
                style={{
                  textDecoration: "none",
                  color: "inherit",
                  fontWeight: 600,
                }}
              >
                <User size={14} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                {skill.userName || "Community Member"}
              </Link>
              <span className="skill-location">
                <MapPin size={14} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                {skill.location}
              </span>
            </>
          ) : (
            <span className="skill-location">Sign in to see who's offering this</span>
          )}
        </div>

        {/* Sends the user to the skill owner's profile page, where they can
            view more detail and open the swap request modal from there.
            An unauthenticated visitor goes to login instead, since the
            profile page itself is where identity is revealed. */}
        <Link
          to={isAuthenticated ? `/users/${skill.userId || 1}` : "/login"}
          className="learn-button"
        >
          {isAuthenticated ? "View Profile & Swap" : "Sign In to Connect"}
        </Link>
      </div>
    </div>
  );
}

export default SkillCard;