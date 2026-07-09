import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DashboardFilterPanel } from "./DashboardFilterPanel";

describe("DashboardFilterPanel", () => {
  it("renders collection target names as source filter options", () => {
    const html = renderToStaticMarkup(
      createElement(DashboardFilterPanel, {
        source: null,
        sourceOptions: ["스마트공장", "NIPA 공고"],
        status: "ALL",
        summary: null,
        onSourceChange: vi.fn(),
        onStatusChange: vi.fn()
      })
    );

    expect(html).toContain("수집처");
    expect(html).toContain("스마트공장");
    expect(html).toContain("NIPA 공고");
  });
});
