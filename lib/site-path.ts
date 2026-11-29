export function sitePath(path: string): string {
  if (path.startsWith("/") && !path.startsWith("//")) {
    return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
  }

  return path;
}
