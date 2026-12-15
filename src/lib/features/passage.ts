const legacyPassageRangePattern =
  /^(#?[a-z]+\d[\d.-]*(?::|%3a)[\d.]+)-(?=[a-z]+\d[\d.-]*(?::|%3a)[\d.]+(?:~|$))/i;

export function normalizePassageRange(fragment: string) {
  return fragment.replace(legacyPassageRangePattern, "$1_");
}
