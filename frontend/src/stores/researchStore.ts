import { create } from 'zustand';
import type { ResearchRequest, Paper, TrendData, StreamEvent } from '../api/types';
import { streamResearch, resumeResearch } from '../api/research';

interface ResearchStore {
  status: "idle" | "running" | "hitl" | "synthesizing" | "done" | "error";
  steps: Array<{message: string; timestamp: Date}>;
  papers: Paper[];
  trendData: TrendData | null;
  report: string;
  threadId: string | null;
  pinnedIds: Set<string>;
  excludedIds: Set<string>;
  error: string | null;

  startResearch: (request: ResearchRequest) => void;
  confirmPaperSelection: () => void;
  togglePin: (id: string) => void;
  toggleExclude: (id: string) => void;
  addStep: (message: string) => void;
  reset: () => void;
  handleEvent: (event: StreamEvent) => void;
}

export const useResearchStore = create<ResearchStore>((set, get) => ({
  status: "idle",
  steps: [],
  papers: [],
  trendData: null,
  report: "",
  threadId: null,
  pinnedIds: new Set(),
  excludedIds: new Set(),
  error: null,

  reset: () => set({
    status: "idle",
    steps: [],
    papers: [],
    trendData: null,
    report: "",
    threadId: null,
    pinnedIds: new Set(),
    excludedIds: new Set(),
    error: null
  }),

  addStep: (message: string) => set((state) => ({
    steps: [...state.steps, { message, timestamp: new Date() }]
  })),

  handleEvent: (event: StreamEvent) => {
    switch (event.type) {
      case "step":
        set((state) => ({
          steps: [...state.steps, { message: event.message, timestamp: new Date() }],
          threadId: event.thread_id || state.threadId
        }));
        break;
      case "hitl":
        set({
          status: "hitl",
          papers: event.papers,
          trendData: event.trend_data,
          threadId: event.thread_id
        });
        break;
      case "report":
        set({
          status: "done",
          report: event.content,
          threadId: event.thread_id
        });
        break;
      case "error":
        set((state) => ({
          status: "error",
          error: (event as any).message || "An unknown error occurred",
          steps: [...state.steps, { message: `ERROR: ${(event as any).message || "Unknown error"}`, timestamp: new Date() }]
        }));
        break;
      case "done":
        // Only set done if we're still running (no report came)
        if (get().status === "running" || get().status === "synthesizing") {
          // If there's a report already, status is already "done"
          if (!get().report) {
            set({ status: "done" });
          }
        }
        break;
    }
  },

  startResearch: (request: ResearchRequest) => {
    get().reset();
    set({ status: "running" });

    streamResearch(
      request,
      (event) => get().handleEvent(event),
      (err) => set({
        status: "error",
        error: err.message,
        steps: [...get().steps, { message: `ERROR: ${err.message}`, timestamp: new Date() }]
      }),
      () => {
        const s = get().status;
        if (s === "running") {
          // Stream ended without hitl or report — might be an error
        }
      }
    );
  },

  confirmPaperSelection: () => {
    const state = get();
    if (!state.threadId) return;

    set({ status: "synthesizing" });
    set((s) => ({
      steps: [...s.steps, { message: "SYNTHESIS: Resuming with human selection...", timestamp: new Date() }]
    }));

    resumeResearch(
      state.threadId,
      Array.from(state.pinnedIds),
      Array.from(state.excludedIds),
      (event) => get().handleEvent(event),
      (err) => set({
        status: "error",
        error: err.message,
        steps: [...get().steps, { message: `ERROR: ${err.message}`, timestamp: new Date() }]
      }),
      () => {
        if (get().status === "synthesizing") {
          if (get().report) {
            set({ status: "done" });
          }
        }
      }
    );
  },

  togglePin: (id: string) => set((state) => {
    const newPins = new Set(state.pinnedIds);
    const newExcludes = new Set(state.excludedIds);
    if (newPins.has(id)) {
      newPins.delete(id);
    } else {
      newPins.add(id);
      newExcludes.delete(id);
    }
    return { pinnedIds: newPins, excludedIds: newExcludes };
  }),

  toggleExclude: (id: string) => set((state) => {
    const newExcludes = new Set(state.excludedIds);
    const newPins = new Set(state.pinnedIds);
    if (newExcludes.has(id)) {
      newExcludes.delete(id);
    } else {
      newExcludes.add(id);
      newPins.delete(id);
    }
    return { excludedIds: newExcludes, pinnedIds: newPins };
  }),
}));
