"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

export default function Dashboard() {
  const [targetUrl, setTargetUrl] = useState("");
  const [jobName, setJobName] = useState("");
  const [countA, setCountA] = useState("");
  const [countB, setCountB] = useState("");
  const [countC, setCountC] = useState("");
  const [durationWindow, setDurationWindow] = useState("");
  const [dwellPercent, setDwellPercent] = useState("60");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!targetUrl || !jobName || !countA || !countB || !countC || !durationWindow || !dwellPercent) {
      setMessage("Please fill in all fields.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );

      const { error } = await supabase.from("simulations").insert([
        {
          name: jobName,
          target_url: targetUrl,
          views_target: parseInt(countA),
          subs_target: parseInt(countB),
          likes_target: parseInt(countC),
          duration_hours: parseInt(durationWindow),
          completion_rate: parseInt(dwellPercent),
          status: "active",
          next_scheduled_action: new Date().toISOString(),
        },
      ]);

      if (error) throw error;

      setMessage("Job created successfully!");

      setTargetUrl("");
      setJobName("");
      setCountA("");
      setCountB("");
      setCountC("");
      setDurationWindow("");
      setDwellPercent("60");
    } catch (err) {
      setMessage(`Error: ${(err as Error).message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold text-center mb-8">
        Video Analytics Simulation Platform
      </h1>

      <div className="mt-8 p-6 bg-gray-800 rounded-lg shadow-md w-full max-w-2xl">
        <h2 className="text-xl font-semibold mb-4">Create New Job</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Target URL *
            </label>
            <input
              type="text"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              required
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Job Name *
            </label>
            <input
              type="text"
              value={jobName}
              onChange={(e) => setJobName(e.target.value)}
              required
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Count A (Views) *
            </label>
            <input
              type="number"
              value={countA}
              onChange={(e) => setCountA(e.target.value)}
              min="1"
              placeholder="e.g. 5000"
              required
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Count B (Subscribers) *
            </label>
            <input
              type="number"
              value={countB}
              onChange={(e) => setCountB(e.target.value)}
              min="0"
              placeholder="e.g. 200"
              required
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Count C (Likes) *
            </label>
            <input
              type="number"
              value={countC}
              onChange={(e) => setCountC(e.target.value)}
              min="0"
              placeholder="e.g. 1000"
              required
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Duration Window (hours) *
            </label>
            <input
              type="number"
              value={durationWindow}
              onChange={(e) => setDurationWindow(e.target.value)}
              min="1"
              placeholder="e.g. 48"
              required
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Dwell Percent (%) *
            </label>
            <input
              type="number"
              value={dwellPercent}
              onChange={(e) => setDwellPercent(e.target.value)}
              min="10"
              max="95"
              required
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 px-4 rounded-md transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            {submitting ? "Executing..." : "Execute"}
          </button>
        </form>

        {message && (
          <div className="mt-4 p-3 bg-gray-700 rounded-md text-center">
            {message}
          </div>
        )}
      </div>
    </main>
  );
}
