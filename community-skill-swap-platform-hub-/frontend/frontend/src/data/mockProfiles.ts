import type { UserProfile } from "../types";

// ==========================================================
// CURRENT USER MOCK (Logged-in user profile for testing)
// ==========================================================
export const CURRENT_USER_PROFILE: UserProfile = {
  id: 1,
  name: "Lutendo Ndou",
  location: "Johannesburg, Gauteng",
  province: "Gauteng",
  bio: "Full stack developer & tech enthusiast. Looking to learn photography, design, and practical woodworking.",
  rating: 4.9,
  reviewCount: 14,
  completedSwaps: 8,
  memberSince: "January 2026",
  badges: ["Verified Member", "Top Contributor", "Speedy Responder"],
  teachingMethods: ["Online", "InPerson"],
  skillsTeaching: [
    {
      id: 1,
      name: "Python for Data Analysis & Automation",
      category: "Technology",
      proficiency: "Advanced",
      deliveryMethod: "Both",
      availability: "Weekends & Evenings",
      description:
        "Hands-on Python scripts, pandas data processing, and automation bots.",
    },
    {
      id: 2,
      name: "Full Stack Web Development (React & Node)",
      category: "Technology",
      proficiency: "Expert",
      deliveryMethod: "Online",
      availability: "Flexible times",
      description:
        "Modern web apps, React components, state management, and REST APIs.",
    },
  ],
  skillsLearning: [
    {
      id: 11,
      name: "Graphic Design & UI Fundamentals",
      category: "Creative",
      proficiency: "Beginner",
      description:
        "Looking to master typography, color theory, and Figma layouts.",
    },
    {
      id: 12,
      name: "Domestic Electrical Wiring & Solar",
      category: "Trades",
      proficiency: "Beginner",
      description:
        "Eager to understand home solar inverter setups and backup wiring.",
    },
  ],
};

// ==========================================================
// COMMUNITY USERS DIRECTORY MOCK
// ==========================================================
export const COMMUNITY_PROFILES: Record<number, UserProfile> = {
  1: CURRENT_USER_PROFILE,

  2: {
    id: 2,
    name: "Sarah Mthembu",
    location: "Pretoria, Gauteng",
    province: "Gauteng",
    bio: "I enjoy helping people learn graphic design, Figma workflows, and UI fundamentals. Always passionate about mentoring creatives!",
    rating: 4.8,
    reviewCount: 12,
    completedSwaps: 12,
    memberSince: "2026",
    badges: ["Verified Member", "Design Mentor"],
    teachingMethods: ["Online", "InPerson"],
    skillsTeaching: [
      {
        id: 201,
        name: "Graphic Design & Branding",
        category: "Creative",
        proficiency: "Intermediate",
        deliveryMethod: "Online",
        availability: "Saturdays 10:00 - 14:00",
        description:
          "Visual identity, vector logo design, color theory, and Adobe Illustrator basics.",
      },
      {
        id: 202,
        name: "UI/UX Design Fundamentals",
        category: "Creative",
        proficiency: "Intermediate",
        deliveryMethod: "Both",
        availability: "Weekday Evenings",
        description:
          "User journey mapping, wireframing, and responsive UI interfaces.",
      },
      {
        id: 203,
        name: "Figma Prototyping & Design Systems",
        category: "Creative",
        proficiency: "Advanced",
        deliveryMethod: "Online",
        availability: "Weekends",
        description:
          "Auto-layout, reusable components, interactive prototypes, and token styles.",
      },
    ],
    skillsLearning: [
      {
        id: 211,
        name: "Python for Data Analysis & Automation",
        category: "Technology",
        proficiency: "Beginner",
        description:
          "Want to learn scripting to automate asset exporting and client report generation.",
      },
      {
        id: 212,
        name: "Data Analysis & Business Dashboards",
        category: "Business",
        proficiency: "Beginner",
        description:
          "Looking to understand analytics dashboards and spreadsheet visualization.",
      },
    ],
  },

  101: {
    id: 101,
    name: "Thabo Mokoena",
    location: "Johannesburg, Gauteng",
    province: "Gauteng",
    bio: "Software developer with 5+ years of building web applications. Enthusiastic about mentoring people entering tech.",
    rating: 4.9,
    reviewCount: 16,
    completedSwaps: 15,
    memberSince: "2026",
    badges: ["Verified Member", "Tech Pioneer"],
    teachingMethods: ["Online"],
    skillsTeaching: [
      {
        id: 1011,
        name: "Full Stack Web Development (React & Node)",
        category: "Technology",
        proficiency: "Advanced",
        deliveryMethod: "Online",
        availability: "Evenings after 18:00",
        description:
          "Building production React web applications, database queries, and deployment.",
      },
      {
        id: 1012,
        name: "Git, GitHub & Developer Tooling",
        category: "Technology",
        proficiency: "Advanced",
        deliveryMethod: "Online",
        availability: "Weekends",
        description:
          "Branching strategies, pull requests, resolving conflicts, and CI/CD pipelines.",
      },
    ],
    skillsLearning: [
      {
        id: 1013,
        name: "Small Business Bookkeeping & Tax",
        category: "Business",
        proficiency: "Beginner",
        description:
          "Need practical guidance on SARS compliance, invoicing, and bookkeeping.",
      },
    ],
  },

  102: {
    id: 102,
    name: "Naledi Khumalo",
    location: "Pretoria, Gauteng",
    province: "Gauteng",
    bio: "Passionate high school tutor specializing in Matric Maths, Calculus, and Physical Sciences exam prep.",
    rating: 5.0,
    reviewCount: 22,
    completedSwaps: 19,
    memberSince: "2026",
    badges: ["Top Rated", "Verified Member", "STEM Mentor"],
    teachingMethods: ["Both"],
    skillsTeaching: [
      {
        id: 1021,
        name: "Matric Maths & Physical Sciences",
        category: "Education",
        proficiency: "Expert",
        deliveryMethod: "Both",
        availability: "Mon/Wed/Fri 16:00 - 19:00",
        description:
          "Calculus, trigonometry, kinematics, chemistry stoichiometry, and past paper drills.",
      },
    ],
    skillsLearning: [
      {
        id: 1022,
        name: "Domestic Electrical Wiring & Solar",
        category: "Trades",
        proficiency: "Beginner",
        description:
          "Want to learn basic household electrical safety and solar backup systems.",
      },
    ],
  },

  103: {
    id: 103,
    name: "Sipho Dlamini",
    location: "Durban, KwaZulu-Natal",
    province: "KwaZulu-Natal",
    bio: "Certified electrical artisan passionate about solar power installations, load shedding setups, and green energy.",
    rating: 4.8,
    reviewCount: 9,
    completedSwaps: 7,
    memberSince: "2026",
    badges: ["Verified Tradesman", "Solar Specialist"],
    teachingMethods: ["InPerson"],
    skillsTeaching: [
      {
        id: 1031,
        name: "Domestic Electrical Wiring & Solar",
        category: "Trades",
        proficiency: "Expert",
        deliveryMethod: "InPerson",
        availability: "Saturday Mornings",
        description:
          "Safe circuit wiring, breaker replacement, multimeter diagnostics, and solar inverter setup.",
      },
    ],
    skillsLearning: [
      {
        id: 1032,
        name: "Matric Maths & Physical Sciences",
        category: "Education",
        proficiency: "Beginner",
        description:
          "Looking for tutoring assistance for electrical engineering calculations.",
      },
    ],
  },

  104: {
    id: 104,
    name: "Zola Ndlovu",
    location: "Cape Town, Western Cape",
    province: "Western Cape",
    bio: "Fashion designer and garment maker blending modern aesthetics with traditional South African prints.",
    rating: 4.9,
    reviewCount: 18,
    completedSwaps: 14,
    memberSince: "2026",
    badges: ["Verified Member", "Master Artisan"],
    teachingMethods: ["Both"],
    skillsTeaching: [
      {
        id: 1041,
        name: "Fashion Design & Traditional Sewing",
        category: "Creative",
        proficiency: "Advanced",
        deliveryMethod: "Both",
        availability: "Flexible Weekdays",
        description:
          "Pattern drafting, sewing machine mastery, fabric cutting, and garment finishing.",
      },
    ],
    skillsLearning: [
      {
        id: 1042,
        name: "Portrait & Event Photography",
        category: "Creative",
        proficiency: "Beginner",
        description:
          "Want to learn product photography and studio lighting for fashion lookbooks.",
      },
    ],
  },

  105: {
    id: 105,
    name: "Keletso Molefe",
    location: "Bloemfontein, Free State",
    province: "Free State",
    bio: "Accounting practitioner helping community entrepreneurs, freelancers, and small businesses understand their books.",
    rating: 4.7,
    reviewCount: 11,
    completedSwaps: 9,
    memberSince: "2026",
    badges: ["Verified Member", "Finance Pro"],
    teachingMethods: ["Online"],
    skillsTeaching: [
      {
        id: 1051,
        name: "Small Business Bookkeeping & Tax",
        category: "Business",
        proficiency: "Advanced",
        deliveryMethod: "Online",
        availability: "Tuesday/Thursday Evenings",
        description:
          "Cash flow tracking, SARS eFiling, basic financial statements, and QuickBooks.",
      },
    ],
    skillsLearning: [
      {
        id: 1052,
        name: "Python for Data Analysis & Automation",
        category: "Technology",
        proficiency: "Beginner",
        description:
          "Interested in automating Excel spreadsheets and financial reconciliations with Python.",
      },
    ],
  },

  106: {
    id: 106,
    name: "Anika Van Der Merwe",
    location: "Stellenbosch, Western Cape",
    province: "Western Cape",
    bio: "Passionate baker sharing the science and craft of slow-fermented artisan sourdough breads and pastries.",
    rating: 5.0,
    reviewCount: 15,
    completedSwaps: 11,
    memberSince: "2026",
    badges: ["Verified Member", "Culinary Expert"],
    teachingMethods: ["InPerson"],
    skillsTeaching: [
      {
        id: 1061,
        name: "Artisan Bread & Sourdough Baking",
        category: "Other",
        proficiency: "Advanced",
        deliveryMethod: "InPerson",
        availability: "Sundays",
        description:
          "Starter cultivation, hydration percentages, shaping, scoring, and Dutch oven baking.",
      },
    ],
    skillsLearning: [
      {
        id: 1062,
        name: "Full Stack Web Development",
        category: "Technology",
        proficiency: "Beginner",
        description:
          "Would love to build a small online ordering catalog for local bakery customers.",
      },
    ],
  },

  107: {
    id: 107,
    name: "Lwazi Sithole",
    location: "Johannesburg, Gauteng",
    province: "Gauteng",
    bio: "Data analyst and Python automation enthusiast. Excited to trade programming tutorials for practical DIY skills.",
    rating: 4.8,
    reviewCount: 8,
    completedSwaps: 6,
    memberSince: "2026",
    badges: ["Verified Member"],
    teachingMethods: ["Online"],
    skillsTeaching: [
      {
        id: 1071,
        name: "Python for Data Analysis & Automation",
        category: "Technology",
        proficiency: "Intermediate",
        deliveryMethod: "Online",
        availability: "Weekends",
        description:
          "Data scraping, Pandas dataframes, CSV transformations, and automating repetitive tasks.",
      },
    ],
    skillsLearning: [
      {
        id: 1072,
        name: "Domestic Electrical Wiring & Solar",
        category: "Trades",
        proficiency: "Beginner",
        description:
          "Want to learn DIY electrical safety and home battery setup.",
      },
    ],
  },

  108: {
    id: 108,
    name: "Tariq Adams",
    location: "Cape Town, Western Cape",
    province: "Western Cape",
    bio: "Freelance photographer specializing in natural light portraits, product shots, and Lightroom photo editing.",
    rating: 4.9,
    reviewCount: 14,
    completedSwaps: 10,
    memberSince: "2026",
    badges: ["Verified Member", "Visual Artist"],
    teachingMethods: ["Both"],
    skillsTeaching: [
      {
        id: 1081,
        name: "Portrait & Event Photography",
        category: "Creative",
        proficiency: "Advanced",
        deliveryMethod: "Both",
        availability: "Saturdays",
        description:
          "Camera exposure triangle, lens selection, natural lighting, and Adobe Lightroom editing.",
      },
    ],
    skillsLearning: [
      {
        id: 1082,
        name: "Fashion Design & Traditional Sewing",
        category: "Creative",
        proficiency: "Beginner",
        description:
          "Want to learn basics of garment construction to make custom photo backdrop props.",
      },
    ],
  },
};

// ==========================================================
// HELPER METHODS (MOCK STORE)
// ==========================================================
export function getMockUserProfile(id: number): UserProfile | null {
  return COMMUNITY_PROFILES[id] || null;
}

export function getCurrentMockUser(): UserProfile {
  return CURRENT_USER_PROFILE;
}
