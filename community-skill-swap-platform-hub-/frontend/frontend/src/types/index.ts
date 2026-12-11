export type User = {
  id: number;
  name: string;
  email: string;
  location: string;
  bio: string;
  rating: number;
};

export type Skill = {
  id: number;
  name: string;
  category: string;
  isTeaching: boolean;
  userId: number;
  userName: string;
  location: string;
};

export type Match = {
  id: number;
  skill: string;
  status: "Pending" | "Accepted" | "Declined" | "Completed";
  requesterId: number;
  requester: string;
  recipientId: number;
  recipient: string;
};

export type ReciprocalMatch = {
  matchedUserId: number;
  matchedUserName: string;
  city: string;
  province: string;
  skillTheyTeach: string;
  skillYouTeach: string;
  categoryTheyTeach: string;
  categoryYouTeach: string;
  locationScore: number;
  theirSkillId: number;
  mySkillId: number;
  partnerRating: number;
  deliveryMethod: string;
};

export type SkillCategory =
  | "Technology & Coding"
  | "Languages & Communication"
  | "Trades & DIY"
  | "Creative & Arts"
  | "Business & Marketing"
  | "Health, Fitness & Wellness"
  | "Cooking & Culinary"
  | "Academic & Tutoring";

export const SKILL_CATEGORIES: SkillCategory[] = [
  "Technology & Coding",
  "Languages & Communication",
  "Trades & DIY",
  "Creative & Arts",
  "Business & Marketing",
  "Health, Fitness & Wellness",
  "Cooking & Culinary",
  "Academic & Tutoring",
];

export type ProficiencyLevel =
  | "Beginner"
  | "Intermediate"
  | "Advanced"
  | "Expert";

export type DeliveryMethod = "Online" | "InPerson" | "Both";

export type UserSkillItem = {
  id: number;
  name: string;
  category: SkillCategory | string;
  proficiency: ProficiencyLevel;
  deliveryMethod?: DeliveryMethod;
  availability?: string;
  description?: string;
};

export type UserProfile = {
  id: number;
  name: string;
  location: string;
  province?: string;
  bio: string;
  rating: number;
  reviewCount?: number;
  completedSwaps: number;
  memberSince: string;
  badges: string[];
  teachingMethods?: DeliveryMethod[];
  skillsTeaching: UserSkillItem[];
  skillsLearning: UserSkillItem[];
};

export type SwapStatus =
  | "PENDING"
  | "ACTIVE"
  | "COMPLETED"
  | "DECLINED"
  | "CANCELLED";

export type SwapDirection = "incoming" | "outgoing";

export interface SwapItem {
  id: number;
  partnerId: number;
  partnerName: string;
  partnerAvatarInitials: string;
  partnerLocation: string;
  partnerRating: number;
  youTeach: string;
  youTeachCategory?: string;
  youLearn: string;
  youLearnCategory?: string;
  direction?: SwapDirection;
  status: SwapStatus;
  deliveryMethod: DeliveryMethod | string;
  createdAt: string;
  completedAt?: string;
  note?: string;
  review?: {
    rating: number;
    comment: string;
    reviewedAt: string;
  };
}

export type PartnerContact = {
  partnerName: string;
  email: string;
  whatsAppNumber?: string | null;
};

export type ReviewItem = {
  id: number;
  swapId: number;
  reviewerId: number;
  revieweeId: number;
  reviewerName: string;
  revieweeName: string;
  overallRating: number;
  skillKnowledgeRating: number;
  reliabilityRating: number;
  communicationRating: number;
  wouldSwapAgain: boolean;
  comment?: string | null;
  createdAt: string;
};

export type NotificationItem = {
  id: number;
  type: string;
  title: string;
  message: string;
  targetRoute?: string | null;
  isRead: boolean;
  createdAt: string;
};
