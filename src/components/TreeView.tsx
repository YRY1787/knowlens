import type { ManifestItem } from "../types/domain";

interface TreeViewProps {
  items: ManifestItem[];
}

export default function TreeView(props: TreeViewProps) {
  return (
    <section className="panel">
      <h2>2. Tree Preview</h2>
      {props.items.length === 0 ? (
        <p>No manifest loaded yet.</p>
      ) : (
        <ul className="simple-list">
          {props.items.map((item) => (
            <li key={item.id}>
              {item.path} [{item.type}]
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
