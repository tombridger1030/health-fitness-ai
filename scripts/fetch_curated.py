#!/usr/bin/env python3
"""
Fetch curated papers from Hugging Face Daily Papers.
No authentication required.
"""

import json
import hashlib
from datetime import datetime
from pathlib import Path

import requests
from dateutil import parser as date_parser

# Output directory
DATA_DIR = Path(__file__).parent.parent / "data" / "curated"

# API endpoint
HF_DAILY_PAPERS_API = "https://huggingface.co/api/daily_papers"


def fetch_hf_daily_papers() -> list[dict]:
    """
    Fetch today's curated papers from Hugging Face Daily Papers.

    These are community-upvoted papers, indicating high interest
    from the ML practitioner community.
    """
    papers = []

    try:
        response = requests.get(
            HF_DAILY_PAPERS_API,
            timeout=30,
            headers={"User-Agent": "TechDigest/1.0"}
        )
        response.raise_for_status()
        data = response.json()

        for item in data:
            paper_data = item.get("paper", {})

            # Use arxiv ID or generate from title
            arxiv_id = paper_data.get("id", "")
            paper_id = arxiv_id or hashlib.md5(
                paper_data.get("title", "").encode()
            ).hexdigest()[:8]

            # Parse published date
            published_at = None
            if paper_data.get("publishedAt"):
                try:
                    published_at = date_parser.parse(paper_data["publishedAt"]).isoformat()
                except Exception:
                    pass

            paper = {
                "id": f"hf_{paper_id}",
                "source": "curated",
                "title": paper_data.get("title", "").strip(),
                "url": f"https://arxiv.org/abs/{arxiv_id}" if arxiv_id else "",
                "text": paper_data.get("summary", "").strip(),
                "published_at": published_at,
                "metadata": {
                    "authors": paper_data.get("authors", []),
                    "arxiv_id": arxiv_id,
                    "upvotes": item.get("upvotes", 0),  # Community signal
                    "curation_source": "huggingface_daily",
                },
            }

            if paper["url"]:  # Only include if we have a valid URL
                papers.append(paper)

        print(f"Hugging Face Daily: {len(papers)} papers")

    except Exception as e:
        print(f"Error fetching HF Daily Papers: {e}")

    return papers


def fetch_curated_papers() -> list[dict]:
    """
    Fetch curated papers from HF Daily.
    """
    return fetch_hf_daily_papers()


def save_papers(papers: list[dict], filename: str = None):
    """Save papers to JSON file."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    if filename is None:
        filename = f"{datetime.now().strftime('%Y-%m-%d')}.json"

    filepath = DATA_DIR / filename

    output = {
        "fetched_at": datetime.now().isoformat(),
        "count": len(papers),
        "papers": papers,
    }

    with open(filepath, "w") as f:
        json.dump(output, f, indent=2)

    print(f"Saved {len(papers)} curated papers to {filepath}")
    return filepath


if __name__ == "__main__":
    # Fetch curated papers
    papers = fetch_curated_papers()

    # Save to file
    save_papers(papers)

    # Print sample
    print("\nSample papers:")
    for paper in papers[:5]:
        print(f"  {paper['title'][:60]}...")
