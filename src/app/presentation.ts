export function exampleKind(category: string): string {
  if (category === "Ready to review") return "supported request";
  if (category === "Missing information") return "incomplete request";
  if (category === "Conflicting sources") return "conflicting documents";
  return category.toLowerCase();
}
