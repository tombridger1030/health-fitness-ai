#!/usr/bin/env python3
"""
Fetch posts from curated technical blog RSS/Atom feeds.
No authentication required.
"""

import json
import feedparser
import requests
from datetime import datetime, timedelta
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
from dateutil import parser as date_parser
import hashlib

# Output directory
DATA_DIR = Path(__file__).parent.parent / "data" / "blogs"

# Curated list of high-quality technical blogs
# Format: (name, feed_url, layer_hints)
# Note: Some AI lab blogs don't have reliable RSS feeds, so we use curated sources instead
BLOG_FEEDS = [
    # AI/ML - Working feeds
    ("Google AI Blog", "https://blog.google/technology/ai/rss/", ["ai_ml"]),
    ("DeepMind", "https://deepmind.google/blog/rss.xml", ["ai_ml"]),
    ("Hugging Face", "https://huggingface.co/blog/feed.xml", ["ai_ml"]),
    # OpenAI, Anthropic, Meta AI - use curated sources (HF Daily) instead

    # Robotics
    ("IEEE Spectrum Robotics", "https://spectrum.ieee.org/feeds/topic/robotics.rss", ["robotics"]),
    # Boston Dynamics feed is 404

    # Systems Engineering
    ("Cloudflare Blog", "https://blog.cloudflare.com/rss/", ["systems_engineering"]),
    ("AWS Architecture", "https://aws.amazon.com/blogs/architecture/feed/", ["systems_engineering"]),
    # Netflix Tech Blog has SSL cert issues

    # Software/Infra
    ("GitHub Blog", "https://github.blog/feed/", ["software_leverage"]),
    ("Vercel Blog", "https://vercel.com/atom", ["software_leverage"]),
]


def fetch_feed(feed_info: tuple) -> list[dict]:
    """Fetch and parse a single RSS/Atom feed."""
    name, url, layer_hints = feed_info
    posts = []

    try:
        # Set a custom user agent to avoid blocks
        response = requests.get(
            url,
            timeout=15,
            headers={"User-Agent": "TechDigest/1.0 (Technical Intelligence Aggregator)"}
        )
        response.raise_for_status()

        feed = feedparser.parse(response.content)

        for entry in feed.entries[:20]:  # Limit per feed
            # Parse date
            published = None
            if hasattr(entry, 'published'):
                try:
                    published = date_parser.parse(entry.published)
                except Exception:
                    pass
            elif hasattr(entry, 'updated'):
                try:
                    published = date_parser.parse(entry.updated)
                except Exception:
                    pass

            # Generate stable ID from URL
            url_hash = hashlib.md5(entry.get('link', '').encode()).hexdigest()[:8]

            post = {
                "id": f"blog_{url_hash}",
                "source": "blog",
                "publication": name,
                "title": entry.get('title', '').strip(),
                "url": entry.get('link', ''),
                "text": entry.get('summary', entry.get('description', '')).strip(),
                "timestamp": published.isoformat() if published else None,
                "layer_hints": layer_hints,  # Hints from feed config
            }
            posts.append(post)

    except Exception as e:
        print(f"Error fetching {name}: {e}")

    return posts


def filter_recent_posts(posts: list[dict], hours: int = 72) -> list[dict]:
    """Filter posts from the last N hours."""
    cutoff = datetime.now() - timedelta(hours=hours)
    recent = []

    for post in posts:
        if post.get("timestamp"):
            try:
                post_time = date_parser.parse(post["timestamp"])
                # Make timezone naive for comparison
                if post_time.tzinfo:
                    post_time = post_time.replace(tzinfo=None)
                if post_time >= cutoff:
                    recent.append(post)
            except Exception:
                # Include posts with unparseable dates
                recent.append(post)
        else:
            # Include posts without dates (might be recent)
            recent.append(post)

    return recent


def fetch_all_blogs(hours: int = 72) -> list[dict]:
    """
    Fetch posts from all configured blog feeds.

    Args:
        hours: Only include posts from the last N hours

    Returns:
        List of blog post objects
    """
    print(f"Fetching from {len(BLOG_FEEDS)} blog feeds...")

    all_posts = []

    # Fetch feeds in parallel
    with ThreadPoolExecutor(max_workers=5) as executor:
        future_to_feed = {executor.submit(fetch_feed, feed): feed for feed in BLOG_FEEDS}
        for future in as_completed(future_to_feed):
            feed = future_to_feed[future]
            try:
                posts = future.result()
                print(f"  {feed[0]}: {len(posts)} posts")
                all_posts.extend(posts)
            except Exception as e:
                print(f"  {feed[0]}: Error - {e}")

    print(f"Total posts fetched: {len(all_posts)}")

    # Filter to recent posts
    recent = filter_recent_posts(all_posts, hours)
    print(f"Filtered to {len(recent)} posts from last {hours} hours")

    # Remove duplicates by URL
    seen_urls = set()
    unique = []
    for post in recent:
        if post["url"] not in seen_urls:
            seen_urls.add(post["url"])
            unique.append(post)

    print(f"After deduplication: {len(unique)} posts")

    return unique


def save_posts(posts: list[dict], filename: str = None):
    """Save posts to JSON file."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    if filename is None:
        filename = f"{datetime.now().strftime('%Y-%m-%d')}.json"

    filepath = DATA_DIR / filename

    output = {
        "fetched_at": datetime.now().isoformat(),
        "count": len(posts),
        "feeds_checked": len(BLOG_FEEDS),
        "posts": posts,
    }

    with open(filepath, "w") as f:
        json.dump(output, f, indent=2)

    print(f"Saved {len(posts)} posts to {filepath}")
    return filepath


if __name__ == "__main__":
    # Fetch posts
    posts = fetch_all_blogs(hours=72)

    # Save to file
    save_posts(posts)

    # Print sample
    print("\nSample posts:")
    for post in posts[:5]:
        print(f"  [{post['publication']}] {post['title'][:50]}...")
