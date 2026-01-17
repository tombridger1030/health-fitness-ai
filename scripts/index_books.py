#!/usr/bin/env python3
"""
Index biography .md files into tagged passages.

Parses markdown files, chunks into passages, and uses Claude to tag each with:
- book: Source book
- subject: Person being described
- situation: Context/scenario
- tags: Mental model + context tags
- application: How to apply this lesson
"""

import json
import os
import re
import uuid
from datetime import datetime
from pathlib import Path

from anthropic import Anthropic
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Paths
SCRIPT_DIR = Path(__file__).parent
DATA_DIR = SCRIPT_DIR.parent / "data"
BOOKS_DIR = DATA_DIR / "books" / "sources"
INDEX_FILE = DATA_DIR / "books" / "index.json"
METADATA_FILE = DATA_DIR / "books" / "metadata.json"

# Claude settings
MODEL = "claude-sonnet-4-20250514"

# Valid tags
MINDSET_TAGS = [
    "first_principles",
    "temporal_compression",
    "pain_tolerance",
    "probability_mindset",
    "identity_decoupling",
    "long_term_greedy",
    "learning_velocity",
]

ABILITY_TAGS = [
    "technical_leverage",
    "sales",
    "clear_communication",
    "recruiting",
    "capital_allocation",
    "strategic_pattern",
]

CONTEXT_TAGS = [
    "competition",
    "fundraising",
    "hiring",
    "crisis",
    "scaling",
    "product",
    "execution",
]

ALL_TAGS = MINDSET_TAGS + ABILITY_TAGS + CONTEXT_TAGS


def find_md_files() -> list[Path]:
    """Find all .md files in books directory."""
    if not BOOKS_DIR.exists():
        BOOKS_DIR.mkdir(parents=True, exist_ok=True)
        return []

    return list(BOOKS_DIR.glob("*.md"))


def parse_markdown(filepath: Path) -> list[dict]:
    """
    Parse markdown file into passages.
    Splits on headers and paragraph breaks.
    """
    with open(filepath, encoding="utf-8") as f:
        content = f.read()

    # Extract title from filename or first header
    filename = filepath.stem
    title_match = re.search(r"^#\s+(.+)$", content, re.MULTILINE)
    title = title_match.group(1) if title_match else filename

    # Split on double newlines (paragraphs) or headers
    sections = re.split(r"\n\n+|\n(?=#)", content)

    passages = []
    current_section = ""

    for section in sections:
        section = section.strip()
        if not section:
            continue

        # Skip if it's just a header
        if re.match(r"^#+\s+", section) and len(section) < 100:
            current_section = re.sub(r"^#+\s+", "", section)
            continue

        # Skip very short passages
        if len(section) < 100:
            continue

        # Skip if it's mostly formatting/links
        if section.count("[") > 5 or section.count("|") > 3:
            continue

        passages.append({
            "text": section[:2000],  # Limit length
            "section": current_section,
            "source_file": filename,
        })

    return passages


def tag_passages_batch(passages: list[dict], book_info: dict) -> list[dict]:
    """Use Claude to tag passages in batches."""
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise ValueError("ANTHROPIC_API_KEY environment variable not set")

    client = Anthropic(api_key=api_key)

    # Process in batches of 5
    batch_size = 5
    all_tagged = []

    for i in range(0, len(passages), batch_size):
        batch = passages[i : i + batch_size]
        print(f"  Tagging passages {i + 1}-{min(i + batch_size, len(passages))}...")

        prompt = f"""You are analyzing passages from the book "{book_info.get('title', 'Unknown')}" about {book_info.get('subject', 'an entrepreneur/founder')}.

For each passage, extract:
1. situation: What was happening (1 sentence)
2. tags: Which mental model/ability tags apply (from the list below)
3. application: How to apply this lesson (1 actionable sentence)

Valid tags:
MINDSET: {', '.join(MINDSET_TAGS)}
ABILITIES: {', '.join(ABILITY_TAGS)}
CONTEXT: {', '.join(CONTEXT_TAGS)}

Passages to analyze:
"""
        for j, p in enumerate(batch):
            prompt += f"""
---
PASSAGE {j + 1}:
{p['text'][:1500]}
---
"""

        prompt += """
Return a JSON array with one object per passage:
```json
[
  {
    "index": 0,
    "situation": "...",
    "tags": ["tag1", "tag2"],
    "application": "..."
  }
]
```

Only use tags from the valid list. Return ONLY the JSON array."""

        try:
            response = client.messages.create(
                model=MODEL,
                max_tokens=2000,
                messages=[{"role": "user", "content": prompt}],
            )

            response_text = response.content[0].text.strip()

            # Handle markdown code blocks
            if response_text.startswith("```"):
                lines = response_text.split("\n")
                response_text = "\n".join(lines[1:-1])

            tags_data = json.loads(response_text)

            # Merge tags with original passages
            for tag_info in tags_data:
                idx = tag_info.get("index", 0)
                if idx < len(batch):
                    passage = batch[idx]
                    tagged = {
                        "id": str(uuid.uuid4())[:8],
                        "book": book_info.get("title", "Unknown"),
                        "subject": book_info.get("subject", "Unknown"),
                        "situation": tag_info.get("situation", ""),
                        "passage": passage["text"],
                        "application": tag_info.get("application", ""),
                        "tags": [t for t in tag_info.get("tags", []) if t in ALL_TAGS],
                        "section": passage.get("section", ""),
                    }
                    all_tagged.append(tagged)

        except Exception as e:
            print(f"    Error tagging batch: {e}")
            # Add untagged versions
            for passage in batch:
                all_tagged.append({
                    "id": str(uuid.uuid4())[:8],
                    "book": book_info.get("title", "Unknown"),
                    "subject": book_info.get("subject", "Unknown"),
                    "situation": "",
                    "passage": passage["text"],
                    "application": "",
                    "tags": [],
                    "section": passage.get("section", ""),
                })

    return all_tagged


def extract_book_info(filepath: Path, content: str) -> dict:
    """Extract book title and subject from file."""
    filename = filepath.stem

    # Try to parse from filename (e.g., "titan-rockefeller.md" or "elon-musk.md")
    parts = filename.replace("_", "-").split("-")

    # Look for common biography patterns
    title = filename.replace("-", " ").replace("_", " ").title()

    # Try to extract from first lines
    lines = content.split("\n")[:10]
    for line in lines:
        if line.startswith("# "):
            title = line[2:].strip()
            break

    # Subject is usually the main person (try to extract from title)
    subject = title

    return {
        "filename": filepath.name,
        "title": title,
        "subject": subject,
    }


def index_book(filepath: Path, skip_tagging: bool = False) -> tuple[list[dict], dict]:
    """
    Index a single book file.
    Returns (passages, metadata).
    """
    print(f"\nIndexing: {filepath.name}")

    with open(filepath, encoding="utf-8") as f:
        content = f.read()

    book_info = extract_book_info(filepath, content)
    print(f"  Title: {book_info['title']}")
    print(f"  Subject: {book_info['subject']}")

    # Parse into passages
    raw_passages = parse_markdown(filepath)
    print(f"  Found {len(raw_passages)} passages")

    if not raw_passages:
        return [], book_info

    # Tag passages
    if skip_tagging:
        print("  Skipping tagging (--skip-tagging)")
        passages = [
            {
                "id": str(uuid.uuid4())[:8],
                "book": book_info["title"],
                "subject": book_info["subject"],
                "situation": "",
                "passage": p["text"],
                "application": "",
                "tags": [],
                "section": p.get("section", ""),
            }
            for p in raw_passages
        ]
    else:
        passages = tag_passages_batch(raw_passages, book_info)

    print(f"  Tagged {len(passages)} passages")

    # Collect all tags used
    all_tags = set()
    for p in passages:
        all_tags.update(p.get("tags", []))

    metadata = {
        **book_info,
        "passage_count": len(passages),
        "tags": sorted(all_tags),
        "indexed_at": datetime.now().isoformat(),
    }

    return passages, metadata


def save_index(passages: list[dict], books_metadata: list[dict]) -> None:
    """Save index and metadata files."""
    INDEX_FILE.parent.mkdir(parents=True, exist_ok=True)

    # Save passages index
    with open(INDEX_FILE, "w") as f:
        json.dump(
            {
                "indexed_at": datetime.now().isoformat(),
                "total_passages": len(passages),
                "passages": passages,
            },
            f,
            indent=2,
        )

    # Save metadata
    with open(METADATA_FILE, "w") as f:
        json.dump(
            {
                "indexed_at": datetime.now().isoformat(),
                "books": books_metadata,
                "total_passages": len(passages),
            },
            f,
            indent=2,
        )

    print(f"\nSaved {len(passages)} passages to {INDEX_FILE}")
    print(f"Saved {len(books_metadata)} books metadata to {METADATA_FILE}")


def main():
    """Main entry point."""
    import argparse

    parser = argparse.ArgumentParser(description="Index biography books")
    parser.add_argument(
        "--skip-tagging",
        action="store_true",
        help="Skip Claude tagging (faster for testing)",
    )
    args = parser.parse_args()

    print("=" * 60)
    print("BOOK INDEXER")
    print("=" * 60)
    print(f"Looking for .md files in: {BOOKS_DIR}")

    files = find_md_files()
    if not files:
        print(f"\nNo .md files found in {BOOKS_DIR}")
        print("Add biography markdown files to this directory and run again.")
        return

    print(f"Found {len(files)} files")

    all_passages = []
    all_metadata = []

    for filepath in files:
        try:
            passages, metadata = index_book(filepath, skip_tagging=args.skip_tagging)
            all_passages.extend(passages)
            all_metadata.append(metadata)
        except Exception as e:
            print(f"  Error indexing {filepath}: {e}")

    if all_passages:
        save_index(all_passages, all_metadata)

        # Summary
        print("\n" + "=" * 60)
        print("INDEXING COMPLETE")
        print("=" * 60)
        print(f"Total books: {len(all_metadata)}")
        print(f"Total passages: {len(all_passages)}")

        # Tag distribution
        tag_counts = {}
        for p in all_passages:
            for tag in p.get("tags", []):
                tag_counts[tag] = tag_counts.get(tag, 0) + 1

        if tag_counts:
            print("\nTag distribution:")
            for tag, count in sorted(tag_counts.items(), key=lambda x: -x[1])[:10]:
                print(f"  {tag}: {count}")
    else:
        print("\nNo passages indexed")


if __name__ == "__main__":
    main()
