"use client";

import { useState, useEffect } from "react";
import { scrapeContentLibrary, createSimulation, runSimulation } from "../../lib/content-generator";
import type { ContentItem } from "../../lib/types";

export default function Dashboard() {
  const [libraryUrl, setLibraryUrl] = useState("");
  const [simulationName, setSimulationName] = useState("");
  const [simulationMode, setSimulationMode] = useState<"TARGETED" | "BROAD">("BROAD");
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [simulation, setSimulation] = useState<any>(null);
  const [simulationStatus, setSimulationStatus] = useState<string>("");

  useEffect(() => {
    if (libraryUrl) {
      const load = async () => {
        try {
          const content = await scrapeContentLibrary(libraryUrl);
          setContents(content);
        } catch (e) {
          console.error("Load failed:", e);
        }
      };
      load();
    }
  }, [libraryUrl]);

  const handleStartSimulation = () => {
    if (!simulationName || !contents.length) return;

    try {
      const params = {
        targetViewCount: 1000,
        targetInteractionCount: 500,
        targetSubscriptionCount: 100,
        timeWindowHours: 24,
        completionRateTarget: 50,
      };

      const newSim = createSimulation(
        contents[0] ? "lib-1" : "lib-1",
        simulationName,
        simulationMode,
        params
      );

      const result = runSimulation(newSim.id, contents, params);
      setSimulation(newSim);
      setSimulationStatus(
        "Simulation created and ran: " + result.totalEvents + " events"
      );
    } catch (error) {
      setSimulationStatus("Error: " + (error as Error).message);
    }
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold text-center mb-8">
        Video Analytics Simulation Platform
      </h1>
      <p className="text-lg text-gray-400 max-w-md text-center">
        A sandbox for testing video platform engagement metrics and recommendation algorithm behavior
      </p>

      <div className="mt-8 p-6 bg-gray-800 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">
          Create New Simulation
        </h2>

        <div className="flex flex-col space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300">
              Library URL
            </label>
            <input
              type="text"
              value={libraryUrl}
              onChange={(e) => setLibraryUrl(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-600 bg-gray-900 text-gray-100 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex items-center space-x-4">
            <label className="block text-sm font-medium text-gray-300">
              Simulation Name
            </label>
            <input
              type="text"
              value={simulationName}
              onChange={(e) => setSimulationName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-600 bg-gray-900 text-gray-100 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex items-center space-x-4">
            <label className="block text-sm font-medium text-gray-300">
              Mode
            </label>
            <select
              value={simulationMode}
              onChange={(e) =>
                setSimulationMode(e.target.value as "TARGETED" | "BROAD")
              }
              className="mt-1 block w-full rounded-md border-gray-600 bg-gray-900 text-gray-100 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="TARGETED">Targeted</option>
              <option value="BROAD">Broad</option>
            </select>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={handleStartSimulation}
              className="mt-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md transition-colors"
              disabled={!simulationName || !contents.length}
            >
              Start Simulation
            </button>
          </div>
        </div>

        {simulation && (
          <div className="mt-6 p-4 bg-gray-700 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2">
              Simulation Status
            </h3>
            <p className="text-gray-300">{simulationStatus}</p>
            <div className="mt-4">
              <strong>Status:</strong> {simulationStatus}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}