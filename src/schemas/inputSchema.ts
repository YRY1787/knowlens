export interface InputNode {
  name: string;
  type?: string;
  sourceSystem?: string;
  children?: InputNode[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!isRecord(value)) {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function parseNode(value: unknown, location: string, seen: WeakSet<object>): InputNode {
  if (!isRecord(value)) {
    throw new Error(`Invalid input at ${location}: expected object node`);
  }
  if (!isPlainObject(value)) {
    throw new Error(
      `Invalid input at ${location}: expected plain JSON object node`
    );
  }
  if (seen.has(value)) {
    throw new Error(`Invalid input at ${location}: cyclic reference detected`);
  }
  seen.add(value);

  if (typeof value.name !== "string" || value.name.trim().length === 0) {
    throw new Error(`Invalid input at ${location}.name: expected non-empty string`);
  }

  if (value.type !== undefined && typeof value.type !== "string") {
    throw new Error(`Invalid input at ${location}.type: expected string`);
  }

  if (value.sourceSystem !== undefined && typeof value.sourceSystem !== "string") {
    throw new Error(`Invalid input at ${location}.sourceSystem: expected string`);
  }

  let children: InputNode[] | undefined;
  if (value.children !== undefined) {
    if (!Array.isArray(value.children)) {
      throw new Error(`Invalid input at ${location}.children: expected array`);
    }
    children = value.children.map((child, index) =>
      parseNode(child, `${location}.children[${index}]`, seen)
    );
  }

  seen.delete(value);

  return {
    name: value.name.trim(),
    type: value.type,
    sourceSystem: value.sourceSystem,
    children
  };
}

export function parseInputTree(input: unknown): InputNode {
  return parseNode(input, "root", new WeakSet<object>());
}
