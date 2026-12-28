import type { Metadata } from "next";

const metadata: Metadata = {
  title: "Video Analytics Simulation Platform",
  description: "A sandbox for testing video platform engagement metrics",
};

export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold text-center mb-8">
        Video Analytics Simulation Platform
      </h1>
      <p className="text-lg text-gray-400 max-w-md text-center">
        A sandbox for testing video platform engagement metrics and recommendation algorithm behavior
      </p>
      <p className="text-gray-400 mt-8">Built with Next.js 14 + Supabase</p>
    </main>
  );
}