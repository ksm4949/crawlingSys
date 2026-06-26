const REGIONS = [
  "서울",
  "부산",
  "대구",
  "인천",
  "광주",
  "대전",
  "울산",
  "세종",
  "경기",
  "강원",
  "충북",
  "충남",
  "전북",
  "전남",
  "경북",
  "경남",
  "제주"
];

const KEYWORD_RULES = [
  "AI",
  "AX",
  "솔루션",
  "실증",
  "스마트공장",
  "고도화",
  "기초",
  "동일수준",
  "상생형",
  "지역특화",
  "제조데이터",
  "제조DX",
  "푸드테크",
  "컨설팅"
];

export function extractRegion(title: string, category: string | null): string {
  const bracketMatch = title.match(/^[[(（(]([^)\]）]+)[)\]）]/);
  if (bracketMatch?.[1] && REGIONS.includes(bracketMatch[1])) {
    return bracketMatch[1];
  }

  const haystack = `${title} ${category ?? ""}`;
  return REGIONS.find((region) => haystack.includes(region)) ?? "전국";
}

export function extractKeywords(title: string, category: string | null): string[] {
  const haystack = `${title} ${category ?? ""}`.toUpperCase();
  return KEYWORD_RULES.filter((keyword) => haystack.includes(keyword.toUpperCase())).slice(0, 5);
}
