export type ItemType = "folder" | "document" | "asset" | "link" | "unknown";

export interface ManifestItem {
  id: string;
  parentId: string | null;
  type: ItemType;
  name: string;
  path: string;
  depth: number;
  sourceSystem: string;
}

export interface Manifest {
  items: ManifestItem[];
  createdAt: string;
}

export const SOURCE_OF_TRUTH_VALUES = [
  "authoritative",
  "duplicate",
  "draft",
  "outdated",
  "archive",
  "unknown"
] as const;

export type SourceOfTruth = (typeof SOURCE_OF_TRUTH_VALUES)[number];

export const LIFECYCLE_VALUES = ["active", "under_review", "approved", "retired", "unknown"] as const;

export type Lifecycle = (typeof LIFECYCLE_VALUES)[number];

export const SENSITIVITY_VALUES = [
  "public",
  "internal",
  "confidential",
  "restricted",
  "unknown"
] as const;

export type Sensitivity = (typeof SENSITIVITY_VALUES)[number];

export interface ItemContext {
  purpose?: string;
  audience?: string;
  owner?: string;
  process?: string;
  sourceOfTruth?: SourceOfTruth;
  lifecycle?: Lifecycle;
  sensitivity?: Sensitivity;
}
