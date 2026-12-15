import { getCollection, getEntry } from "astro:content";

export const recentLimit = 3;
export const postUrl = (id: string) => `/writing/${id}/`;
export const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export async function getProfile() {
  const bio = await getEntry("profile", "bio");
  if (!bio) throw new Error("Missing src/content/bio.md");
  const { firstName, lastName } = bio.data;
  return { bio, name: `${firstName} ${lastName}`, shortName: `${firstName} ${lastName[0]}` };
}

export async function publishedPosts() {
  const posts = await getCollection("posts", ({ data }) => !data.draft);
  return posts.sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id),
  );
}

export async function orderedProjects() {
  const projects = await getCollection("projects");
  return projects.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

export async function recentProjects() {
  // Stable sort preserves gallery order for ties and undated projects.
  const projects = await orderedProjects();
  return projects
    .sort(
      (a, b) =>
        (b.data.date?.getTime() ?? Number.MIN_SAFE_INTEGER) -
        (a.data.date?.getTime() ?? Number.MIN_SAFE_INTEGER),
    )
    .slice(0, recentLimit);
}
