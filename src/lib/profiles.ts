export type UserProfile = "individual" | "small_team" | "organization_agency";

export type ContextField =
  | "purpose"
  | "audience"
  | "owner"
  | "process"
  | "sourceOfTruth"
  | "lifecycle"
  | "sensitivity";

export interface ProfileOption {
  id: UserProfile;
  label: string;
  description: string;
}

export interface ProfileCopy {
  summaryLabel: string;
  findingTone: string;
  aiReadinessNote: string;
}

export const PROFILE_OPTIONS: ProfileOption[] = [
  {
    id: "individual",
    label: "Individual",
    description: "Personal files, notes, projects, learning material, and life administration."
  },
  {
    id: "small_team",
    label: "Small Team",
    description: "Shared folders, team knowledge, repeated work, and ownership clarity."
  },
  {
    id: "organization_agency",
    label: "Organization/Agency",
    description: "Governance, process alignment, handoffs, source-of-truth risk, and AI-readiness."
  }
];

export const CONTEXT_FIELDS_BY_PROFILE: Record<UserProfile, ContextField[]> = {
  individual: ["purpose", "audience", "lifecycle", "sensitivity"],
  small_team: [
    "purpose",
    "audience",
    "owner",
    "process",
    "sourceOfTruth",
    "lifecycle",
    "sensitivity"
  ],
  organization_agency: [
    "purpose",
    "audience",
    "owner",
    "process",
    "sourceOfTruth",
    "lifecycle",
    "sensitivity"
  ]
};

const PROFILE_COPY: Record<UserProfile, ProfileCopy> = {
  individual: {
    summaryLabel: "Individual Assessment",
    findingTone: "personal knowledge system",
    aiReadinessNote:
      "AI-readiness is directional only because this assessment reviews structure and metadata, not file contents."
  },
  small_team: {
    summaryLabel: "Small Team Assessment",
    findingTone: "team knowledge system",
    aiReadinessNote:
      "AI-readiness is directional only because shared ownership and source-of-truth details still need human review."
  },
  organization_agency: {
    summaryLabel: "Organization/Agency Assessment",
    findingTone: "organizational knowledge system",
    aiReadinessNote:
      "AI-readiness is directional only because governance, permissions, and lifecycle decisions require human review."
  }
};

export function getProfileCopy(profile: UserProfile): ProfileCopy {
  return PROFILE_COPY[profile];
}
