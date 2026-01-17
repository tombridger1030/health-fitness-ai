#!/usr/bin/env python3
"""
Fetch top stories from HackerNews API.
No authentication required. No rate limits.
https://github.com/HackerNews/API
"""

import json
import requests
from datetime import datetime, timedelta
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed

# HackerNews Firebase API
HN_API_BASE = "https://hacker-news.firebaseio.com/v0"

# Output directory
DATA_DIR = Path(__file__).parent.parent / "data" / "hackernews"


def get_top_story_ids(limit: int = 100) -> list[int]:
    """Get IDs of top stories."""
    url = f"{HN_API_BASE}/topstories.json"
    response = requests.get(url, timeout=10)
    response.raise_for_status()
    return response.json()[:limit]


def get_item(item_id: int) -> dict | None:
    """Fetch a single item by ID."""
    url = f"{HN_API_BASE}/item/{item_id}.json"
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        return response.json()
    except Exception as e:
        print(f"Error fetching item {item_id}: {e}")
        return None


def fetch_stories_parallel(item_ids: list[int], max_workers: int = 10) -> list[dict]:
    """Fetch multiple stories in parallel."""
    stories = []
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        future_to_id = {executor.submit(get_item, item_id): item_id for item_id in item_ids}
        for future in as_completed(future_to_id):
            result = future.result()
            if result and result.get("type") == "story" and result.get("url"):
                stories.append(result)
    return stories


def filter_recent_stories(stories: list[dict], hours: int = 48) -> list[dict]:
    """Filter stories from the last N hours."""
    cutoff = datetime.now().timestamp() - (hours * 3600)
    return [s for s in stories if s.get("time", 0) >= cutoff]


def transform_story(story: dict) -> dict:
    """Transform HN story to our unified format."""
    return {
        "id": f"hn_{story['id']}",
        "source": "hackernews",
        "title": story.get("title", ""),
        "url": story.get("url", f"https://news.ycombinator.com/item?id={story['id']}"),
        "text": story.get("title", ""),  # HN doesn't have abstracts, use title for scoring
        "points": story.get("score", 0),
        "comments": story.get("descendants", 0),
        "author": story.get("by", ""),
        "timestamp": datetime.fromtimestamp(story.get("time", 0)).isoformat(),
        "hn_url": f"https://news.ycombinator.com/item?id={story['id']}",
    }


def fetch_hackernews(limit: int = 100, hours: int = 48) -> list[dict]:
    """
    Main function to fetch and process HackerNews stories.

    Args:
        limit: Max number of top stories to fetch
        hours: Only include stories from the last N hours

    Returns:
        List of transformed story objects
    """
    print(f"Fetching top {limit} HackerNews stories...")

    # Get top story IDs
    story_ids = get_top_story_ids(limit)
    print(f"Found {len(story_ids)} story IDs")

    # Fetch stories in parallel
    stories = fetch_stories_parallel(story_ids)
    print(f"Fetched {len(stories)} valid stories with URLs")

    # Filter to recent stories
    recent = filter_recent_stories(stories, hours)
    print(f"Filtered to {len(recent)} stories from last {hours} hours")

    # Transform to our format
    transformed = [transform_story(s) for s in recent]

    # Sort by points (popularity)
    transformed.sort(key=lambda x: x["points"], reverse=True)

    return transformed


def save_stories(stories: list[dict], filename: str = None):
    """Save stories to JSON file."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    if filename is None:
        filename = f"{datetime.now().strftime('%Y-%m-%d')}.json"

    filepath = DATA_DIR / filename

    output = {
        "fetched_at": datetime.now().isoformat(),
        "count": len(stories),
        "stories": stories,
    }

    with open(filepath, "w") as f:
        json.dump(output, f, indent=2)

    print(f"Saved {len(stories)} stories to {filepath}")
    return filepath


if __name__ == "__main__":
    # Fetch stories
    stories = fetch_hackernews(limit=100, hours=48)

    # Save to file
    save_stories(stories)

    # Print sample
    print("\nTop 5 stories:")
    for story in stories[:5]:
        print(f"  [{story['points']} pts] {story['title'][:60]}...")
