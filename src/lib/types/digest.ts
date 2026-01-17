// Daily Intelligence Digest Types
// Aligned with Chosen One framework: 6 technical layers + mental models

export type TechnicalLayer =
  | "ai_ml"
  | "robotics"
  | "systems_engineering"
  | "software_leverage"
  | "energy_power"
  | "manufacturing";

// Content sources
export type ItemSource =
  | "arxiv"
  | "hackernews"
  | "blog"
  | "github"
  | "reddit"
  | "curated"; // Papers With Code, HF Daily Papers

// Layer display order
export const LAYER_ORDER: TechnicalLayer[] = [
  "ai_ml",
  "robotics",
  "systems_engineering",
  "software_leverage",
  "energy_power",
  "manufacturing",
];

export type MindsetTag =
  | "first_principles"
  | "temporal_compression"
  | "pain_tolerance"
  | "probability_mindset"
  | "identity_decoupling"
  | "long_term_greedy"
  | "learning_velocity";

export type AbilityTag =
  | "technical_leverage"
  | "sales"
  | "clear_communication"
  | "recruiting"
  | "capital_allocation"
  | "strategic_pattern";

export type ContextTag =
  | "competition"
  | "fundraising"
  | "hiring"
  | "crisis"
  | "scaling"
  | "product"
  | "execution";

export type MentalModelTag = MindsetTag | AbilityTag | ContextTag;

// Paper from arXiv
export interface ArxivPaper {
  id: string;
  title: string;
  authors: string[];
  abstract: string;
  url: string;
  published: string;
  categories: string[];
}

// Scored and filtered paper
export interface ScoredPaper extends ArxivPaper {
  score: number;
  layers: TechnicalLayer[];
  matchedKeywords: string[];
}

// Summarized paper for digest (legacy)
export interface DigestPaper {
  title: string;
  url: string;
  authors: string[];
  summary: string;
  why_it_matters?: string;
  score: number;
  layers: TechnicalLayer[];
}

// Unified technical item (multi-source)
export interface TechItem {
  id: string;
  source: ItemSource;
  title: string;
  url: string;
  summary: string;
  why_it_matters?: string;
  score: number;
  layers: TechnicalLayer[];
  published_at?: string; // ISO date string
  metadata: {
    // Source-specific fields
    authors?: string[]; // arxiv, curated
    stars?: number; // github
    points?: number; // hackernews
    comments?: number; // hackernews
    upvotes?: number; // reddit, curated (HF)
    publication?: string; // blog
    hn_url?: string; // hackernews discussion link
    // Curated-specific fields
    arxiv_id?: string; // curated papers
    repository?: string; // GitHub link for papers with code
    curation_source?: string; // "papers_with_code" | "huggingface_daily"
    // Lab boost indicator
    lab_boost?: string; // "openai" | "anthropic" | "deepmind" | etc.
  };
}

// Mental model passage from biography
export interface MentalModelPassage {
  id: string;
  book: string;
  subject: string;
  situation: string;
  passage: string;
  application: string;
  tags: MentalModelTag[];
}

// Book metadata
export interface BookMetadata {
  filename: string;
  title: string;
  subject: string;
  passageCount: number;
  tags: MentalModelTag[];
}

// Daily digest structure (legacy format)
export interface DailyDigestLegacy {
  date: string;
  generated_at: string;
  mental_model: MentalModelPassage;
  critical: DigestPaper[];
  notable: DigestPaper[];
  raw_feed: {
    title: string;
    url: string;
    score: number;
    layers: TechnicalLayer[];
  }[];
  stats: {
    total_papers_fetched: number;
    papers_above_threshold: number;
    layers_covered: TechnicalLayer[];
  };
}

// Daily digest structure (multi-source, grouped by layer)
export interface DailyDigest {
  date: string;
  generated_at: string;
  mental_model: MentalModelPassage;
  items_by_layer: Record<TechnicalLayer, TechItem[]>;
  stats: {
    total_fetched: number;
    by_source: Record<ItemSource, number>;
    layers_covered: TechnicalLayer[];
  };
  // Legacy fields for backwards compatibility
  critical?: DigestPaper[];
  notable?: DigestPaper[];
  raw_feed?: {
    title: string;
    url: string;
    score: number;
    layers: TechnicalLayer[];
  }[];
}

// API response types
export interface DigestListItem {
  date: string;
  generated_at: string;
  paper_count: number;
  layers_covered: TechnicalLayer[];
}

export interface DigestListResponse {
  digests: DigestListItem[];
  total: number;
}

export interface PapersResponse {
  papers: ScoredPaper[];
  total: number;
  date_range: {
    from: string;
    to: string;
  };
}

export interface BooksResponse {
  books: BookMetadata[];
  total_passages: number;
}
