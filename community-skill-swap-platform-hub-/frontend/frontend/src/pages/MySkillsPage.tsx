import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

import {
  SKILL_CATEGORIES,
  type DeliveryMethod,
  type ProficiencyLevel,
  type SkillCategory,
  type UserSkillItem,
} from "../types";
import "./MySkills.css";

const CATEGORY_ICONS: Record<string, string> = {
  "Technology & Coding": "💻",
  "Languages & Communication": "🗣️",
  "Trades & DIY": "🔧",
  "Creative & Arts": "🎨",
  "Business & Marketing": "📈",
  "Health, Fitness & Wellness": "💪",
  "Cooking & Culinary": "🍳",
  "Academic & Tutoring": "📚",
};

interface SkillFormData {
  id?: number;
  name: string;
  category: SkillCategory;
  type: "teach" | "learn";
  proficiency: ProficiencyLevel;
  description: string;
  deliveryMethod: DeliveryMethod;
  availability: string;
}

const INITIAL_FORM_STATE: SkillFormData = {
  name: "",
  category: "Technology & Coding",
  type: "teach",
  proficiency: "Intermediate",
  description: "",
  deliveryMethod: "Both",
  availability: "Flexible",
};

export function MySkillsPage() {
  // Local state initialized with current user's skills
  const [skillsTeaching, setSkillsTeaching] = useState<UserSkillItem[]>([]);
  const [skillsLearning, setSkillsLearning] = useState<UserSkillItem[]>([]);
  const [loadingSkills, setLoadingSkills] = useState(true);

  useEffect(() => {
    const loadSkills = async () => {
      try {
        const skills = await api.mySkills();

        const teaching: UserSkillItem[] = skills
          .filter((skill) => skill.isTeaching)
          .map((skill) => ({
            id: skill.id,
            name: skill.skillName,
            category: skill.category as SkillCategory,
            proficiency: skill.proficiency as ProficiencyLevel,
            description: skill.description,
            deliveryMethod: skill.deliveryMethod as DeliveryMethod,
            availability: skill.availability,
          }));

        const learning: UserSkillItem[] = skills
          .filter((skill) => !skill.isTeaching)
          .map((skill) => ({
            id: skill.id,
            name: skill.skillName,
            category: skill.category as SkillCategory,
            proficiency: skill.proficiency as ProficiencyLevel,
            description: skill.description,
            deliveryMethod: skill.deliveryMethod as DeliveryMethod,
            availability: skill.availability,
          }));

        setSkillsTeaching(teaching);
        setSkillsLearning(learning);
      } catch (error) {
        console.error("Failed to load skills:", error);
      } finally {
        setLoadingSkills(false);
      }
    };

    loadSkills();
  }, []);

  // Modal & Form State
  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingSkillId, setEditingSkillId] = useState<number | null>(null);
  const [formData, setFormData] = useState<SkillFormData>(INITIAL_FORM_STATE);

  // Remove Modal State
  const [isRemoveModalOpen, setIsRemoveModalOpen] = useState<boolean>(false);
  const [skillToRemove, setSkillToRemove] = useState<{
    id: number;
    name: string;
    type: "teach" | "learn";
  } | null>(null);

  // Notification Toast State
  const [toastMessage, setToastMessage] = useState<{
    type: "success" | "danger";
    text: string;
  } | null>(null);

  const showToast = (type: "success" | "danger", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Open Form Modal for adding
  const handleOpenAddModal = (defaultType: "teach" | "learn" = "teach") => {
    setEditingSkillId(null);
    setFormData({
      ...INITIAL_FORM_STATE,
      type: defaultType,
    });
    setIsFormModalOpen(true);
  };

  // Open Form Modal for editing
  const handleOpenEditModal = (
    skill: UserSkillItem,
    type: "teach" | "learn"
  ) => {
    setEditingSkillId(skill.id);
    setFormData({
      id: skill.id,
      name: skill.name,
      category: (skill.category as SkillCategory) || "Technology & Coding",
      type,
      proficiency: skill.proficiency || "Intermediate",
      description: skill.description || "",
      deliveryMethod: skill.deliveryMethod || "Both",
      availability: skill.availability || "Flexible",
    });
    setIsFormModalOpen(true);
  };

  // Save (Add or Update) Skill
  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) return;

    try {
      const dto = {
        skillName: formData.name.trim(),
        category: formData.category,
        isTeaching: formData.type === "teach",
        proficiency: formData.proficiency,
        deliveryMethod: formData.deliveryMethod,
        availability: formData.availability.trim(),
        description: formData.description.trim(),
      };

      if (editingSkillId !== null) {
        // Update existing skill in the database
        const updated = await api.updateUserSkill(editingSkillId, dto);

        const updatedSkill: UserSkillItem = {
          id: updated.id,
          name: updated.skillName,
          category: updated.category as SkillCategory,
          proficiency: updated.proficiency as ProficiencyLevel,
          deliveryMethod: updated.deliveryMethod as DeliveryMethod,
          availability: updated.availability || undefined,
          description: updated.description || undefined,
        };

        // Remove it from both lists first
        setSkillsTeaching((prev) =>
          prev.filter((item) => item.id !== editingSkillId)
        );

        setSkillsLearning((prev) =>
          prev.filter((item) => item.id !== editingSkillId)
        );

        // Then put it into the correct list
        if (formData.type === "teach") {
          setSkillsTeaching((prev) => [updatedSkill, ...prev]);
        } else {
          setSkillsLearning((prev) => [updatedSkill, ...prev]);
        }

        showToast(
          "success",
          `✓ Updated "${formData.name.trim()}" successfully!`
        );
      } else {
        // Create new skill in the database
        const created = await api.addUserSkill(dto);

        const newSkill: UserSkillItem = {
          id: created.id,
          name: created.skillName,
          category: created.category as SkillCategory,
          proficiency: created.proficiency as ProficiencyLevel,
          deliveryMethod: created.deliveryMethod as DeliveryMethod,
          availability: created.availability || undefined,
          description: created.description || undefined,
        };

        if (formData.type === "teach") {
          setSkillsTeaching((prev) => [newSkill, ...prev]);
        } else {
          setSkillsLearning((prev) => [newSkill, ...prev]);
        }

        showToast(
          "success",
          `✓ Added "${formData.name.trim()}" to your ${
            formData.type === "teach" ? "teaching offers" : "learning wishlist"
          }!`
        );
      }

      setIsFormModalOpen(false);
    } catch (error) {
      console.error("Failed to save skill:", error);

      showToast(
        "danger",
        error instanceof Error ? error.message : "Failed to save skill."
      );
    }
  };

  // Open Remove Confirmation Modal
  const handleOpenRemoveModal = (
    id: number,
    name: string,
    type: "teach" | "learn"
  ) => {
    setSkillToRemove({ id, name, type });
    setIsRemoveModalOpen(true);
  };

  // Confirm Removal
  const handleConfirmRemove = async () => {
    if (!skillToRemove) return;

    try {
      await api.deleteUserSkill(skillToRemove.id);

      if (skillToRemove.type === "teach") {
        setSkillsTeaching((prev) =>
          prev.filter((item) => item.id !== skillToRemove.id)
        );
      } else {
        setSkillsLearning((prev) =>
          prev.filter((item) => item.id !== skillToRemove.id)
        );
      }

      showToast(
        "success",
        `✓ Removed "${skillToRemove.name}" from your profile.`
      );

      setIsRemoveModalOpen(false);
      setSkillToRemove(null);
    } catch (error) {
      console.error("Failed to remove skill:", error);

      showToast(
        "danger",
        error instanceof Error ? error.message : "Failed to remove skill."
      );
    }
  };

  const totalSkillsCount = skillsTeaching.length + skillsLearning.length;

  return (
    <div className="my-skills-page">
      <div className="my-skills-container">
        {/* Navigation Breadcrumb */}
        <div className="skills-nav-bar">
          <Link to="/dashboard" className="back-link">
            ← Back to Dashboard
          </Link>
          <Link to="/skills" className="back-link">
            🔍 Browse Community Skills
          </Link>
        </div>

        {/* Action Toast Alert */}
        {toastMessage && (
          <div className={`action-toast ${toastMessage.type}`}>
            <span>{toastMessage.text}</span>
            <button
              className="close-toast-btn"
              onClick={() => setToastMessage(null)}
              aria-label="Close notification"
            >
              ✕
            </button>
          </div>
        )}

        {/* Page Header Card */}
        <div className="my-skills-header-card">
          <div className="header-text-group">
            <h1>My Skills</h1>
            <p>
              Tell the community what you can teach and what you want to learn.
            </p>
          </div>
          <button
            className="btn-add-skill-hero"
            onClick={() => handleOpenAddModal("teach")}
          >
            <span>+</span> Add Skill
          </button>
        </div>

        {/* Overall Empty State if user has 0 skills */}
        {/* Skills Content */}
        {loadingSkills ? (
          <div className="empty-skills-card">
            <div className="empty-icon">⏳</div>
            <h3>Loading your skills...</h3>
            <p>Please wait while we load your skills.</p>
          </div>
        ) : totalSkillsCount === 0 ? (
          <div className="empty-skills-card">
            <div className="empty-icon">💡</div>
            <h3>You haven't added any skills yet.</h3>
            <p>Add something you can teach or something you'd like to learn.</p>
            <button
              className="btn-empty-add"
              onClick={() => handleOpenAddModal("teach")}
            >
              + Add Your First Skill
            </button>
          </div>
        ) : (
          <>
            {/* SECTION 1: SKILLS I CAN TEACH */}
            <section className="skills-section">
              <div className="section-title-bar">
                <div className="section-heading-group">
                  <span className="section-icon-badge">🎓</span>
                  <h2>Skills I Can Teach</h2>
                  <span className="count-pill">{skillsTeaching.length}</span>
                </div>

                <button
                  className="btn-quick-add"
                  onClick={() => handleOpenAddModal("teach")}
                >
                  + Add Teaching Skill
                </button>
              </div>

              {skillsTeaching.length === 0 ? (
                <div className="empty-skills-card">
                  <div className="empty-icon">🎓</div>
                  <h3>No teaching skills added yet.</h3>
                  <p>Share your knowledge with the South African community.</p>
                  <button
                    className="btn-empty-add"
                    onClick={() => handleOpenAddModal("teach")}
                  >
                    + Add a Skill You Can Teach
                  </button>
                </div>
              ) : (
                <div className="my-skills-grid">
                  {skillsTeaching.map((skill) => {
                    const icon = CATEGORY_ICONS[skill.category] || "💡";

                    return (
                      <div
                        key={skill.id}
                        className="my-skill-card teach-border"
                      >
                        <div>
                          <div className="card-tags-row">
                            <span className="cat-badge">
                              {icon} {skill.category}
                            </span>

                            <span
                              className={`level-badge level-${skill.proficiency}`}
                            >
                              {skill.proficiency}
                            </span>
                          </div>

                          <h3 className="my-skill-title">{skill.name}</h3>

                          {skill.description && (
                            <p className="my-skill-desc">{skill.description}</p>
                          )}
                        </div>

                        <div>
                          <div className="my-skill-meta-box">
                            <div className="meta-item">
                              <span className="method-tag">
                                {skill.deliveryMethod === "Online" &&
                                  "✓ Online"}

                                {skill.deliveryMethod === "InPerson" &&
                                  "✓ In Person"}

                                {skill.deliveryMethod === "Both" &&
                                  "✓ Online & ✓ In Person"}
                              </span>
                            </div>

                            {skill.availability && (
                              <div className="meta-item">
                                <span>🕒 {skill.availability}</span>
                              </div>
                            )}
                          </div>

                          <div className="card-actions-row">
                            <button
                              className="btn-card-edit"
                              onClick={() =>
                                handleOpenEditModal(skill, "teach")
                              }
                            >
                              ✏️ Edit
                            </button>

                            <button
                              className="btn-card-remove"
                              onClick={() =>
                                handleOpenRemoveModal(
                                  skill.id,
                                  skill.name,
                                  "teach"
                                )
                              }
                            >
                              🗑️ Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* SECTION 2: SKILLS I WANT TO LEARN */}
            <section className="skills-section">
              <div className="section-title-bar">
                <div className="section-heading-group">
                  <span className="section-icon-badge">🎯</span>
                  <h2>Skills I Want To Learn</h2>

                  <span className="count-pill learning-pill">
                    {skillsLearning.length}
                  </span>
                </div>

                <button
                  className="btn-quick-add"
                  onClick={() => handleOpenAddModal("learn")}
                >
                  + Add Learning Goal
                </button>
              </div>

              {skillsLearning.length === 0 ? (
                <div className="empty-skills-card">
                  <div className="empty-icon">🎯</div>
                  <h3>No learning goals added yet.</h3>
                  <p>
                    Tell mentors what skills or trades you'd like to master.
                  </p>

                  <button
                    className="btn-empty-add"
                    onClick={() => handleOpenAddModal("learn")}
                  >
                    + Add a Skill You Want to Learn
                  </button>
                </div>
              ) : (
                <div className="my-skills-grid">
                  {skillsLearning.map((skill) => {
                    const icon = CATEGORY_ICONS[skill.category] || "💡";

                    return (
                      <div
                        key={skill.id}
                        className="my-skill-card learn-border"
                      >
                        <div>
                          <div className="card-tags-row">
                            <span className="cat-badge">
                              {icon} {skill.category}
                            </span>

                            <span
                              className={`level-badge level-${skill.proficiency}`}
                            >
                              Goal: {skill.proficiency}
                            </span>
                          </div>

                          <h3 className="my-skill-title">{skill.name}</h3>

                          {skill.description && (
                            <p className="my-skill-desc">{skill.description}</p>
                          )}
                        </div>

                        <div>
                          <div className="my-skill-meta-box">
                            <div className="meta-item">
                              <span className="method-tag">
                                {skill.deliveryMethod === "Online" &&
                                  "✓ Online"}

                                {skill.deliveryMethod === "InPerson" &&
                                  "✓ In Person"}

                                {skill.deliveryMethod === "Both" &&
                                  "✓ Online & ✓ In Person"}

                                {!skill.deliveryMethod && "✓ Flexible Delivery"}
                              </span>
                            </div>

                            {skill.availability && (
                              <div className="meta-item">
                                <span>🕒 {skill.availability}</span>
                              </div>
                            )}
                          </div>

                          <div className="card-actions-row">
                            <button
                              className="btn-card-edit"
                              onClick={() =>
                                handleOpenEditModal(skill, "learn")
                              }
                            >
                              ✏️ Edit
                            </button>

                            <button
                              className="btn-card-remove"
                              onClick={() =>
                                handleOpenRemoveModal(
                                  skill.id,
                                  skill.name,
                                  "learn"
                                )
                              }
                            >
                              🗑️ Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {/* ADD / EDIT SKILL MODAL */}
        {isFormModalOpen && (
          <div
            className="modal-backdrop"
            onClick={() => setIsFormModalOpen(false)}
          >
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <h3>
                  {editingSkillId !== null
                    ? "✏️ Edit Skill"
                    : "✨ Add New Skill"}
                </h3>
                <button
                  className="modal-close-icon"
                  onClick={() => setIsFormModalOpen(false)}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveSkill}>
                <div className="modal-form-body">
                  {/* Type Selector (Teach vs Learn) */}
                  <div className="form-field">
                    <label>Skill Type</label>
                    <div className="type-radio-group">
                      <label
                        className={`radio-card-label ${
                          formData.type === "teach" ? "checked-teach" : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="skillType"
                          value="teach"
                          checked={formData.type === "teach"}
                          onChange={() =>
                            setFormData((prev) => ({ ...prev, type: "teach" }))
                          }
                        />
                        <span>🎓 I Can Teach</span>
                      </label>

                      <label
                        className={`radio-card-label ${
                          formData.type === "learn" ? "checked-learn" : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="skillType"
                          value="learn"
                          checked={formData.type === "learn"}
                          onChange={() =>
                            setFormData((prev) => ({ ...prev, type: "learn" }))
                          }
                        />
                        <span>🎯 I Want To Learn</span>
                      </label>
                    </div>
                  </div>

                  {/* Skill Name */}
                  <div className="form-field">
                    <label htmlFor="skill-name-input">Skill Name</label>
                    <input
                      id="skill-name-input"
                      type="text"
                      className="field-input"
                      placeholder="e.g. Python, Domestic Plumbing, Matric Maths"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  {/* Category */}
                  <div className="form-field">
                    <label htmlFor="skill-category-select">Category</label>
                    <select
                      id="skill-category-select"
                      className="field-select"
                      value={formData.category}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          category: e.target.value as SkillCategory,
                        }))
                      }
                    >
                      {SKILL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {CATEGORY_ICONS[cat] || "💡"} {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Proficiency Level */}
                  <div className="form-field">
                    <label htmlFor="proficiency-select">
                      {formData.type === "teach"
                        ? "Your Teaching Proficiency"
                        : "Target Learning Goal"}
                    </label>
                    <select
                      id="proficiency-select"
                      className="field-select"
                      value={formData.proficiency}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          proficiency: e.target.value as ProficiencyLevel,
                        }))
                      }
                    >
                      <option value="Beginner">
                        Beginner — Basic concepts & fundamentals
                      </option>
                      <option value="Intermediate">
                        Intermediate — Practical hands-on skills
                      </option>
                      <option value="Advanced">
                        Advanced — Complex workflows & techniques
                      </option>
                      <option value="Expert">
                        Expert — Professional mastery & deep problem-solving
                      </option>
                    </select>
                  </div>

                  {/* Delivery Format */}
                  <div className="form-field">
                    <label>Preferred Delivery Method</label>
                    <div className="delivery-options-row">
                      <label className="delivery-radio-label">
                        <input
                          type="radio"
                          name="deliveryMethod"
                          value="Online"
                          checked={formData.deliveryMethod === "Online"}
                          onChange={() =>
                            setFormData((prev) => ({
                              ...prev,
                              deliveryMethod: "Online",
                            }))
                          }
                        />
                        <span>🌐 Online</span>
                      </label>

                      <label className="delivery-radio-label">
                        <input
                          type="radio"
                          name="deliveryMethod"
                          value="InPerson"
                          checked={formData.deliveryMethod === "InPerson"}
                          onChange={() =>
                            setFormData((prev) => ({
                              ...prev,
                              deliveryMethod: "InPerson",
                            }))
                          }
                        />
                        <span>🤝 In Person</span>
                      </label>

                      <label className="delivery-radio-label">
                        <input
                          type="radio"
                          name="deliveryMethod"
                          value="Both"
                          checked={formData.deliveryMethod === "Both"}
                          onChange={() =>
                            setFormData((prev) => ({
                              ...prev,
                              deliveryMethod: "Both",
                            }))
                          }
                        />
                        <span>🔄 Both (Online / In Person)</span>
                      </label>
                    </div>
                  </div>

                  {/* Availability */}
                  <div className="form-field">
                    <label htmlFor="availability-input">
                      Availability Schedule
                    </label>
                    <select
                      id="availability-select"
                      className="field-select"
                      value={formData.availability}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          availability: e.target.value,
                        }))
                      }
                      required
                    >
                      <option value="Weekday Mornings">Weekday Mornings</option>
                      <option value="Weekday Afternoons">
                        Weekday Afternoons
                      </option>
                      <option value="Weekday Evenings">Weekday Evenings</option>
                      <option value="Weekends">Weekends</option>
                      <option value="Weekends & Evenings">
                        Weekends & Evenings
                      </option>
                      <option value="Flexible">Flexible</option>
                    </select>
                  </div>

                  {/* Description */}
                  <div className="form-field">
                    <label htmlFor="description-input">Description</label>
                    <textarea
                      id="description-input"
                      className="field-textarea"
                      placeholder={
                        formData.type === "teach"
                          ? "What can you help others achieve or build? Mention what's covered..."
                          : "What would you like to learn or practice? Mention your goals..."
                      }
                      value={formData.description}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      rows={3}
                    />
                  </div>
                </div>

                <div className="modal-actions-footer">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={() => setIsFormModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-save-submit">
                    {editingSkillId !== null ? "Save Changes" : "+ Add Skill"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* REMOVE CONFIRMATION MODAL */}
        {isRemoveModalOpen && skillToRemove && (
          <div
            className="modal-backdrop"
            onClick={() => setIsRemoveModalOpen(false)}
          >
            <div
              className="modal-box remove-modal-box"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="remove-modal-body">
                <div className="remove-warning-icon">⚠️</div>
                <h3>Remove {skillToRemove.name}?</h3>
                <p>
                  This skill will be removed from your SkillSwap profile and
                  matches.
                </p>
              </div>
              <div className="modal-actions-footer">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => {
                    setIsRemoveModalOpen(false);
                    setSkillToRemove(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-danger-confirm"
                  onClick={handleConfirmRemove}
                >
                  Remove Skill
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MySkillsPage;
