export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

export async function uniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>
): Promise<string> {
  let slug = slugify(base) || "tenant";
  let suffix = 0;

  while (await exists(slug)) {
    suffix += 1;
    slug = `${slugify(base) || "tenant"}-${suffix}`;
  }

  return slug;
}
