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
