export interface User {
  id: string;
  email: string;
  username?: string;
  full_name?: string;
  avatar_url?: string;
  school?: string;
  degree?: string;
  interests?: string[];
  is_onboarded: boolean;
  created_at: string;
  updated_at: string;
}

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface OnboardingData {
  full_name: string;
  username: string;
  school: string;
  degree: string;
  avatar_url?: string;
  interests: string[];
}

export interface UserWithFollowData extends User {
  follower_count?: number;
  following_count?: number;
  is_following?: boolean;
}

// Predefined research interests
export const RESEARCH_INTERESTS = [
  "Machine Learning",
  "Artificial Intelligence",
  "Computer Vision",
  "Natural Language Processing",
  "Robotics",
  "Cybersecurity",
  "Data Science",
  "Bioinformatics",
  "Quantum Computing",
  "Human-Computer Interaction",
  "Software Engineering",
  "Distributed Systems",
  "Computational Biology",
  "Neuroscience",
  "Climate Science",
  "Materials Science",
  "Physics",
  "Chemistry",
  "Mathematics",
  "Statistics",
  "Psychology",
  "Sociology",
  "Economics",
  "Public Health",
  "Medicine",
  "Genetics",
  "Biochemistry",
  "Environmental Science",
  "Astronomy",
  "Geology",
];
