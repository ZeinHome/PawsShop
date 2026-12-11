const HIDDEN_KEYS = ["brandSlug"];

const HIGHLIGHT_KEYS = [
  "animal",
  "ageCategory",
  "breedSize",
  "feedType",
  "feedClass",
  "mainFlavor",
];

const CHIP_KEYS = ["mainIngredients"];

const DETAIL_KEYS = [
  "composition",
  "vitamins",
  "feedingRecommendations",
];

const LONG_TEXT_LIMIT = 100;
const MAX_PAIR_LENGTH = 60;
const PAIR_RE = /^(.+?)\s+[—–-]\s+(.+)$/;
const PERCENT_RE = /(\(\d+(?:[.,]\d+)?\s*%\))/;

const formatValue = (value) => {
  if (Array.isArray(value)) {
    return value.filter(Boolean).join(", ");
  }

  if (value && typeof value === "object") {
    return "";
  }

  return value === null || value === undefined
    ? ""
    : String(value).trim();
};

const splitLines = (value) =>
  value
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

const isPair = (line) =>
  line.length <= MAX_PAIR_LENGTH &&
  PAIR_RE.test(line);

const toPair = (line) => {
  const match = isPair(line)
    ? line.match(PAIR_RE)
    : null;

  return match
    ? { name: match[1], amount: match[2] }
    : { name: line, amount: "" };
};

const capitalize = (text) =>
  text.charAt(0).toUpperCase() + text.slice(1);

const getOrder = (keys, key) => {
  const index = keys.indexOf(key);

  return index === -1 ? keys.length : index;
};

const parseFeeding = (value) => {
  const lines = splitLines(value);
  const pairIndexes = lines
    .map((line, index) =>
      isPair(line) ? index : -1,
    )
    .filter((index) => index !== -1);

  if (pairIndexes.length === 0) {
    return { intro: lines, rows: [], notes: [] };
  }

  const first = pairIndexes[0];
  const last =
    pairIndexes[pairIndexes.length - 1];

  return {
    intro: lines.slice(0, first),
    rows: pairIndexes.map((index) =>
      toPair(lines[index]),
    ),
    notes: lines.slice(last + 1),
  };
};

const parseDetail = (key, value) => {
  if (key === "vitamins") {
    return {
      kind: "pairs",
      pairs: splitLines(value).map(toPair),
    };
  }

  if (key === "feedingRecommendations") {
    return {
      kind: "feeding",
      ...parseFeeding(value),
    };
  }

  return { kind: "text", text: value };
};

const formatSpecValue = (key, value, t) =>
  key === "shelfLife" && /^\d+$/.test(value)
    ? `${value} ${t.monthsShort}`
    : value;

export const splitPercents = (text) =>
  text
    .split(PERCENT_RE)
    .filter(Boolean)
    .map((part) => ({
      text: part,
      isPercent: PERCENT_RE.test(part),
    }));

export const groupCharacteristics = (
  characteristics,
  t,
) => {
  const groups = {
    highlights: [],
    chips: [],
    specs: [],
    details: [],
  };

  Object.entries(characteristics || {}).forEach(
    ([key, rawValue]) => {
      const value = formatValue(rawValue);

      if (HIDDEN_KEYS.includes(key) || !value) {
        return;
      }

      const label =
        t.characteristicLabels[key] || key;

      if (HIGHLIGHT_KEYS.includes(key)) {
        groups.highlights.push({
          key,
          label,
          value,
        });
      } else if (CHIP_KEYS.includes(key)) {
        groups.chips.push({
          key,
          label,
          items: value
            .split(/\s*,\s*/)
            .filter(Boolean)
            .map(capitalize),
        });
      } else if (DETAIL_KEYS.includes(key)) {
        groups.details.push({
          key,
          label,
          ...parseDetail(key, value),
        });
      } else if (value.length > LONG_TEXT_LIMIT) {
        groups.details.push({
          key,
          label,
          kind: "text",
          text: value,
        });
      } else {
        groups.specs.push({
          key,
          label,
          value: formatSpecValue(key, value, t),
        });
      }
    },
  );

  groups.highlights.sort(
    (a, b) =>
      getOrder(HIGHLIGHT_KEYS, a.key) -
      getOrder(HIGHLIGHT_KEYS, b.key),
  );

  groups.details.sort(
    (a, b) =>
      getOrder(DETAIL_KEYS, a.key) -
      getOrder(DETAIL_KEYS, b.key),
  );

  return groups;
};
