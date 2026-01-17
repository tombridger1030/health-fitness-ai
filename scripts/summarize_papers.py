#!/usr/bin/env python3
"""
Summarize papers using Claude API.
Batches papers into single API call for efficiency.
"""

import json
import os
from datetime import datetime
from pathlib import Path

from anthropic import Anthropic
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Paths
SCRIPT_DIR = Path(__file__).parent
DATA_DIR = SCRIPT_DIR.parent / "data"
FILTERED_FILE = DATA_DIR / "arxiv" / "filtered.json"
SUMMARIES_FILE = DATA_DIR / "arxiv" / "summaries.json"

# Claude settings
MODEL = "claude-sonnet-4-20250514"
MAX_CRITICAL = 5  # Full summaries with why_it_matters
MAX_NOTABLE = 10  # One-sentence summaries


def load_filtered_papers() -> dict:
    """Load filtered papers."""
    if not FILTERED_FILE.exists():
        return {}

    with open(FILTERED_FILE) as f:
        return json.load(f)


def create_summarization_prompt(critical: list[dict], notable: list[dict]) -> str:
    """Create the prompt for Claude to summarize papers."""
    prompt = """You are summarizing research papers for a daily intelligence digest focused on physical-world AI infrastructure.

The reader is building companies at the intersection of AI, robotics, manufacturing, and energy. They need:
1. Quick understanding of what the paper contributes
2. Why it matters for building physical-world infrastructure

## Critical Papers (Full Summary)
For each critical paper, provide:
- summary: 2-3 sentences on the key contribution
- why_it_matters: 1 sentence on implications for physical-world AI/infrastructure

"""

    for i, paper in enumerate(critical):
        prompt += f"""
### Paper {i + 1}: {paper['title']}
Authors: {', '.join(paper['authors'][:3])}
Score: {paper['score']} | Layers: {', '.join(paper['layers'])}
Abstract: {paper['abstract'][:1500]}

"""

    prompt += """
## Notable Papers (One-Sentence Summary)
For each notable paper, provide just a one-sentence summary of the key contribution.

"""

    for i, paper in enumerate(notable):
        prompt += f"""
### Paper {i + 1}: {paper['title']}
Score: {paper['score']} | Layers: {', '.join(paper['layers'])}
Abstract: {paper['abstract'][:800]}

"""

    prompt += """
## Output Format
Return a JSON object with this structure:
```json
{
  "critical": [
    {
      "index": 0,
      "summary": "2-3 sentence summary...",
      "why_it_matters": "1 sentence on implications..."
    }
  ],
  "notable": [
    {
      "index": 0,
      "summary": "One sentence summary..."
    }
  ]
}
```

Return ONLY the JSON, no other text."""

    return prompt


def summarize_papers(critical: list[dict], notable: list[dict]) -> dict:
    """Call Claude API to summarize papers."""
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise ValueError("ANTHROPIC_API_KEY environment variable not set")

    client = Anthropic(api_key=api_key)

    prompt = create_summarization_prompt(critical[:MAX_CRITICAL], notable[:MAX_NOTABLE])

    print(f"Calling Claude API to summarize {len(critical[:MAX_CRITICAL])} critical + {len(notable[:MAX_NOTABLE])} notable papers...")

    response = client.messages.create(
        model=MODEL,
        max_tokens=4000,
        messages=[{"role": "user", "content": prompt}],
    )

    # Extract JSON from response
    response_text = response.content[0].text.strip()

    # Handle potential markdown code blocks
    if response_text.startswith("```"):
        lines = response_text.split("\n")
        # Remove first and last lines (```json and ```)
        response_text = "\n".join(lines[1:-1])

    return json.loads(response_text)


def merge_summaries(papers: list[dict], summaries: list[dict]) -> list[dict]:
    """Merge summaries back into paper objects."""
    result = []
    for summary in summaries:
        idx = summary["index"]
        if idx < len(papers):
            paper = papers[idx].copy()
            paper["summary"] = summary.get("summary", "")
            paper["why_it_matters"] = summary.get("why_it_matters")
            result.append(paper)
    return result


def main():
    """Main entry point."""
    data = load_filtered_papers()
    if not data:
        print("No filtered papers found. Run filter_papers.py first.")
        return

    critical = data.get("critical", [])[:MAX_CRITICAL]
    notable = data.get("notable", [])[:MAX_NOTABLE]

    if not critical and not notable:
        print("No papers above threshold to summarize")
        return

    print(f"Summarizing {len(critical)} critical + {len(notable)} notable papers...")

    try:
        summaries = summarize_papers(critical, notable)

        # Merge summaries with paper data
        summarized_critical = merge_summaries(critical, summaries.get("critical", []))
        summarized_notable = merge_summaries(notable, summaries.get("notable", []))

        result = {
            "summarized_at": datetime.now().isoformat(),
            "critical": summarized_critical,
            "notable": summarized_notable,
        }

        # Save summaries
        SUMMARIES_FILE.parent.mkdir(parents=True, exist_ok=True)
        with open(SUMMARIES_FILE, "w") as f:
            json.dump(result, f, indent=2)

        print(f"Saved summaries to {SUMMARIES_FILE}")

        # Print sample
        if summarized_critical:
            print("\n--- Sample Critical Paper ---")
            p = summarized_critical[0]
            print(f"Title: {p['title']}")
            print(f"Summary: {p.get('summary', 'N/A')}")
            print(f"Why it matters: {p.get('why_it_matters', 'N/A')}")

    except Exception as e:
        print(f"Error summarizing papers: {e}")
        raise


if __name__ == "__main__":
    main()
