import { expect, test as base, type Page } from "@playwright/test";

/** Every request that would leave this site, recorded and answered locally so the run stays hermetic. */
type Trackers = { readonly requests: string[] };

// The fakes set the cookies the real scripts set, so the tests can prove they are cleared.
const FAKE_GA = 'document.cookie = "_ga=GA1.1.1; path=/"; document.cookie = "_ga_E2ETEST=GS1.1; path=/";';
const FAKE_META = 'document.cookie = "_fbp=fb.1.1; path=/";';

const test = base.extend<{ trackers: Trackers }>({
  trackers: [
    async ({ context, baseURL }, use) => {
      const requests: string[] = [];
      const origin = new URL(baseURL!).origin;
      await context.route(
        (url) => url.origin !== origin,
        async (route) => {
          const url = route.request().url();
          requests.push(url);
          if (url.includes("googletagmanager.com")) return route.fulfill({ contentType: "text/javascript", body: FAKE_GA });
          if (url.includes("connect.facebook.net")) return route.fulfill({ contentType: "text/javascript", body: FAKE_META });
          return route.fulfill({ status: 204 });
        },
      );
      await use({ requests });
    },
    { auto: true },
  ],
});

const banner = (page: Page) => page.getByRole("region", { name: "Cookie consent" });

async function choose(page: Page, choice: "Accept" | "Decline") {
  await banner(page).getByRole("button", { name: choice }).click();
  await expect(banner(page)).toBeHidden();
}

async function acceptOnHome(page: Page, trackers: Trackers) {
  await page.goto("/");
  await choose(page, "Accept");
  await expect.poll(() => trackers.requests.length).toBe(2);
  await expect.poll(() => analyticsCookies(page)).toEqual(["_fbp", "_ga", "_ga_E2ETEST"]);
}

async function analyticsCookies(page: Page): Promise<string[]> {
  const cookies = await page.context().cookies();
  return cookies.map((c) => c.name).filter((name) => /^_(ga|gid|gat|fbp|fbc)/.test(name)).sort();
}

const trackersRunning = (page: Page) => page.evaluate(() => "gtag" in window || "fbq" in window);

/** Waits until React has hydrated (the banner or the stored choice has been handled) and the network is quiet. */
async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
}

test.describe("cookie consent (#21)", () => {
  test("nothing from GA or Meta is requested or stored before a choice", async ({ page, trackers }) => {
    await page.goto("/");
    await expect(banner(page)).toBeVisible();
    await page.goto("/faq");
    await expect(banner(page)).toBeVisible();
    await settle(page);

    expect(trackers.requests).toEqual([]);
    expect(await analyticsCookies(page)).toEqual([]);
  });

  test("Decline loads nothing, now or on the next visit", async ({ page, trackers }) => {
    await page.goto("/");
    await choose(page, "Decline");
    await page.reload();
    await settle(page);

    await expect(banner(page)).toBeHidden();
    expect(trackers.requests).toEqual([]);
    expect(await analyticsCookies(page)).toEqual([]);
  });

  test("Accept loads the GA and Meta scripts past the CSP, and is remembered", async ({ page, trackers }) => {
    const cspErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.text().includes("Content Security Policy")) cspErrors.push(msg.text());
    });
    await acceptOnHome(page, trackers);
    expect(trackers.requests.some((url) => url.startsWith("https://www.googletagmanager.com/gtag/js"))).toBe(true);
    expect(trackers.requests.some((url) => url.startsWith("https://connect.facebook.net/"))).toBe(true);

    await page.reload();
    await expect.poll(() => trackers.requests.length).toBe(4);
    await expect(banner(page)).toBeHidden();
    expect(cspErrors).toEqual([]);
  });

  // The fake scripts send nothing, so this sends what the real ones would. It proves the policy allows these origins,
  // not that the list is complete: check that on dev with real IDs.
  test("the CSP allows the documented GA and Meta endpoints, and still blocks others", async ({ page, trackers }) => {
    const connect = [
      "https://www.googletagmanager.com/a",
      "https://www.google-analytics.com/g/collect",
      "https://region1.google-analytics.com/g/collect",
      "https://analytics.google.com/g/collect",
      "https://www.google.com/ccm/collect",
      "https://www.facebook.com/tr/",
    ];
    const image = ["https://www.googletagmanager.com/td", "https://region1.google-analytics.com/g/collect", "https://www.facebook.com/tr/"];
    const denied = "https://tracker.example/collect";
    await page.goto("/");

    const violations = await page.evaluate(
      async ({ connect, image, denied }) => {
        const blocked: string[] = [];
        document.addEventListener("securitypolicyviolation", (e) => blocked.push(`${e.effectiveDirective} ${e.blockedURI}`));
        const load = (src: string) =>
          new Promise<void>((done) => {
            const img = new Image();
            img.onload = img.onerror = () => done();
            img.src = src;
          });
        for (const url of [...connect, denied]) await fetch(url, { method: "POST", mode: "no-cors" }).catch(() => {});
        for (const url of [...image, denied]) await load(url);
        await new Promise((done) => setTimeout(done, 100));
        return blocked;
      },
      { connect, image, denied },
    );

    expect(violations).toEqual([`connect-src ${denied}`, `img-src ${denied}`]);
    for (const url of [...connect, ...image]) expect(trackers.requests).toContain(url);
    expect(trackers.requests).not.toContain(denied);
  });

  test("withdrawing consent clears the cookies and stops loading", async ({ page, trackers }) => {
    await acceptOnHome(page, trackers);
    await page.getByRole("button", { name: "Cookie settings" }).click();
    await choose(page, "Decline");
    expect(await analyticsCookies(page)).toEqual([]);

    trackers.requests.length = 0;
    await page.reload();
    await settle(page);
    expect(trackers.requests).toEqual([]);
    expect(await analyticsCookies(page)).toEqual([]);
  });

  for (const path of ["/claim/confirmed?ref=PAY1", "/claim/start?token=SECRET", "/newsletter-unsubscribe?token=SECRET", "/status", "/portal", "/faq?token=SECRET"]) {
    test(`loads nothing on ${path} even after Accept`, async ({ page, trackers }) => {
      await acceptOnHome(page, trackers);
      trackers.requests.length = 0;
      await page.goto(path);
      await settle(page);
      expect(trackers.requests).toEqual([]);
      expect(await trackersRunning(page)).toBe(false);
    });
  }

  test("the page after a token page never sees the token in its referrer", async ({ page, trackers }) => {
    await acceptOnHome(page, trackers);
    await page.goto("/newsletter-unsubscribe?token=SECRET");
    await Promise.all([page.waitForURL("**/faq"), page.evaluate(() => window.location.assign(new URL("/faq", window.location.href)))]);
    const referrer = await page.evaluate(() => document.referrer);
    expect(referrer).not.toBe("");
    expect(new URL(referrer).pathname + new URL(referrer).search).toBe("/");
  });

  test("a link to a signed-in page is a full load without trackers; other links stay client-side", async ({ page, trackers }) => {
    // Trackers listen to pushState, so the blocked address must never be pushed: the reload fallback would be too late.
    await page.addInitScript(() => {
      const push = history.pushState.bind(history);
      history.pushState = (...args: Parameters<History["pushState"]>) => {
        const seen = JSON.parse(sessionStorage.getItem("pushed") ?? "[]") as string[];
        sessionStorage.setItem("pushed", JSON.stringify([...seen, String(args[2])]));
        push(...args);
      };
    });
    await acceptOnHome(page, trackers);
    await page.evaluate(() => { (window as unknown as { mark?: boolean }).mark = true; });
    const marked = () => page.evaluate(() => (window as unknown as { mark?: boolean }).mark === true);

    await page.locator('footer a[href="/faq"]').click();
    await expect(page).toHaveURL(/\/faq$/);
    expect(await marked()).toBe(true);

    trackers.requests.length = 0;
    await page.locator('a[href="/status"]:visible').first().click();
    await expect(page).toHaveURL(/\/status$/);
    await settle(page);
    expect(await marked()).toBe(false);
    expect(await trackersRunning(page)).toBe(false);
    const pushed = await page.evaluate(() => JSON.parse(sessionStorage.getItem("pushed") ?? "[]") as string[]);
    expect(pushed.some((url) => url.includes("/faq"))).toBe(true);
    expect(pushed.filter((url) => url.includes("/status"))).toEqual([]);
    expect(trackers.requests).toEqual([]);
  });

  test("going back to a signed-in page drops the trackers", async ({ page, trackers }) => {
    await page.goto("/status");
    await settle(page);
    await page.locator('footer a[href="/faq"]').click();
    await expect(page).toHaveURL(/\/faq$/);
    await choose(page, "Accept");
    await expect.poll(() => trackers.requests.length).toBe(2);

    await page.goBack();
    await expect(page).toHaveURL(/\/status$/);
    await expect.poll(() => trackersRunning(page).catch(() => true)).toBe(false);
  });
});
