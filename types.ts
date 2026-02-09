export interface TeacherProfile {
  fullName: string;
  icNumber: string;
  schoolName: string;
  phone: string;
  email: string;
  option: string; // Opsyen
  experienceYears: string;
  isConfirmed: boolean; // Disahkan jawatan
  canCommit: boolean;
  isInterestedInDigital: boolean;
  motivation?: string;
  avatarUrl?: string;
}

export interface ApplicantData {
  Timestamp: string;
  FullName: string;
  ICNumber: string;
  SchoolName: string;
  Phone: string;
  Email: string;
  Option: string;
  Experience: string;
  Confirmed: string;
  Committed: string;
  DigitalInterest: string;
  Motivation: string;
  AvatarUrl: string;
}

export enum FormStep {
  INFO = 0,
  CRITERIA = 1,
  AVATAR = 2,
  REVIEW = 3,
  SUCCESS = 4,
}

export const EXPERIENCE_OPTIONS = [
  { value: "0-2", label: "Kurang dari 3 tahun" },
  { value: "3-5", label: "3 - 5 tahun" }, // Target
  { value: "6+", label: "Lebih dari 5 tahun" }
];