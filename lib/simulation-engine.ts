import type {
  ActivityPattern,
  CompletionDistribution,
  ContentItem,
  EventLog,
  PatternType,
  SimulationParameters,
} from "./types";
import puppeteer from "puppeteer";

// ─── User-Agent Pool (50+ real strings) ────────────────────────────────────────
const USER_AGENTS: string[] = [
  // Chrome / Windows
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/117.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/113.0.0.0 Safari/537.36",
  // Chrome / macOS
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36",
  // Firefox / Windows
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:119.0) Gecko/20100101 Firefox/119.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:118.0) Gecko/20100101 Firefox/118.0",
  // Firefox / macOS
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:121.0) Gecko/20100101 Firefox/121.0",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:120.0) Gecko/20100101 Firefox/120.0",
  // Firefox / Linux
  "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:121.0) Gecko/20100101 Firefox/121.0",
  "Mozilla/5.0 (X11; Linux x86_64; rv:120.0) Gecko/20100101 Firefox/120.0",
  // Safari / macOS
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Safari/605.1.15",
  // Edge / Windows
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36 Edg/121.0.0.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36 Edg/119.0.0.0",
  // Brave / Windows & macOS
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36 Braving/1.62",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Braving/1.62",
  // Vivaldi / Windows
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36 Vivaldi/6.5",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Vivaldi/6.4",
  // Opera / Windows
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36 OPR/107.0.0.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 OPR/106.0.0.0",
  // Chrome / Linux
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
  // Chrome / Android
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Mobile Safari/537.36",
  "Mozilla/5.0 (Linux; Android 13; SM-S901B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
  "Mozilla/5.0 (Linux; Android 12; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36",
  // Safari / iOS
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (iPad; CPU OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1",
  // Extra coverage
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/117.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64; rv:119.0) Gecko/20100101 Firefox/119.0",
  "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Mobile Safari/537.36",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1",
];

// ─── Types ─────────────────────────────────────────────────────────────────────
export interface JobRecord {
  id?: string;
  name?: string;
  target_url?: string;
  views_target?: number | null;
  subs_target?: number | null;
  likes_target?: number | null;
  duration_hours?: number | null;
  completion_rate?: number | null;
  status?: string;
  next_scheduled_action?: string;
  created_at?: string;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────
export function jitteredDelay(minMs: number, maxMs: number): number {
  const base = minMs + Math.random() * (maxMs - minMs);
  const variance = 0.7 + Math.random() * 0.6;
  return Math.max(500, Math.round(base * variance));
}

export async function bezierMouseMove(page: any, selector: string): Promise<void> {
  const element = await page.$(selector);
  if (!element) return;

  const box = await element.boundingBox();
  if (!box) return;

  const startX = Math.random() * 100;
  const startY = Math.random() * 100;
  const endX = box.x + box.width / 2;
  const endY = box.y + box.height / 2;

  const controlX = (startX + endX) / 2 + (Math.random() - 0.5) * 200;
  const controlY = (startY + endY) / 2 + (Math.random() - 0.5) * 200;

  const steps = 8 + Math.floor(Math.random() * 6);

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.pow(1 - t, 2) * startX + 2 * (1 - t) * t * controlX + Math.pow(t, 2) * endX;
    const y = Math.pow(1 - t, 2) * startY + 2 * (1 - t) * t * controlY + Math.pow(t, 2) * endY;
    await page.mouse.move(x, y);
    await new Promise((r) => setTimeout(r, 20 + Math.random() * 40));
  }
}

export function calculateNextAction(durationHours: number): Date {
  const wavesPerHour = 2;
  const totalWaves = Math.max(4, durationHours * wavesPerHour);
  const averageGap = (durationHours * 60 * 60 * 1000) / totalWaves;
  const jitter = 0.7 + Math.random() * 0.6;
  const gap = Math.round(averageGap * jitter);
  return new Date(Date.now() + gap);
}

// ─── Main Execution ────────────────────────────────────────────────────────────
export async function executeJob(job: JobRecord): Promise<{ eventsLogged: number }> {
  if (
    job.views_target === null ||
    job.subs_target === null ||
    job.likes_target === null ||
    job.duration_hours === null ||
    job.completion_rate === null
  ) {
    throw new Error("Job parameters incomplete.");
  }

  let eventsLogged = 0;

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    // @ts-ignore
const context = await browser.createBrowserContext();
    const page = await context.newPage();

    await page.setCookie([]);
    eventsLogged++;

    const userAgent = USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
    await page.setUserAgent(userAgent);

    const width = 1280 + Math.floor(Math.random() * 200);
    const height = 720 + Math.floor(Math.random() * 120);
    await page.setViewport({ width, height });

    await page.goto(job.target_url!, { waitUntil: "domcontentloaded", timeout: 60000 });
    eventsLogged++;

    await new Promise((r) => setTimeout(r, jitteredDelay(3000, 30000)));

    await bezierMouseMove(page, 'button[aria-label="like"]');

    if (job.likes_target! > 0) {
      const selectors = [
        'button[aria-label="like"]',
        'button[aria-label="Like"]',
        'ytd-menu-renderer button',
        'segmented-like-button button',
      ];
      for (const sel of selectors) {
        const el = await page.$(sel);
        if (el) { await el.click(); eventsLogged++; break; }
      }
    }

    if (job.subs_target! > 0) {
      const selectors = [
        'button[aria-label="subscribe"]',
        'button[aria-label="Subscribe"]',
        'ytd-subscribe-button-renderer button',
        '#subscribe-button button',
      ];
      for (const sel of selectors) {
        const el = await page.$(sel);
        if (el) { await el.click(); eventsLogged++; break; }
      }
    }

    const baseDwell = (job.completion_rate! / 100) * 480 * 1000;
    const dwellJitter = 0.7 + Math.random() * 0.6;
    await new Promise((r) => setTimeout(r, Math.round(baseDwell * dwellJitter)));
    eventsLogged++;

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.3));
    await new Promise((r) => setTimeout(r, jitteredDelay(1000, 3000)));
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.6));
    await new Promise((r) => setTimeout(r, jitteredDelay(1000, 3000)));
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await new Promise((r) => setTimeout(r, jitteredDelay(5000, 15000)));
    eventsLogged += 3;

    if (Math.random() < 0.10) {
      await page.goto("about:blank");
      eventsLogged++;
    }

    if (Math.random() < 0.05) {
      await page.reload();
      await new Promise((r) => setTimeout(r, jitteredDelay(2000, 8000)));
      eventsLogged++;
    }

    await context.close();
  } finally {
    await browser.close();
  }

  return { eventsLogged };
}

// ─── Existing Exports (preserved) ──────────────────────────────────────────────

export function generateCompletionDistribution(
  targetCompletionRate: number,
  contentDuration: number
): CompletionDistribution {
  const rand = Math.random();
  let completionRate: number;
  if (rand < 0.8) {
    const offset = (Math.random() - 0.5) * 0.3;
    completionRate = Math.max(0.1, Math.min(0.95, targetCompletionRate + offset));
  } else if (rand < 0.95) {
    const partialFactor = 0.3 + Math.random() * 0.2;
    completionRate = Math.max(0.1, Math.min(0.95, targetCompletionRate * partialFactor));
  } else {
    completionRate = Math.min(0.95, targetCompletionRate + 0.1);
  }
  const watchTime = Math.max(30, Math.floor(contentDuration * completionRate));
  const finalWatchTime = Math.max(30, watchTime);
  return { completionRate: Math.round(completionRate * 100) / 100, watchTime: finalWatchTime };
}

export function determineActivityPattern(
  elapsedMinutes: number,
  totalMinutes: number,
  params: SimulationParameters
): PatternType {
  const adoptionFactor = Math.max(0, 1 - elapsedMinutes / (totalMinutes * 0.3));
  const patterns: PatternType[] = ["LOW", "MODERATE", "HIGH", "PAUSE", "SPIKE"];
  const weights: number[] = [0.4, 0.25, 0.2, 0.1, 0.05];
  const adjustedWeights = weights.map((w) => w * (1 - adoptionFactor * 0.5));
  const totalWeight = adjustedWeights.reduce((a, b) => a + b, 0);
  const normalizedWeights = adjustedWeights.map((w) => w / totalWeight);
  const rand = Math.random();
  let cumulative = 0;
  for (let i = 0; i < patterns.length; i++) {
    cumulative += normalizedWeights[i];
    if (rand <= cumulative) return patterns[i];
  }
  return "LOW";
}

export function generateActivityPattern(totalMinutes: number, params: SimulationParameters): ActivityPattern {
  const elapsedMinutes = Math.floor(Math.random() * totalMinutes);
  const patternType = determineActivityPattern(elapsedMinutes, totalMinutes, params);
  let eventCount: number, durationMinutes: number, skipProbability: number;
  switch (patternType) {
    case "LOW":    eventCount = 1 + Math.floor(Math.random() * 3);   durationMinutes = 15 + Math.random() * 30; skipProbability = 0.3; break;
    case "MODERATE": eventCount = 5 + Math.floor(Math.random() * 11); durationMinutes = 30 + Math.random() * 45; skipProbability = 0.2; break;
    case "HIGH":   eventCount = 20 + Math.floor(Math.random() * 31); durationMinutes = 60 + Math.random() * 60; skipProbability = 0.1; break;
    case "PAUSE":  eventCount = 0; durationMinutes = 15 + Math.random() * 45; skipProbability = 0.5; break;
    case "SPIKE":  eventCount = 50 + Math.floor(Math.random() * 21); durationMinutes = 5 + Math.random() * 10;  skipProbability = 0.1; break;
    default:       eventCount = 1; durationMinutes = 15; skipProbability = 0.3;
  }
  return { type: patternType, eventCount, durationMinutes, skipProbability };
}

export function generateInteractionTiming(sessionDuration: number, numInteractions: number): number[] {
  if (numInteractions <= 0) return [];
  const intervals: number[] = [];
  const remainingTime = sessionDuration;
  const intervalStep = remainingTime / (numInteractions + 1);
  for (let i = 0; i < numInteractions; i++) {
    const randomOffset = Math.random() * intervalStep * 0.5;
    intervals.push(Math.max(1, intervalStep + randomOffset));
  }
  const currentSum = intervals.reduce((a, b) => a + b, 0);
  const adjustment = remainingTime / currentSum;
  return intervals.map((interval) => Math.round(interval * adjustment));
}

export function simulateViewerSession(content: ContentItem, params: SimulationParameters) {
  const completion = generateCompletionDistribution(params.completionRateTarget / 100, content.duration);
  const randComplete = Math.random();
  const completed = randComplete < completion.completionRate / 100;
  const interactions = Math.floor(Math.random() * 10);
  const timestamps = generateInteractionTiming(completion.watchTime, interactions);
  const events: Array<{ type: string; timestamp: string; details?: unknown }> = [];
  events.push({ type: "VIEW", timestamp: new Date().toISOString(), details: { contentId: content.id, contentTitle: content.title, watchTime: completion.watchTime } });
  for (let i = 0; i < interactions; i++) {
    const interactionType = Math.random() < 0.7 ? "LIKE" : Math.random() < 0.5 ? "COMMENT" : "SHARE";
    events.push({ type: interactionType, timestamp: new Date(Date.now() - completion.watchTime + i * 60000).toISOString(), details: { contentId: content.id, interactionType, watchTimeAtInteraction: Math.round((i / interactions) * completion.watchTime) } });
  }
  if (Math.random() < 0.3) {
    events.push({ type: "SUBSCRIPTION", timestamp: new Date(Date.now() - completion.watchTime + 30000).toISOString(), details: { contentId: content.id, subscription: true } });
  }
  return { watchTime: completion.watchTime, events, completed };
}

export function generateEngagementTimeline(simulationId: string, contents: ContentItem[], params: SimulationParameters) {
  const timeline: Array<{ timestamp: string; eventType: string; contentId?: string; details?: unknown; simulationId: string }> = [];
  const timeWindowMs = params.timeWindowHours * 60 * 60 * 1000;
  const now = Date.now();
  const sortedContents = [...contents].sort(() => Math.random() - 0.5);
  let remainingTime = timeWindowMs;
  let eventIndex = 0;
  while (remainingTime > 0 && eventIndex < 500) {
    const content = sortedContents[eventIndex % sortedContents.length];
    const session = simulateViewerSession(content, params);
    const sessionStart = now + Math.random() * remainingTime;
    const sessionEnd = sessionStart + session.watchTime * 1000;
    if (sessionEnd > now + timeWindowMs) break;
    timeline.push({ timestamp: new Date(sessionStart).toISOString(), eventType: "VIEW", contentId: content.id, simulationId, details: { contentTitle: content.title, watchTime: session.watchTime, completed: session.completed } });
    session.events.forEach((event) => {
      timeline.push({ timestamp: new Date(sessionStart + Math.random() * 10000).toISOString(), eventType: event.type, contentId: content.id, simulationId, details: event.details });
    });
    remainingTime -= session.watchTime * 1000 + Math.random() * 60000;
    eventIndex++;
  }
  timeline.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  return timeline;
}
