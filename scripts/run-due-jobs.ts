import { createClient } from "@supabase/supabase-js";
import { executeJob, calculateNextAction } from "../lib/simulation-engine";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function runDueJobs() {
  console.log("Starting job execution...");

  try {
    const { data: jobs, error } = await supabase
      .from("simulations")
      .select("*")
      .eq("status", "active")
      .lte("next_scheduled_action", new Date().toISOString());

    if (error) throw error;

    if (!jobs || jobs.length === 0) {
      console.log("No jobs due for execution.");
      return;
    }

    console.log(`Found ${jobs.length} job(s) to execute.`);

    for (const job of jobs) {
      try {
        console.log(`Executing job: ${job.name} (${job.id})`);

        const result = await executeJob(job);

        await supabase
          .from("progress")
          .upsert({
            simulation_id: job.id,
            current_views: (job.views_target || 0),
            current_subs: (job.subs_target || 0),
            current_likes: (job.likes_target || 0),
            updated_at: new Date().toISOString(),
          });

        const nextAction = calculateNextAction(job.duration_hours);
        await supabase
          .from("simulations")
          .update({ next_scheduled_action: nextAction.toISOString() })
          .eq("id", job.id);

        await supabase.from("event_logs").insert({
          simulation_id: job.id,
          event_type: "session_executed",
          timestamp: new Date().toISOString(),
          details: {
            eventsLogged: result.eventsLogged,
            executed_at: new Date().toISOString(),
          },
        });

        console.log(`✓ Job ${job.id} completed. Events logged: ${result.eventsLogged}`);
      } catch (err) {
        console.error(`✗ Job ${job.id} failed: ${(err as Error).message}`);
      }
    }

    console.log("Job execution complete.");
  } catch (err) {
    console.error("Error in runDueJobs:", err);
    process.exit(1);
  }
}

runDueJobs();
