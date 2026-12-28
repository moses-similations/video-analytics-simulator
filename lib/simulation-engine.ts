import puppeteer from "puppeteer";

export interface JobRecord {
  id: string;
  name: string;
  target_url: string;
  views_target: number | null;
  subs_target: number | null;
  likes_target: number | null;
  duration_hours: number | null;
  completion_rate: number | null;
  status: string;
  next_scheduled_action: string | null;
}

const UA_POOL: string[] = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/117.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/113.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Safari/605.1.15",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:120.0) Gecko/20100101 Firefox/120.0",
  "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:119.0) Gecko/20100101 Firefox/119.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:119.0) Gecko/20100101 Firefox/119.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Edge/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36 Edg/119.0.0.0",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
  "Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36",
  "Mozilla/5.0 (Linux; Android 13; SM-A525F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Mobile Safari/537.36",
  "Mozilla/5.0 (iPad; CPU OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/107.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/106.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/105.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/103.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/102.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/101.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64; rv:109.0) Gecko/20100101 Firefox/115.0 ESR",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Brave/1.60.0 Chrome/118.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Brave/1.60.0 Chrome/118.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Vivaldi/6.4 Chrome/118.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Vivaldi/6.4 Chrome/118.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Opera/104.0 Chrome/118.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Opera/104.0 Chrome/118.0.0.0 Safari/537.36",
];

function randomFromPool<T>(pool: T[]): T {
  return pool[Math.floor(Math.random() * pool.length)];
}

async function jitteredDelay(minMs: number, maxMs: number): Promise<void> {
  const base = minMs + Math.random() * (maxMs - minMs);
  const jitterFactor = 0.7 + Math.random() * 0.6; // 0.7 to 1.3 = +/-30%
  const finalMs = Math.max(500, base * jitterFactor);
  await new Promise((r) => setTimeout(r, finalMs));
}

async function bezierMouseMove(page: any, selector: string): Promise<void> {
  try {
    const el = await page.$(selector);
    if (!el) return;
    const box = await el.boundingBox();
    if (!box) return;
    const startX = 50 + Math.random() * 100;
    const startY = 50 + Math.random() * 100;
    const endX = box.x + box.width / 2;
    const endY = box.y + box.height / 2;
    const cpX = (startX + endX) / 2 + (Math.random() - 0.5) * 200;
    const cpY = (startY + endY) / 2 + (Math.random() - 0.5) * 200;
    const steps = 8 + Math.floor(Math.random() * 6);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const x = (1 - t) ** 2 * startX + 2 * (1 - t) * t * cpX + t ** 2 * endX;
      const y = (1 - t) ** 2 * startY + 2 * (1 - t) * t * cpY + t ** 2 * endY;
      await page.mouse.move(x, y);
      await new Promise((r) => setTimeout(r, 20 + Math.random() * 40));
    }
  } catch {}
}

export async function executeJob(job: JobRecord): Promise<{ eventsLogged: number }> {
  if (
    job.views_target == null ||
    job.subs_target == null ||
    job.likes_target == null ||
    job.duration_hours == null ||
    job.completion_rate == null
  ) {
    throw new Error("Job parameters incomplete.");
  }

  let eventsLogged = 0;
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    await page.setCookie([]);
    await page.setUserAgent(randomFromPool(UA_POOL));
    await page.setViewport({
      width: 1280 + Math.floor(Math.random() * 200),
      height: 720 + Math.floor(Math.random() * 120),
    });
    await page.goto(job.target_url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await jitteredDelay(3000, 30000);
    eventsLogged++;

    await bezierMouseMove(page, 'button[aria-label="like"]');
    await bezierMouseMove(page, 'button[aria-label="Like"]');

    if (job.likes_target > 0) {
      const likeSelectors = [
        'button[aria-label="like"]',
        'button[aria-label="Like"]',
        'ytd-menu-renderer button',
        'segmented-like-button button',
      ];
      for (const sel of likeSelectors) {
        try {
          const el = await page.$(sel);
          if (el) { await el.click(); eventsLogged++; break; }
        } catch {}
      }
    }

    if (job.subs_target > 0) {
      const subSelectors = [
        'button[aria-label="subscribe"]',
        'button[aria-label="Subscribe"]',
        'ytd-subscribe-button-renderer button',
        '#subscribe-button button',
      ];
      for (const sel of subSelectors) {
        try {
          const el = await page.$(sel);
          if (el) { await el.click(); eventsLogged++; break; }
        } catch {}
      }
    }

    const assumedVideoDurationSec = 480;
    const dwellTimeMs = (job.completion_rate / 100) * assumedVideoDurationSec * 1000;
    await jitteredDelay(dwellTimeMs * 0.7, dwellTimeMs * 1.3);
    eventsLogged++;

    try {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.3));
      await jitteredDelay(1000, 3000);
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.6));
      await jitteredDelay(1000, 3000);
    } catch {}

    try {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await jitteredDelay(5000, 15000);
      eventsLogged++;
    } catch {}

    if (Math.random() < 0.10) {
      await page.goto("about:blank");
      eventsLogged++;
    }

    if (Math.random() < 0.05) {
      await page.reload({ waitUntil: "domcontentloaded" });
      await jitteredDelay(2000, 8000);
      eventsLogged++;
    }

    await context.close();
  } finally {
    await browser.close();
  }

  return { eventsLogged };
}

export function calculateNextAction(durationHours: number): Date {
  const expectedWaves = Math.max(4, Math.floor(durationHours * 2));
  const avgGapMs = (durationHours * 3600 * 1000) / expectedWaves;
  const jitterFactor = 0.7 + Math.random() * 0.6;
  const nextGapMs = avgGapMs * jitterFactor;
  return new Date(Date.now() + nextGapMs);
}
