"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Dashboard() {
  const [targetUrl, setTargetUrl] = useState("");
  const [jobName, setJobName] = useState("");
  const [countA, setCountA] = useState("");
  const [countB, setCountB] = useState("");
  const [countC, setCountC] = useState("");
  const [durationHours, setDurationHours] = useState("");
  const [dwellPercent, setDwellPercent] = useState("60");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!targetUrl || !jobName || !countA || !countB || !countC || !durationHours || !dwellPercent) {
      setStatus("All fields are required.");
      return;
    }

    const dp = Number(dwellPercent);
    if (dp < 10 || dp > 95) {
      setStatus("Dwell Percent must be between 10 and 95.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from("simulations").insert({
        name: jobName,
        target_url: targetUrl,
        views_target: Number(countA),
        subs_target: Number(countB),
        likes_target: Number(countC),
        duration_hours: Number(durationHours),
        completion_rate: dp,
        status: "active",
        next_scheduled_action: new Date().toISOString(),
      });

      if (error) throw error;

      setStatus("Job launched. It will begin executing shortly.");
      setTargetUrl(""); setJobName(""); setCountA(""); setCountB("");
      setCountC(""); setDurationHours(""); setDwellPercent("60");
    } catch (err: any) {
      setStatus("Error: " + (err.message || "Unknown error"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main style={{ maxWidth: 520, margin: "40px auto", padding: 24, background: "#111", borderRadius: 12, color: "#eee" }}>
      <h1 style={{ fontSize: 22, marginBottom: 16 }}>Execute Job</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <label>
          Target URL
          <input type="text" required value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            style={inputStyle} />
        </label>
        <label>
          Job Name
          <input type="text" required value={jobName} onChange={(e) => setJobName(e.target.value)}
            placeholder="e.g. my-campaign-1"
            style={inputStyle} />
        </label>
        <label>
          Count A
          <input type="number" required min={1} value={countA} onChange={(e) => setCountA(e.target.value)}
            placeholder="e.g. 5000" style={inputStyle} />
        </label>
        <label>
          Count B
          <input type="number" required min={0} value={countB} onChange={(e) => setCountB(e.target.value)}
            placeholder="e.g. 200" style={inputStyle} />
        </label>
        <label>
          Count C
          <input type="number" required min={0} value={countC} onChange={(e) => setCountC(e.target.value)}
            placeholder="e.g. 1000" style={inputStyle} />
        </label>
        <label>
          Duration Window (hours)
          <input type="number" required min={1} value={durationHours} onChange={(e) => setDurationHours(e.target.value)}
            placeholder="e.g. 48" style={inputStyle} />
        </label>
        <label>
          Dwell Percent (10-95)
          <input type="number" required min={10} max={95} value={dwellPercent} onChange={(e) => setDwellPercent(e.target.value)}
            style={inputStyle} />
        </label>
        <button type="submit" disabled={submitting}
          style={{ padding: "10px 16px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}>
          {submitting ? "Launching..." : "Execute"}
        </button>
      </form>
      {status && <p style={{ marginTop: 16, color: status.startsWith("Error") ? "#f87171" : "#4ade80" }}>{status}</p>}
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  display: "block", width: "100%", marginTop: 4, padding: 8,
  background: "#1e1e1e", border: "1px solid #333", borderRadius: 6, color: "#eee",
};
