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

export type SourceOfTruth =
  | "authoritative"
  | "duplicate"
  | "draft"
  | "outdated"
  | "archive"
  | "unknown";

export type Lifecycle = "active" | "under_review" | "approved" | "retired" | "unknown";

export type Sensitivity = "public" | "internal" | "confidential" | "restricted" | "unknown";

export interface ItemContext {
  purpose?: string;
  audience?: string;
  owner?: string;
  process?: string;
  sourceOfTruth?: SourceOfTruth;
  lifecycle?: Lifecycle;
  sensitivity?: Sensitivity;
}
