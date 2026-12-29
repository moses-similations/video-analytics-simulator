import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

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

  for (const job of jobs) {
    console.log(`Processing job ${job.id} (${job.name})`);

    // --- simulation logic goes here (views/subs/likes increments) ---

    // Reschedule: advance next_scheduled_action by a random interval
    // within the duration window, or mark completed when done.
    const nextRun = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const { error: updateError } = await supabase
      .from("simulations")
      .update({ next_scheduled_action: nextRun })
      .eq("id", job.id);

    if (updateError) {
      console.error(`Failed to reschedule ${job.id}:`, updateError.message);
    }

    await supabase.from("event_logs").insert({
      simulation_id: job.id,
      event_type: "cron_run",
      details: { at: new Date().toISOString() },
    });
  }

  console.log(`Processed ${jobs.length} job(s).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
