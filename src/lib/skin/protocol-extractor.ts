/**
 * Protocol Extractor
 *
 * Extracts actionable treatment protocols from research paper abstracts.
 * Identifies concentrations, frequencies, durations, and outcomes.
 */

export interface ExtractedProtocol {
  concentration?: string; // "2%", "0.025%", "10mg"
  frequency?: string; // "twice daily", "once daily"
  duration?: string; // "12 weeks", "8 weeks"
  outcome?: string; // "47% improvement", "significant reduction"
  studyType?: string; // "meta-analysis", "RCT", "systematic review"
  sampleSize?: string; // "n=120", "45 participants"
}

// Regex patterns for protocol extraction
const PATTERNS = {
  // Concentrations: "2%", "0.025%", "10mg/ml", "5 mg"
  concentration: /(\d+(?:\.\d+)?%|\d+(?:\.\d+)?\s*(?:mg|mcg|µg|ug)(?:\/ml)?)/gi,

  // Frequency: "once daily", "twice daily", "BID", "QD", "three times weekly"
  frequency:
    /\b(once|twice|three times?|four times?)\s+(daily|weekly|per day|per week|a day|a week)\b|\b(BID|QD|TID|QID)\b/gi,

  // Duration: "12 weeks", "8-week", "3 months", "6-month"
  duration: /\b(\d+)[\s-]*(weeks?|months?|days?)\b/gi,

  // Outcomes: "47% improvement", "62% reduction", "significant improvement"
  outcome:
    /(\d+(?:\.\d+)?%?\s*(?:improvement|reduction|decrease|increase|clearance|response))|(?:significant(?:ly)?\s+(?:improved|reduced|decreased|increased|better))/gi,

  // Study type detection
  metaAnalysis: /\b(meta-analysis|meta analysis|pooled analysis)\b/i,
  systematicReview: /\b(systematic review|PRISMA)\b/i,
  rct: /\b(randomized|randomised|double-blind|placebo-controlled|RCT)\b/i,
  clinicalTrial: /\b(clinical trial|prospective|controlled study)\b/i,

  // Sample size: "n=120", "45 participants", "120 patients"
  sampleSize:
    /\b(?:n\s*=\s*(\d+)|(\d+)\s*(?:participants?|patients?|subjects?|individuals?))\b/gi,
};

/**
 * Detect study type from text
 */
function detectStudyType(text: string): string | undefined {
  if (PATTERNS.metaAnalysis.test(text)) return "Meta-analysis";
  if (PATTERNS.systematicReview.test(text)) return "Systematic Review";
  if (PATTERNS.rct.test(text)) return "RCT";
  if (PATTERNS.clinicalTrial.test(text)) return "Clinical Trial";
  return undefined;
}

/**
 * Extract first match from text using pattern
 */
function extractFirst(text: string, pattern: RegExp): string | undefined {
  const match = text.match(pattern);
  return match ? match[0].trim() : undefined;
}

/**
 * Extract all matches from text using pattern
 */
function extractAll(text: string, pattern: RegExp): string[] {
  const matches = text.match(pattern);
  return matches ? [...new Set(matches.map((m) => m.trim()))] : [];
}

/**
 * Extract protocol information from paper abstract/title
 */
export function extractProtocol(
  title: string,
  abstract?: string,
): ExtractedProtocol {
  const text = `${title} ${abstract || ""}`;

  // Extract concentrations - take first 2 unique
  const concentrations = extractAll(text, PATTERNS.concentration);

  // Extract frequency
  const frequency = extractFirst(text, PATTERNS.frequency);

  // Extract duration - prefer longer durations (study duration vs single measurement)
  const durations = extractAll(text, PATTERNS.duration);
  const duration = durations.length > 0 ? durations[0] : undefined;

  // Extract outcome
  const outcome = extractFirst(text, PATTERNS.outcome);

  // Detect study type
  const studyType = detectStudyType(text);

  // Extract sample size
  const sampleSize = extractFirst(text, PATTERNS.sampleSize);

  return {
    concentration: concentrations.length > 0 ? concentrations[0] : undefined,
    frequency,
    duration,
    outcome,
    studyType,
    sampleSize,
  };
}

/**
 * Check if a protocol has actionable information
 */
export function hasActionableProtocol(protocol: ExtractedProtocol): boolean {
  // Consider actionable if it has at least 2 of: concentration, frequency, duration, outcome
  const fields = [
    protocol.concentration,
    protocol.frequency,
    protocol.duration,
    protocol.outcome,
  ];
  const filledFields = fields.filter(Boolean).length;
  return filledFields >= 2;
}

/**
 * Format protocol for display
 */
export function formatProtocol(protocol: ExtractedProtocol): string {
  const parts: string[] = [];

  if (protocol.studyType) {
    parts.push(`Study: ${protocol.studyType}`);
  }

  if (protocol.sampleSize) {
    parts.push(`Sample: ${protocol.sampleSize}`);
  }

  if (protocol.concentration) {
    parts.push(`Concentration: ${protocol.concentration}`);
  }

  if (protocol.frequency) {
    parts.push(`Frequency: ${protocol.frequency}`);
  }

  if (protocol.duration) {
    parts.push(`Duration: ${protocol.duration}`);
  }

  if (protocol.outcome) {
    parts.push(`Outcome: ${protocol.outcome}`);
  }

  return parts.join(" | ");
}
