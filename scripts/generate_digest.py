#!/usr/bin/env python3
"""
Generate daily digest - orchestrates simplified 2-source pipeline.

Sources:
1. arXiv papers
2. HF Daily curated papers

Output: Items grouped by 2 layers (AI/ML, Robotics), with lab boost for key AI labs
"""

import json
import random
from datetime import datetime
from pathlib import Path
from collections import defaultdict

# Import pipeline modules
from fetch_arxiv import fetch_all_papers, save_raw_papers
from fetch_curated import fetch_curated_papers
from filter_papers import (
    score_content,
    LAYER_ORDER,
    NOTABLE_THRESHOLD,
)

# Paths
SCRIPT_DIR = Path(__file__).parent
DATA_DIR = SCRIPT_DIR.parent / "data"
DIGESTS_DIR = DATA_DIR / "digests"
BOOKS_INDEX = DATA_DIR / "books" / "index.json"

# Settings
MAX_ITEMS_PER_LAYER = 3  # Simplified: only top 3 per layer


def load_books_index() -> list[dict]:
    """Load indexed book passages."""
    if not BOOKS_INDEX.exists():
        return []

    with open(BOOKS_INDEX) as f:
        data = json.load(f)

    return data.get("passages", [])


def select_mental_model(passages: list[dict]) -> dict | None:
    """Select a random mental model passage."""
    if not passages:
        return None
    return random.choice(passages)


def normalize_arxiv_to_item(paper: dict) -> dict:
    """Convert arXiv paper to unified item format."""
    return {
        "id": f"arxiv_{paper['id']}",
        "source": "arxiv",
        "title": paper["title"],
        "url": paper["url"],
        "text": paper.get("abstract", ""),
        "published_at": paper.get("published", ""),
        "metadata": {
            "authors": paper.get("authors", [])[:3],
            "categories": paper.get("categories", []),
        },
    }


def normalize_curated_to_item(paper: dict) -> dict:
    """Convert curated paper to unified item format."""
    metadata = paper.get("metadata", {})
    return {
        "id": paper["id"],
        "source": "curated",
        "title": paper["title"],
        "url": paper["url"],
        "text": paper.get("text", ""),
        "published_at": paper.get("published_at", ""),
        "metadata": {
            "authors": metadata.get("authors", [])[:3],
            "arxiv_id": metadata.get("arxiv_id"),
            "upvotes": metadata.get("upvotes"),  # HF upvotes
            "repository": metadata.get("repository"),  # GitHub link
            "curation_source": metadata.get("curation_source"),
        },
    }


def group_by_layer(items: list[dict]) -> dict[str, list[dict]]:
    """Group items by their matched layers."""
    by_layer = defaultdict(list)

    for item in items:
        for layer in item.get("layers", []):
            by_layer[layer].append(item)

    # Sort each layer by score, limit items
    result = {}
    for layer in LAYER_ORDER:
        layer_items = by_layer.get(layer, [])
        # Sort by score descending
        layer_items.sort(key=lambda x: x.get("score", 0), reverse=True)
        # Limit and remove duplicates within layer
        seen_ids = set()
        unique = []
        for item in layer_items:
            if item["id"] not in seen_ids:
                seen_ids.add(item["id"])
                unique.append(item)
                if len(unique) >= MAX_ITEMS_PER_LAYER:
                    break
        result[layer] = unique

    return result


def format_item_for_digest(item: dict) -> dict:
    """Format a scored item for the digest output."""
    # Build metadata, including lab_boost if present
    metadata = dict(item.get("metadata", {}))
    if item.get("lab_boost"):
        metadata["lab_boost"] = item["lab_boost"]

    result = {
        "id": item["id"],
        "source": item["source"],
        "title": item["title"],
        "url": item["url"],
        "summary": item.get("summary", ""),
        "why_it_matters": item.get("why_it_matters"),
        "score": item["score"],
        "layers": item["layers"],
        "metadata": metadata,
    }
    # Include published_at if available
    if item.get("published_at"):
        result["published_at"] = item["published_at"]
    return result


def create_digest(
    items_by_layer: dict[str, list[dict]],
    mental_model: dict | None,
    source_counts: dict[str, int],
    total_fetched: int,
) -> dict:
    """Create the final digest structure."""
    today = datetime.now().strftime("%Y-%m-%d")

    # Get layers covered (those with items)
    layers_covered = [layer for layer in LAYER_ORDER if items_by_layer.get(layer)]

    # Format items
    formatted_by_layer = {}
    for layer in LAYER_ORDER:
        formatted_by_layer[layer] = [
            format_item_for_digest(item) for item in items_by_layer.get(layer, [])
        ]

    digest = {
        "date": today,
        "generated_at": datetime.now().isoformat(),
        "mental_model": mental_model,
        "items_by_layer": formatted_by_layer,
        "stats": {
            "total_fetched": total_fetched,
            "by_source": source_counts,
            "layers_covered": layers_covered,
        },
    }

    return digest


def save_digest(digest: dict) -> Path:
    """Save digest to dated JSON file."""
    DIGESTS_DIR.mkdir(parents=True, exist_ok=True)
    output_file = DIGESTS_DIR / f"{digest['date']}.json"

    with open(output_file, "w") as f:
        json.dump(digest, f, indent=2)

    print(f"Saved digest to {output_file}")
    return output_file


def run_pipeline(
    skip_fetch: bool = False,
    skip_curated: bool = False,
) -> dict:
    """
    Run the digest pipeline.

    Args:
        skip_fetch: If True, use cached arXiv data
        skip_curated: If True, skip curated papers
    """
    print("=" * 60)
    print("MULTI-SOURCE INTELLIGENCE DIGEST GENERATOR")
    print("=" * 60)

    all_items = []
    source_counts = defaultdict(int)

    # Step 1: Fetch arXiv papers
    print("\n[1/3] Fetching papers from arXiv...")
    try:
        papers = fetch_all_papers(use_cache=skip_fetch)
        if papers:
            save_raw_papers(papers)
            # Normalize and score
            for paper in papers:
                item = normalize_arxiv_to_item(paper)
                scored = score_content(item)
                if scored["score"] >= NOTABLE_THRESHOLD:
                    all_items.append(scored)
                    source_counts["arxiv"] += 1
            print(f"  -> {len(papers)} papers, {source_counts['arxiv']} above threshold")
    except Exception as e:
        print(f"  -> Error fetching arXiv: {e}")

    # Step 2: Fetch curated papers (HF Daily)
    if not skip_curated:
        print("\n[2/3] Fetching curated papers (HF Daily)...")
        try:
            curated = fetch_curated_papers()
            for paper in curated:
                item = normalize_curated_to_item(paper)
                scored = score_content(item)
                if scored["score"] >= NOTABLE_THRESHOLD:
                    all_items.append(scored)
                    source_counts["curated"] += 1
            print(f"  -> {len(curated)} papers, {source_counts['curated']} above threshold")
        except Exception as e:
            print(f"  -> Error fetching curated: {e}")
    else:
        print("\n[2/3] Skipping curated papers")

    # Calculate total
    total_fetched = sum(source_counts.values())

    # Step 3: Group by layer
    print("\n[3/3] Grouping by layer...")
    items_by_layer = group_by_layer(all_items)
    for layer in LAYER_ORDER:
        count = len(items_by_layer.get(layer, []))
        if count > 0:
            print(f"  -> {layer}: {count} items")

    # Select mental model
    print("\nSelecting mental model passage...")
    passages = load_books_index()
    mental_model = select_mental_model(passages)
    if mental_model:
        print(f"  -> Selected from '{mental_model.get('book', 'Unknown')}'")
    else:
        print("  -> No book passages indexed yet")

    # Create and save digest
    print("\nCreating digest...")
    digest = create_digest(items_by_layer, mental_model, dict(source_counts), total_fetched)
    output_file = save_digest(digest)

    # Summary
    print("\n" + "=" * 60)
    print("DIGEST COMPLETE")
    print("=" * 60)
    print(f"Date: {digest['date']}")
    print(f"Total items: {total_fetched}")
    print(f"Sources: {dict(source_counts)}")
    print(f"Layers covered: {', '.join(digest['stats']['layers_covered'])}")
    print(f"Output: {output_file}")

    return digest


def main():
    """Main entry point."""
    import argparse

    parser = argparse.ArgumentParser(description="Generate daily intelligence digest")
    parser.add_argument(
        "--skip-fetch",
        action="store_true",
        help="Use cached arXiv data instead of fetching fresh",
    )
    parser.add_argument(
        "--skip-curated",
        action="store_true",
        help="Skip curated papers (HF Daily)",
    )
    args = parser.parse_args()

    run_pipeline(
        skip_fetch=args.skip_fetch,
        skip_curated=args.skip_curated,
    )


if __name__ == "__main__":
    main()
