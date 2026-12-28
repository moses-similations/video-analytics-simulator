import type {
  ActivityPattern,
  CompletionDistribution,
  ContentItem,
  EventLog,
  PatternType,
  SimulationParameters,
} from "./types";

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

  return {
    completionRate: Math.round(completionRate * 100) / 100,
    watchTime: finalWatchTime,
  };
}

export function determineActivityPattern(
  elapsedMinutes: number,
  totalMinutes: number,
  params: SimulationParameters
): PatternType {
  const adoptionFactor = Math.max(0, 1 - elapsedMinutes / (totalMinutes * 0.3));

  const patterns: PatternType[] = ["LOW", "MODERATE", "HIGH", "PAUSE", "SPIKE"];
  const weights: number[] = [0.4, 0.25, 0.2, 0.1, 0.05];

  const adjustedWeights = weights.map(
    (w) => w * (1 - adoptionFactor * 0.5)
  );

  const totalWeight = adjustedWeights.reduce((a, b) => a + b, 0);
  const normalizedWeights = adjustedWeights.map((w) => w / totalWeight);

  const rand = Math.random();
  let cumulative = 0;
  for (let i = 0; i < patterns.length; i++) {
    cumulative += normalizedWeights[i];
    if (rand <= cumulative) {
      return patterns[i];
    }
  }
  return "LOW";
}

export function generateActivityPattern(
  totalMinutes: number,
  params: SimulationParameters
): ActivityPattern {
  const elapsedMinutes = Math.floor(Math.random() * totalMinutes);
  const patternType = determineActivityPattern(
    elapsedMinutes,
    totalMinutes,
    params
  );

  let eventCount: number;
  let durationMinutes: number;
  let skipProbability: number;

  switch (patternType) {
    case "LOW":
      eventCount = 1 + Math.floor(Math.random() * 3);
      durationMinutes = 15 + Math.random() * 30;
      skipProbability = 0.3;
      break;
    case "MODERATE":
      eventCount = 5 + Math.floor(Math.random() * 11);
      durationMinutes = 30 + Math.random() * 45;
      skipProbability = 0.2;
      break;
    case "HIGH":
      eventCount = 20 + Math.floor(Math.random() * 31);
      durationMinutes = 60 + Math.random() * 60;
      skipProbability = 0.1;
      break;
    case "PAUSE":
      eventCount = 0;
      durationMinutes = 15 + Math.random() * 45;
      skipProbability = 0.5;
      break;
    case "SPIKE":
      eventCount = 50 + Math.floor(Math.random() * 21);
      durationMinutes = 5 + Math.random() * 10;
      skipProbability = 0.1;
      break;
    default:
      eventCount = 1;
      durationMinutes = 15;
      skipProbability = 0.3;
  }

  return {
    type: patternType,
    eventCount,
    durationMinutes,
    skipProbability,
  };
}

export function generateInteractionTiming(
  sessionDuration: number,
  numInteractions: number
): number[] {
  if (numInteractions <= 0) return [];

  const intervals: number[] = [];
  const remainingTime = sessionDuration;
  const intervalStep = remainingTime / (numInteractions + 1);

  for (let i = 0; i < numInteractions; i++) {
    const randomOffset = Math.random() * intervalStep * 0.5;
    const interval = Math.max(1, intervalStep + randomOffset);
    intervals.push(interval);
  }

  const currentSum = intervals.reduce((a, b) => a + b, 0);
  const adjustment = remainingTime / currentSum;

  return intervals.map((interval) => Math.round(interval * adjustment));
}

export function simulateViewerSession(
  content: ContentItem,
  params: SimulationParameters
): {
  watchTime: number;
  events: Array<{ type: string; timestamp: string; details?: unknown }>;
  completed: boolean;
} {
  const completion = generateCompletionDistribution(
    params.completionRateTarget / 100,
    content.duration
  );

  const randComplete = Math.random();
  const completed = randComplete < completion.completionRate / 100;

  const interactions = Math.floor(Math.random() * 10);
  const timestamps = generateInteractionTiming(
    completion.watchTime,
    interactions
  );

  const events: Array<{ type: string; timestamp: string; details?: unknown }> = [];

  events.push({
    type: "VIEW",
    timestamp: new Date().toISOString(),
    details: {
      contentId: content.id,
      contentTitle: content.title,
      watchTime: completion.watchTime,
    },
  });

  for (let i = 0; i < interactions; i++) {
    const interactionType =
      Math.random() < 0.7 ? "LIKE" : Math.random() < 0.5 ? "COMMENT" : "SHARE";

    events.push({
      type: interactionType,
      timestamp: new Date(Date.now() - completion.watchTime + i * 60000)
        .toISOString(),
      details: {
        contentId: content.id,
        interactionType,
        watchTimeAtInteraction: Math.round(
          (i / interactions) * completion.watchTime
        ),
      },
    });
  }

  if (Math.random() < 0.3) {
    events.push({
      type: "SUBSCRIPTION",
      timestamp: new Date(Date.now() - completion.watchTime + 30000)
        .toISOString(),
      details: {
        contentId: content.id,
        subscription: true,
      },
    });
  }

  return {
    watchTime: completion.watchTime,
    events,
    completed,
  };
}

export function generateEngagementTimeline(
  simulationId: string,
  contents: ContentItem[],
  params: SimulationParameters
): Array<{
  timestamp: string;
  eventType: string;
  contentId?: string;
  details?: unknown;
  simulationId: string;
}> {
  const timeline: Array<{
    timestamp: string;
    eventType: string;
    contentId?: string;
    details?: unknown;
    simulationId: string;
  }> = [];

  const timeWindowMs = params.timeWindowHours * 60 * 60 * 1000;
  const now = Date.now();

  const sortedContents = [...contents].sort(() => Math.random() - 0.5);

  let remainingTime = timeWindowMs;
  let eventIndex = 0;

  while (remainingTime > 0 && eventIndex < 500) {
    const content =
      sortedContents[eventIndex % sortedContents.length];
    const contentDuration = content.duration * 1000;

    const session = simulateViewerSession(content, params);

    const sessionStart = now + Math.random() * remainingTime;
    const sessionEnd = sessionStart + session.watchTime * 1000;

    if (sessionEnd > now + timeWindowMs) {
      break;
    }

    timeline.push({
      timestamp: new Date(sessionStart).toISOString(),
      eventType: "VIEW",
      contentId: content.id,
      simulationId,
      details: {
        contentTitle: content.title,
        watchTime: session.watchTime,
        completed: session.completed,
      },
    });

    session.events.forEach((event) => {
      const adjustedTimestamp = sessionStart + Math.random() * 10000;

      timeline.push({
        timestamp: new Date(adjustedTimestamp).toISOString(),
        eventType: event.type,
        contentId: content.id,
        simulationId,
        details: event.details,
      });
    });

    remainingTime -= session.watchTime * 1000 + Math.random() * 60000;
    eventIndex++;
  }

  timeline.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  return timeline;
}
