import { describe, expect, it } from "vitest";
import { extractSupportAmountCandidate } from "./supportAmount";

describe("extractSupportAmountCandidate", () => {
  it("extracts a nearby maximum support amount phrase", () => {
    const text = "지원내용은 총 사업비의 50% 이내이며, 정부지원금은 최대 2억원까지 지원한다.";

    expect(extractSupportAmountCandidate(text)).toBe("정부지원금은 최대 2억원까지 지원");
  });

  it("returns a fallback when no amount is found", () => {
    expect(extractSupportAmountCandidate("신청 자격과 절차를 안내합니다.")).toBe("본문 정보 없음");
  });
});
