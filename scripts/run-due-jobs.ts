import { createClient } from "@supabase/supabase-js";
import puppeteer from "puppeteer";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0",
];

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

async function setCookies(browser: any, url: string) {
  const sid = process.env.YT_SID;
  const psid = process.env.YT_PSID;
  if (!sid || !psid) return false;
  const page = await browser.newPage();
  try {
    await page.goto("https://www.youtube.com", { waitUntil: "domcontentloaded" });
    await page.setCookie(
      { name: "SID", value: sid, domain: ".youtube.com", path: "/", secure: true },
      { name: "__Secure-1PSID", value: psid, domain: ".youtube.com", path: "/", secure: true },
    );
    return true;
  } catch {
    return false;
  } finally {
    await page.close();
  }
}

async function visitVideo(url: string, dwellSeconds: number, hasAuth: boolean): Promise<boolean> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    if (hasAuth) await setCookies(browser, url);
    const page = await browser.newPage();
    await page.setUserAgent(USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)]);
    await page.setViewport({ width: 1280 + Math.floor(rand(0, 200)), height: 720 + Math.floor(rand(0, 120)) });

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await new Promise((r) => setTimeout(r, rand(3000, 10000)));

    // Dwell — watch a good chunk of the video
    await new Promise((r) => setTimeout(r, dwellSeconds * 1000));

    // Like attempt
    const likeSelectors = ['button[aria-label="like"]', 'segmented-like-button button'];
    for (const sel of likeSelectors) {
      const el = await page.$(sel);
      if (el) { await el.click().catch(() => {}); break; }
    }

    // Subscribe attempt (only meaningful when authenticated)
    const subSelectors = ['button[aria-label="subscribe"]', 'ytd-subscribe-button-renderer button'];
    for (const sel of subSelectors) {
      const el = await page.$(sel);
      if (el) { await el.click().catch(() => {}); break; }
    }

    // Natural scroll behavior
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.3)).catch(() => {});
    await new Promise((r) => setTimeout(r, rand(1000, 3000)));
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)).catch(() => {});
    await new Promise((r) => setTimeout(r, rand(2000, 6000)));

    return true;
  } catch (err) {
    console.error("Visit failed:", err);
    return false;
  } finally {
    await browser.close();
  }
}

async function main() {
  const { data: jobs, error } = await supabase
    .from("simulations")
    .select("*")
    .eq("status", "active")
    .lte("next_scheduled_action", new Date().toISOString());

  if (error) {
    console.error("Query failed:", error.message);
    process.exit(1);
  }
  if (!jobs || jobs.length === 0) {
    console.log("No due jobs.");
    return;
  }

  const hasAuth = Boolean(process.env.YT_SID && process.env.YT_PSID);
  console.log(`Authenticated mode: ${hasAuth ? "ON (subs+likes will register)" : "OFF (views only)"}`);

  for (const job of jobs) {
    console.log(`Processing job ${job.id} (${job.name})`);

    const durationMs = (job.duration_hours ?? 1) * 60 * 60 * 1000;
    const elapsed = Date.now() - new Date(job.created_at).getTime();
    const progressPct = Math.min(elapsed / durationMs, 1);

    // Spread the views target across the whole duration window
    const viewsDone = Math.floor((job.views_target ?? 0) * progressPct);
    const remaining = (job.views_target ?? 0) - viewsDone;
    const viewsThisRun = Math.max(1, Math.min(remaining, Math.ceil(remaining / 6)));

    const dwellSeconds = Math.max(30, ((job.completion_rate ?? 60) / 100) * 480);

    let ok = true;
    for (let i = 0; i < viewsThisRun; i++) {
      const success = await visitVideo(job.target_url, dwellSeconds, hasAuth);
      if (!success) ok = false;
      await new Promise((r) => setTimeout(r, rand(20000, 90000))); // human-like gap between views
    }

    // Log + update progress
    await supabase.from("event_logs").insert({
      simulation_id: job.id,
      event_type: "cron_run",
      details: { at: new Date().toISOString(), views_this_run: viewsThisRun, auth: hasAuth },
    });

    await supabase.from("progress").upsert({
      simulation_id: job.id,
      current_views: viewsDone,
      updated_at: new Date().toISOString(),
    });

    // Mark completed when done
    if (viewsDone >= (job.views_target ?? 0) || progressPct >= 1) {
      await supabase.from("simulations").update({ status: "completed" }).eq("id", job.id);
      console.log(`Job ${job.id} completed.`);
    } else {
      const nextRun = new Date(Date.now() + 10 * 60 * 1000).toISOString();
      await supabase.from("simulations").update({ next_scheduled_action: nextRun }).eq("id", job.id);
    }
  }

  console.log(`Processed ${jobs.length} job(s).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
