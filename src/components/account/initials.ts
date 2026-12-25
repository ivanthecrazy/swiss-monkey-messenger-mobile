// "Walter White" → "WW": the avatar's text while there's no photo.
const initials = (name?: string) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default initials;
