#!/usr/bin/env python3
"""
Fetch papers from arXiv API.
Categories: cs.RO (Robotics), cs.LG (Machine Learning), cs.AI (AI), cs.CV (Computer Vision)
"""

import json
import os
import time
from datetime import datetime, timedelta
from pathlib import Path
from typing import TypedDict
from urllib.parse import urlencode

import feedparser
import requests

# Constants
ARXIV_API_BASE = "http://export.arxiv.org/api/query"
CATEGORIES = ["cs.RO", "cs.LG", "cs.AI", "cs.CV"]
MAX_RESULTS = 200  # Per category
CACHE_TTL_HOURS = 12  # Refresh cache every 12 hours
PAPER_AGE_DAYS = 7  # Include papers from last 7 days

# Paths
SCRIPT_DIR = Path(__file__).parent
DATA_DIR = SCRIPT_DIR.parent / "data"
RAW_DIR = DATA_DIR / "arxiv" / "raw"
CACHE_FILE = DATA_DIR / "arxiv" / "cache.json"


class ArxivPaper(TypedDict):
    id: str
    title: str
    authors: list[str]
    abstract: str
    url: str
    published: str
    categories: list[str]


def load_cache() -> dict:
    """Load existing cache or return empty dict."""
    if CACHE_FILE.exists():
        with open(CACHE_FILE) as f:
            return json.load(f)
    return {"papers": {}, "last_fetch": None}


def save_cache(cache: dict) -> None:
    """Save cache to disk."""
    CACHE_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(CACHE_FILE, "w") as f:
        json.dump(cache, f, indent=2)


def is_cache_fresh(cache: dict) -> bool:
    """Check if cache is still valid (less than CACHE_TTL_HOURS old)."""
    if not cache.get("last_fetch"):
        return False
    last_fetch = datetime.fromisoformat(cache["last_fetch"])
    return datetime.now() - last_fetch < timedelta(hours=CACHE_TTL_HOURS)


def fetch_category(category: str, max_results: int = MAX_RESULTS) -> list[dict]:
    """Fetch papers from a single arXiv category."""
    # Query for papers from the last 48 hours
    params = {
        "search_query": f"cat:{category}",
        "start": 0,
        "max_results": max_results,
        "sortBy": "submittedDate",
        "sortOrder": "descending",
    }

    url = f"{ARXIV_API_BASE}?{urlencode(params)}"
    print(f"Fetching {category}: {url}")

    response = requests.get(url, timeout=30)
    response.raise_for_status()

    feed = feedparser.parse(response.text)
    papers = []

    for entry in feed.entries:
        # Extract arxiv ID from the entry id URL
        arxiv_id = entry.id.split("/abs/")[-1]

        # Get authors (first 5)
        authors = [author.get("name", "") for author in entry.get("authors", [])][:5]

        # Get categories
        categories = [tag["term"] for tag in entry.get("tags", []) if tag.get("term")]

        paper = {
            "id": arxiv_id,
            "title": entry.get("title", "").replace("\n", " ").strip(),
            "authors": authors,
            "abstract": entry.get("summary", "").replace("\n", " ").strip(),
            "url": f"https://arxiv.org/abs/{arxiv_id}",
            "published": entry.get("published", ""),
            "categories": categories,
        }
        papers.append(paper)

    return papers


def fetch_all_papers(use_cache: bool = True) -> list[ArxivPaper]:
    """
    Fetch papers from all categories.
    Returns deduplicated list of papers from the last 48 hours.
    """
    cache = load_cache()

    # Return cached data if fresh
    if use_cache and is_cache_fresh(cache):
        print(f"Using cached data from {cache['last_fetch']}")
        return list(cache["papers"].values())

    print("Fetching fresh data from arXiv API...")
    all_papers: dict[str, ArxivPaper] = {}
    cutoff = datetime.now() - timedelta(days=PAPER_AGE_DAYS)

    for category in CATEGORIES:
        try:
            papers = fetch_category(category)
            print(f"  {category}: {len(papers)} papers")

            for paper in papers:
                # Deduplicate by ID
                if paper["id"] not in all_papers:
                    # Filter to last 48 hours
                    try:
                        pub_date = datetime.fromisoformat(
                            paper["published"].replace("Z", "+00:00")
                        )
                        if pub_date.replace(tzinfo=None) >= cutoff:
                            all_papers[paper["id"]] = paper
                    except (ValueError, TypeError):
                        # If date parsing fails, include the paper
                        all_papers[paper["id"]] = paper

            # Be nice to arXiv API
            time.sleep(3)

        except Exception as e:
            print(f"  Error fetching {category}: {e}")
            continue

    # Update cache
    cache["papers"] = all_papers
    cache["last_fetch"] = datetime.now().isoformat()
    save_cache(cache)

    print(f"\nTotal unique papers: {len(all_papers)}")
    return list(all_papers.values())


def save_raw_papers(papers: list[ArxivPaper]) -> Path:
    """Save raw papers to dated JSON file."""
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    date_str = datetime.now().strftime("%Y-%m-%d")
    output_file = RAW_DIR / f"{date_str}.json"

    with open(output_file, "w") as f:
        json.dump(
            {
                "fetched_at": datetime.now().isoformat(),
                "count": len(papers),
                "papers": papers,
            },
            f,
            indent=2,
        )

    print(f"Saved to {output_file}")
    return output_file


def main():
    """Main entry point."""
    papers = fetch_all_papers(use_cache=True)
    if papers:
        output_file = save_raw_papers(papers)
        print(f"\nFetched {len(papers)} papers -> {output_file}")
    else:
        print("No papers fetched")


if __name__ == "__main__":
    main()
