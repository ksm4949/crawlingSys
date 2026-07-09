const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const baseUrl = "http://localhost:3000";
const outDir = __dirname;

function normalize(text) {
  return (text || "").replace(/\s+/g, " ").trim();
}

function compactNumber(value) {
  return new Intl.NumberFormat("ko-KR").format(value);
}

function pickKeyword(items) {
  for (const word of ["대구", "인공지능", "스마트공장", "제조AI", "R&D"]) {
    const count = items.filter((item) => `${item.title} ${item.organization ?? ""}`.includes(word)).length;
    if (count > 0 && count < items.length) {
      return { word, count };
    }
  }

  const title = items[0]?.title ?? "";
  const word = title.split(/\s+/).find((part) => part.length >= 2) ?? title.slice(0, 2);
  return { word, count: items.filter((item) => `${item.title} ${item.organization ?? ""}`.includes(word)).length };
}

async function apiJson(page, apiPath) {
  return await page.evaluate(async (url) => {
    const response = await fetch(url);
    const json = await response.json();
    return { status: response.status, ok: response.ok, json };
  }, apiPath);
}

async function visibleData(page) {
  return await page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll("tbody tr"));
    const dataRows = rows.filter(
      (row) => !row.textContent.includes("표시할 공고가 없습니다.") && !row.querySelector('[role="progressbar"]')
    );
    const totalMatch = document.body.innerText.match(/사업공고 목록\s*총\s*[0-9,]+건/);
    const pagination = document.querySelector(".MuiTablePagination-displayedRows")?.textContent || "";
    const firstLink = document.querySelector("tbody a");

    return {
      rowCount: dataRows.length,
      statuses: dataRows.map((row) => row.cells[0]?.textContent?.trim() || ""),
      titles: dataRows.map((row) => row.cells[1]?.textContent?.trim() || ""),
      totalText: totalMatch ? totalMatch[0].replace(/\s+/g, " ").trim() : "",
      pagination,
      firstLink: firstLink
        ? {
            text: firstLink.textContent.trim(),
            href: firstLink.href,
            target: firstLink.target,
            rel: firstLink.rel
          }
        : null
    };
  });
}

async function waitLoaded(page) {
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => !document.querySelector('[role="progressbar"]'), { timeout: 15000 });
}

async function run() {
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const consoleMessages = [];
  const pageErrors = [];
  const failedRequests = [];
  const badResponses = [];

  page.on("console", (msg) => {
    if (["error", "warning"].includes(msg.type())) {
      consoleMessages.push({ type: msg.type(), text: msg.text() });
    }
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("requestfailed", (request) => failedRequests.push({ url: request.url(), failure: request.failure()?.errorText }));
  page.on("response", (response) => {
    if (!response.ok() && response.url().startsWith(baseUrl)) {
      badResponses.push({ url: response.url(), status: response.status() });
    }
  });

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await waitLoaded(page);
  await page.screenshot({ path: path.join(outDir, "dashboard-1440-initial.png"), fullPage: true });

  const allApi = await apiJson(page, "/api/announcements");
  const summaryApi = await apiJson(page, "/api/dashboard/summary");
  const allItems = allApi.json.items;
  const keyword = pickKeyword(allItems);
  const initial = await visibleData(page);
  const normalizedBody = normalize(await page.locator("body").innerText());

  await page.getByRole("textbox").fill(keyword.word);
  await page.getByRole("button", { name: "검색", exact: true }).click();
  await waitLoaded(page);
  await page.screenshot({ path: path.join(outDir, "dashboard-search-result.png"), fullPage: true });
  const keywordApi = await apiJson(page, `/api/announcements?keyword=${encodeURIComponent(keyword.word)}`);
  const afterSearch = await visibleData(page);

  await page.getByRole("button", { name: "접수중", exact: true }).click();
  await waitLoaded(page);
  await page.screenshot({ path: path.join(outDir, "dashboard-search-open-filter.png"), fullPage: true });
  const keywordOpenApi = await apiJson(page, `/api/announcements?keyword=${encodeURIComponent(keyword.word)}&status=OPEN`);
  const afterOpenFilter = await visibleData(page);

  await page.getByRole("button", { name: "전체", exact: true }).click();
  await waitLoaded(page);
  await page.getByRole("textbox").fill("");
  await page.getByRole("button", { name: "검색", exact: true }).click();
  await waitLoaded(page);
  const reset = await visibleData(page);

  let afterNext = null;
  const nextButton = page.locator('button[aria-label="Go to next page"], button[title="Go to next page"]').last();
  const nextEnabled = await nextButton.isEnabled().catch(() => false);
  if (nextEnabled) {
    await nextButton.click();
    await page.waitForFunction(
      () => document.querySelector(".MuiTablePagination-displayedRows")?.textContent?.startsWith("11-"),
      { timeout: 5000 }
    );
    afterNext = await visibleData(page);
    await page.screenshot({ path: path.join(outDir, "dashboard-pagination-page2.png"), fullPage: true });
  }

  const expectedTotal = compactNumber(allItems.length);
  const expectedKeywordTotal = compactNumber(keywordApi.json.items.length);
  const expectedOpenTotal = compactNumber(keywordOpenApi.json.items.length);
  const evidence = {
    baseUrl,
    capturedAt: new Date().toISOString(),
    api: {
      announcementsStatus: allApi.status,
      summaryStatus: summaryApi.status,
      total: allItems.length,
      statusCounts: allItems.reduce((acc, item) => {
        acc[item.normalized_status] = (acc[item.normalized_status] || 0) + 1;
        return acc;
      }, {}),
      summaryStatusCounts: summaryApi.json.status_summary,
      keyword,
      keywordApiCount: keywordApi.json.items.length,
      keywordOpenApiCount: keywordOpenApi.json.items.length
    },
    screen: { initial, afterSearch, afterOpenFilter, reset, afterNext },
    checks: {
      initialCountMatchesApi: initial.totalText.includes(`총 ${expectedTotal}건`) && initial.pagination.includes(`/ ${allItems.length}`),
      summaryMatchesApi:
        normalizedBody.includes(`접수중 과제 ${summaryApi.json.status_summary.open_count}`) &&
        normalizedBody.includes(`접수예정 과제 ${summaryApi.json.status_summary.upcoming_count}`),
      searchCountMatchesApi:
        afterSearch.totalText.includes(`총 ${expectedKeywordTotal}건`) && afterSearch.pagination.includes(`/ ${keywordApi.json.items.length}`),
      searchRowsMatchApiFirstPage:
        JSON.stringify(afterSearch.titles) ===
        JSON.stringify(keywordApi.json.items.slice(0, afterSearch.titles.length).map((item) => item.title)),
      openFilterCountMatchesApi:
        afterOpenFilter.totalText.includes(`총 ${expectedOpenTotal}건`) &&
        afterOpenFilter.pagination.includes(`/ ${keywordOpenApi.json.items.length}`),
      openFilterRowsAreOpen: afterOpenFilter.statuses.every((status) => status === "접수중"),
      paginationMovesToSecondPage:
        Boolean(afterNext && afterNext.pagination.startsWith("11-")) &&
        JSON.stringify(afterNext?.titles ?? []) === JSON.stringify(allItems.slice(10, 10 + (afterNext?.titles.length ?? 0)).map((item) => item.title)),
      detailLinkValid:
        Boolean(initial.firstLink && /^https:\/\/www\.smart-factory\.kr\//.test(initial.firstLink.href) && initial.firstLink.target === "_blank"),
      noConsoleOrPageErrors: consoleMessages.length === 0 && pageErrors.length === 0,
      noFailedRequests: failedRequests.length === 0 && badResponses.length === 0
    },
    runtime: { consoleMessages, pageErrors, failedRequests, badResponses },
    artifacts: [
      path.join(outDir, "dashboard-1440-initial.png"),
      path.join(outDir, "dashboard-search-result.png"),
      path.join(outDir, "dashboard-search-open-filter.png"),
      path.join(outDir, "dashboard-pagination-page2.png"),
      path.join(outDir, "dashboard-flows-evidence.json")
    ]
  };

  evidence.overallPass = Object.values(evidence.checks).every(Boolean);
  fs.writeFileSync(path.join(outDir, "dashboard-flows-evidence.json"), JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify(evidence, null, 2));
  await browser.close();
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
