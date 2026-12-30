const normalize = (text) =>
  String(text ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

function uniqueMatch(items, matches) {
  const results = items.filter(matches);
  return results.length === 1 && results[0].ref ? results[0] : null;
}

export function findSavedCity(cities, text) {
  const name = normalize(text);
  if (!name) return null;
  return uniqueMatch(cities, (city) =>
    [city.description, city.descriptionRu].some((value) => normalize(value) === name),
  );
}

export function branchNumber(text) {
  return normalize(text).match(/^(?:(?:відділення|отделение)\s*)?№?\s*(\d+)$/u)?.[1];
}

export function findSavedBranch(branches, text) {
  const address = normalize(text);
  if (!address) return null;
  const number = branchNumber(text);
  return uniqueMatch(branches, (branch) => {
    if (number) return String(branch.number) === number;
    return [
      branch.description,
      branch.descriptionRu,
      branch.shortAddress,
      branch.shortAddressRu,
    ].some((value) => normalize(value) === address);
  });
}
