const FALLBACK = "본문 정보 없음";

export function extractSupportAmountCandidate(text: string): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  const supportPhrasePattern =
    /(?:정부지원금|지원금|최대|한도)[^。.\n]{0,24}?\d+(?:\.\d+)?\s*(?:억원|억|천만원|백만원|만원)(?:까지\s*지원|까지|이내)?/;
  const supportPhraseMatch = normalized.match(supportPhrasePattern);
  if (supportPhraseMatch?.[0]) {
    return supportPhraseMatch[0].replace(/[,.]$/, "").trim();
  }

  const amountPattern = /(?:최대|한도|지원금|정부지원금|사업비)[^。.\n]{0,40}?(?:\d+(?:\.\d+)?\s*(?:억원|억|천만원|백만원|만원))/;
  const directMatch = normalized.match(amountPattern);
  if (directMatch?.[0]) {
    return directMatch[0].replace(/[,.]$/, "").trim();
  }

  const nearbyPattern = /[^。.\n]{0,30}(?:\d+(?:\.\d+)?\s*(?:억원|억|천만원|백만원|만원))[^。.\n]{0,20}/;
  const nearbyMatch = normalized.match(nearbyPattern);
  return nearbyMatch?.[0]?.trim() ?? FALLBACK;
}
