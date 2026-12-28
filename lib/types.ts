export type PatternType = "LOW" | "MODERATE" | "HIGH" | "PAUSE" | "SPIKE";

export interface ContentItem {
  id: string;
  title: string;
  duration: number;
  thumbnail?: string;
  views: number;
}

export interface SimulationParameters {
  targetViewCount: number;
  targetInteractionCount: number;
  targetSubscriptionCount: number;
  timeWindowHours: number;
  completionRateTarget: number;
}

export interface SimulationMode {
  type: "TARGETED" | "BROAD";
  selectedContentIds?: string[];
}

export interface Simulation {
  id: string;
  userId: string;
  libraryId: string;
  name: string;
  mode: SimulationMode;
  parameters: SimulationParameters;
  status: "IDLE" | "RUNNING" | "PAUSED" | "STOPPED" | "COMPLETED";
  currentViews: number;
  currentInteractions: number;
  currentSubscriptions: number;
  createdAt: string;
  updatedAt: string;
}

export interface EventLog {
  id: string;
  simulationId: string;
  eventType:
    | "VIEW"
    | "INTERACTION"
    | "SUBSCRIPTION"
    | "PAUSE"
    | "RESUME"
    | "STOP";
  timestamp: string;
  details?: Record<string, unknown>;
}

export interface ActivityPattern {
  type: PatternType;
  eventCount: number;
  durationMinutes: number;
  skipProbability: number;
}

export interface CompletionDistribution {
  completionRate: number;
  watchTime: number;
}
