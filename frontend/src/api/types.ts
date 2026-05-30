export interface ResearchRequest {
  query: string;
  max_papers: number;
  categories: string[];
  year_from?: number;
  year_to?: number;
  thread_id?: string;
}

export interface Paper {
  id: string;
  title: string;
  authors: string[];
  abstract: string;
  published: string;
  pdf_url: string;
  categories: string[];
  primary_category: string;
}

export interface TrendData {
  by_year: Record<string, number>;
  hot_papers: Paper[];
}

export type StreamEvent =
  | { type: "step";   message: string; thread_id: string }
  | { type: "hitl";   papers: Paper[]; trend_data: TrendData; thread_id: string }
  | { type: "report"; content: string; thread_id: string }
  | { type: "done" };
