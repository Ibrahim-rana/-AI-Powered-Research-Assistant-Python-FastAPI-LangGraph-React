import type { ResearchRequest, StreamEvent } from "./types";

const API_BASE = "http://localhost:8000";

export async function streamResearch(
  request: ResearchRequest,
  onEvent: (event: StreamEvent) => void,
  onError: (error: Error) => void,
  onDone: () => void
) {
  try {
    const response = await fetch(`${API_BASE}/research/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request)
    });

    if (!response.body) throw new Error("No response body");

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() || "";

      for (const part of parts) {
        if (part.startsWith("data: ")) {
          const dataStr = part.slice(6);
          if (!dataStr) continue;
          
          try {
            const event: StreamEvent = JSON.parse(dataStr);
            onEvent(event);
            if (event.type === "done") {
              onDone();
              return;
            }
          } catch (e) {
            console.error("Failed to parse event:", dataStr, e);
          }
        }
      }
    }
  } catch (error) {
    onError(error instanceof Error ? error : new Error(String(error)));
  }
}

export async function resumeResearch(
  threadId: string,
  pinned: string[],
  excluded: string[],
  onEvent: (event: StreamEvent) => void,
  onError: (error: Error) => void,
  onDone: () => void
) {
  try {
    const response = await fetch(`${API_BASE}/research/resume`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ thread_id: threadId, pinned, excluded })
    });

    if (!response.body) throw new Error("No response body");

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() || "";

      for (const part of parts) {
        if (part.startsWith("data: ")) {
          const dataStr = part.slice(6);
          if (!dataStr) continue;
          
          try {
            const event: StreamEvent = JSON.parse(dataStr);
            onEvent(event);
            if (event.type === "done") {
              onDone();
              return;
            }
          } catch (e) {
            console.error("Failed to parse event:", dataStr, e);
          }
        }
      }
    }
  } catch (error) {
    onError(error instanceof Error ? error : new Error(String(error)));
  }
}
