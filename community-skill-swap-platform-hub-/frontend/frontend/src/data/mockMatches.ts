export interface SkillMatchItem {
  id: number;
  userId: number;
  mySkillId: number;
  theirSkillId: number;
  userName: string;
  userAvatarInitials: string;
  location: string;
  province: string;
  rating: number;
  matchPercentage: number;
  matchStrength: "Strong" | "Great" | "Potential";
  theyCanTeach: {
    name: string;
    category: string;
    deliveryMethod: string;
    icon: string;
  };
  theyWantToLearn: {
    name: string;
    category: string;
    icon: string;
  };
  youCanTeach: {
    name: string;
    category: string;
    icon: string;
  };
  youWantToLearn: {
    name: string;
    category: string;
    icon: string;
  };
  whyWeMatch: string[];
  deliveryMethods: string[];
}

// export const MOCK_MATCHES: SkillMatchItem[] = [
//   {
//     id: 1,
//     userId: 2,
//     userName: "Sarah Mthembu",
//     userAvatarInitials: "SM",
//     location: "Pretoria, Gauteng",
//     province: "Gauteng",
//     rating: 4.8,
//     matchPercentage: 96,
//     matchStrength: "Strong",
//     theyCanTeach: {
//       name: "Graphic Design & UI Fundamentals",
//       category: "Creative",
//       deliveryMethod: "Online & In Person",
//       icon: "✂️",
//     },
//     theyWantToLearn: {
//       name: "Python for Data Analysis & Automation",
//       category: "Technology",
//       icon: "💻",
//     },
//     youCanTeach: {
//       name: "Python for Data Analysis & Automation",
//       category: "Technology",
//       icon: "💻",
//     },
//     youWantToLearn: {
//       name: "Graphic Design & UI Fundamentals",
//       category: "Creative",
//       icon: "✂️",
//     },
//     whyWeMatch: [
//       "You can teach a skill Sarah wants (Python)",
//       "Sarah can teach a skill you want (Graphic Design & UI)",
//       "Both located in Gauteng province",
//       "Both support online video and in-person sessions",
//     ],
//     deliveryMethods: ["Online", "In Person", "Both"],
//   },
//   {
//     id: 2,
//     userId: 103,
//     userName: "Sipho Dlamini",
//     userAvatarInitials: "SD",
//     location: "Durban, KwaZulu-Natal",
//     province: "KwaZulu-Natal",
//     rating: 4.8,
//     matchPercentage: 92,
//     matchStrength: "Strong",
//     theyCanTeach: {
//       name: "Domestic Electrical Wiring & Solar",
//       category: "Trades",
//       deliveryMethod: "In Person",
//       icon: "⚡",
//     },
//     theyWantToLearn: {
//       name: "Full Stack Web Development (React & Node)",
//       category: "Technology",
//       icon: "💻",
//     },
//     youCanTeach: {
//       name: "Full Stack Web Development (React & Node)",
//       category: "Technology",
//       icon: "💻",
//     },
//     youWantToLearn: {
//       name: "Domestic Electrical Wiring & Solar",
//       category: "Trades",
//       icon: "⚡",
//     },
//     whyWeMatch: [
//       "Sipho teaches Solar & Electrical Setup on your learning wishlist",
//       "You can build portfolio & web presence for Sipho",
//       "High reciprocal barter value in high-demand trades",
//       "Flexible weekend schedule",
//     ],
//     deliveryMethods: ["In Person", "Both"],
//   },
//   {
//     id: 3,
//     userId: 105,
//     userName: "Keletso Molefe",
//     userAvatarInitials: "KM",
//     location: "Bloemfontein, Free State",
//     province: "Free State",
//     rating: 4.7,
//     matchPercentage: 88,
//     matchStrength: "Great",
//     theyCanTeach: {
//       name: "Small Business Bookkeeping & Tax",
//       category: "Business",
//       deliveryMethod: "Online",
//       icon: "📊",
//     },
//     theyWantToLearn: {
//       name: "Python for Data Analysis & Automation",
//       category: "Technology",
//       icon: "💻",
//     },
//     youCanTeach: {
//       name: "Python for Data Analysis & Automation",
//       category: "Technology",
//       icon: "💻",
//     },
//     youWantToLearn: {
//       name: "Small Business Bookkeeping & Tax",
//       category: "Business",
//       icon: "📊",
//     },
//     whyWeMatch: [
//       "You teach Python automation which Keletso is seeking",
//       "Keletso teaches practical SARS and small business compliance",
//       "Both active in online video mentoring sessions",
//       "Weekly mutual skill check-ins",
//     ],
//     deliveryMethods: ["Online", "Both"],
//   },
//   {
//     id: 4,
//     userId: 108,
//     userName: "Tariq Adams",
//     userAvatarInitials: "TA",
//     location: "Cape Town, Western Cape",
//     province: "Western Cape",
//     rating: 4.9,
//     matchPercentage: 84,
//     matchStrength: "Great",
//     theyCanTeach: {
//       name: "Portrait & Event Photography",
//       category: "Creative",
//       deliveryMethod: "Online & In Person",
//       icon: "📷",
//     },
//     theyWantToLearn: {
//       name: "Full Stack Web Development (React & Node)",
//       category: "Technology",
//       icon: "💻",
//     },
//     youCanTeach: {
//       name: "Full Stack Web Development (React & Node)",
//       category: "Technology",
//       icon: "💻",
//     },
//     youWantToLearn: {
//       name: "Portrait & Event Photography",
//       category: "Creative",
//       icon: "📷",
//     },
//     whyWeMatch: [
//       "Matches your learning interest in photography and lighting",
//       "Tariq wants to build a photography portfolio website with React",
//       "Both verified community members with high ratings",
//     ],
//     deliveryMethods: ["Online", "In Person", "Both"],
//   },
//   {
//     id: 5,
//     userId: 101,
//     userName: "Thabo Mokoena",
//     userAvatarInitials: "TM",
//     location: "Johannesburg, Gauteng",
//     province: "Gauteng",
//     rating: 4.9,
//     matchPercentage: 79,
//     matchStrength: "Potential",
//     theyCanTeach: {
//       name: "Git, GitHub & Developer Tooling",
//       category: "Technology",
//       deliveryMethod: "Online",
//       icon: "💻",
//     },
//     theyWantToLearn: {
//       name: "Python for Data Analysis & Automation",
//       category: "Technology",
//       icon: "💻",
//     },
//     youCanTeach: {
//       name: "Python for Data Analysis & Automation",
//       category: "Technology",
//       icon: "💻",
//     },
//     youWantToLearn: {
//       name: "Git, GitHub & Developer Tooling",
//       category: "Technology",
//       icon: "💻",
//     },
//     whyWeMatch: [
//       "Same city (Johannesburg, Gauteng)",
//       "Peer collaboration and CI/CD code pairing",
//       "Mutual tech mentorship and project reviews",
//     ],
//     deliveryMethods: ["Online", "In Person", "Both"],
//   },
//   {
//     id: 6,
//     userId: 106,
//     userName: "Anika Van Der Merwe",
//     userAvatarInitials: "AV",
//     location: "Stellenbosch, Western Cape",
//     province: "Western Cape",
//     rating: 5.0,
//     matchPercentage: 75,
//     matchStrength: "Potential",
//     theyCanTeach: {
//       name: "Artisan Bread & Sourdough Baking",
//       category: "Other",
//       deliveryMethod: "In Person",
//       icon: "🍞",
//     },
//     theyWantToLearn: {
//       name: "Full Stack Web Development (React & Node)",
//       category: "Technology",
//       icon: "💻",
//     },
//     youCanTeach: {
//       name: "Full Stack Web Development (React & Node)",
//       category: "Technology",
//       icon: "💻",
//     },
//     youWantToLearn: {
//       name: "Artisan Bread & Sourdough Baking",
//       category: "Other",
//       icon: "🍞",
//     },
//     whyWeMatch: [
//       "You can build an online ordering catalog for Anika",
//       "Anika shares artisan baking & sourdough fermentation techniques",
//       "Top-rated mentor in Western Cape (5.0 ★)",
//     ],
//     deliveryMethods: ["In Person", "Both"],
//   },
// ];
