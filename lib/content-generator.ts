import type {
  ContentItem,
  SimulationParameters,
  SimulationMode,
  PatternType,
} from "./types";

export async function scrapeContentLibrary(url: string): Promise<ContentItem[]> {
  const mockContent = [
    {
      id: "1",
      title: "Sample Video 1",
      duration: 300,
      thumbnail: "https://example.com/thumb1.jpg",
      views: 1000,
    },
    {
      id: "2",
      title: "Sample Video 2",
      duration: 180,
      thumbnail: "https://example.com/thumb2.jpg",
      views: 750,
    },
    {
      id: "3",
      title: "Sample Video 3",
      duration: 450,
      thumbnail: "https://example.com/thumb3.jpg",
      views: 1200,
    },
    {
      id: "4",
      title: "Sample Video 4",
      duration: 600,
      thumbnail: "https://example.com/thumb4.jpg",
      views: 900,
    },
    {
      id: "5",
      title: "Sample Video 5",
      duration: 120,
      thumbnail: "https://example.com/thumb5.jpg",
      views: 500,
    },
  ];

  return mockContent;
}

export function createSimulation(
  libraryId: string,
  name: string,
  mode: string | SimulationMode,
  parameters: SimulationParameters
): any {
  const simulationId = "sim_" + Date.now().toString();

  return {
    id: simulationId,
    libraryId,
    name,
    mode,
    parameters,
    status: "IDLE",
    currentViews: 0,
    currentInteractions: 0,
    currentSubscriptions: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function runSimulation(
  simulationId: string,
  contents: ContentItem[],
  params: SimulationParameters
): any {
  const {
    generateEngagementTimeline,
    generateCompletionDistribution,
  } = require("./simulation-engine");

  const timeline = generateEngagementTimeline(simulationId, contents, params);

  const sampleContent = contents[0];
  const completionDist = generateCompletionDistribution(
    params.completionRateTarget / 100,
    sampleContent.duration
  );

  return {
    simulationId,
    timeline,
    totalEvents: timeline.length,
  };
}
