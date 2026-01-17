#!/usr/bin/env python3
"""
Filter and score content by technical layers.
Works with any content type: papers, curated items, etc.

Active Layers:
1. AI/ML Fundamentals
2. Robotics & Embodied Systems
"""

import re
from typing import TypedDict

# Layer order (for display)
LAYER_ORDER = [
    "ai_ml",
    "robotics",
    "systems_engineering",
    "software_leverage",
    "energy_power",
    "manufacturing",
]

# Scoring thresholds
CRITICAL_THRESHOLD = 12
NOTABLE_THRESHOLD = 4

# Keyword weights
CRITICAL_WEIGHT = 3
HIGH_WEIGHT = 2
MEDIUM_WEIGHT = 1

# Lab boost scoring - papers from key AI labs get priority
KEY_LABS = {
    "anthropic": 10,
    "openai": 10,
    "deepmind": 10,
    "google brain": 10,
    "google research": 10,
    "meta ai": 5,
    "fair": 5,  # Facebook AI Research
    "microsoft research": 5,
}

# Source boost - curated papers are community-validated
SOURCE_BOOST = {
    "curated": 5,  # HF Daily, Papers With Code
}


class LayerKeywords(TypedDict):
    critical: list[str]
    high: list[str]
    medium: list[str]


# 6 Technical Layers - keyword definitions
LAYERS: dict[str, LayerKeywords] = {
    "ai_ml": {
        "critical": [
            "transformer",
            "attention mechanism",
            "emergent",
            "multimodal",
            "foundation model",
            "scaling law",
            "in-context learning",
            "large language model",
            "llm",
            "vision-language",
        ],
        "high": [
            "reinforcement learning",
            "self-supervised",
            "synthetic data",
            "reasoning",
            "chain-of-thought",
            "distillation",
            "diffusion",
            "generative",
            "contrastive",
            "representation learning",
        ],
        "medium": [
            "neural",
            "learning",
            "pretrain",
            "finetune",
            "benchmark",
            "deep learning",
            "training",
        ],
    },
    "robotics": {
        "critical": [
            "robot",
            "manipulation",
            "grasping",
            "dexterous",
            "humanoid",
            "locomotion",
            "embodied",
            "sim-to-real",
            "sim2real",
            "rt-x",
            "mobile robot",
            "legged",
            "quadruped",
        ],
        "high": [
            "control",
            "planning",
            "navigation",
            "perception",
            "slam",
            "imitation learning",
            "teleoperation",
            "end-to-end",
            "visuomotor",
            "tactile",
            "force control",
        ],
        "medium": [
            "sensor",
            "actuator",
            "motor",
            "joint",
            "pose estimation",
            "kinematics",
            "dynamics",
        ],
    },
    "systems_engineering": {
        "critical": [
            "distributed system",
            "real-time",
            "edge computing",
            "reliability",
            "fault-tolerant",
            "low latency",
        ],
        "high": [
            "latency",
            "throughput",
            "embedded",
            "thermal",
            "power management",
            "optimization",
            "inference",
            "deployment",
        ],
        "medium": [
            "system",
            "architecture",
            "pipeline",
            "integration",
            "efficiency",
            "resource",
        ],
    },
    "software_leverage": {
        "critical": [
            "code generation",
            "ai agent",
            "tool use",
            "autonomous agent",
            "software agent",
            "coding assistant",
        ],
        "high": [
            "debugging",
            "program synthesis",
            "software engineering",
            "code completion",
            "automated testing",
        ],
        "medium": [
            "api",
            "interface",
            "infrastructure",
            "automation",
        ],
    },
    "energy_power": {
        "critical": [
            "battery",
            "energy storage",
            "power electronics",
            "grid",
            "solid state battery",
        ],
        "high": [
            "efficiency",
            "charging",
            "renewable",
            "solar",
            "thermal management",
            "power consumption",
        ],
        "medium": [
            "power",
            "sustainable",
            "energy efficient",
        ],
    },
    "manufacturing": {
        "critical": [
            "manufacturing",
            "assembly",
            "factory automation",
            "production line",
            "industrial robot",
        ],
        "high": [
            "production",
            "quality control",
            "supply chain",
            "scale",
            "fabrication",
            "additive manufacturing",
            "3d printing",
        ],
        "medium": [
            "process",
            "industrial",
            "inspection",
        ],
    },
}


class ScoredItem(TypedDict):
    """Generic scored item from any source."""
    id: str
    source: str
    title: str
    url: str
    text: str
    score: int
    layers: list[str]
    matched_keywords: list[str]
    metadata: dict


def get_lab_boost(item: dict) -> tuple[int, str | None]:
    """
    Check if item is from a key AI lab.

    Returns (boost_score, lab_name) tuple.
    """
    # Combine all text sources for matching
    text = f"{item.get('title', '')} {item.get('text', '')}".lower()
    url = item.get("url", "").lower()

    # Check authors if available
    metadata = item.get("metadata", {})
    authors = metadata.get("authors", [])
    if isinstance(authors, list):
        authors_text = " ".join(str(a) for a in authors).lower()
    else:
        authors_text = str(authors).lower()

    # Check publication field for blog posts
    publication = metadata.get("publication", "").lower()

    # Combine all searchable text
    search_text = f"{text} {url} {authors_text} {publication}"

    for lab, boost in KEY_LABS.items():
        if lab in search_text:
            return boost, lab

    return 0, None


def score_content(item: dict) -> ScoredItem:
    """
    Score any content item against all 6 layers.
    Works with papers, HN posts, blog posts, etc.

    Expected item format:
        id: unique identifier
        source: "arxiv" | "hackernews" | "blog" | "github" | "reddit"
        title: item title
        url: link
        text: searchable text (abstract, description, etc.)
        metadata: source-specific fields (authors, points, stars, etc.)

    Returns item with score, matched layers, and keywords.
    """
    # Combine title and text for scoring
    search_text = f"{item.get('title', '')} {item.get('text', '')}".lower()

    total_score = 0
    matched_layers: set[str] = set()
    matched_keywords: set[str] = set()

    # Check layer hints (from blog feeds)
    layer_hints = item.get("layer_hints", [])

    for layer_name, keywords in LAYERS.items():
        layer_score = 0

        # Boost if layer is hinted
        if layer_name in layer_hints:
            layer_score += 2

        # Check critical keywords (weight 3)
        for keyword in keywords["critical"]:
            if re.search(r"\b" + re.escape(keyword.lower()) + r"\b", search_text):
                layer_score += CRITICAL_WEIGHT
                matched_keywords.add(keyword)

        # Check high keywords (weight 2)
        for keyword in keywords["high"]:
            if re.search(r"\b" + re.escape(keyword.lower()) + r"\b", search_text):
                layer_score += HIGH_WEIGHT
                matched_keywords.add(keyword)

        # Check medium keywords (weight 1)
        for keyword in keywords["medium"]:
            if re.search(r"\b" + re.escape(keyword.lower()) + r"\b", search_text):
                layer_score += MEDIUM_WEIGHT
                matched_keywords.add(keyword)

        if layer_score > 0:
            matched_layers.add(layer_name)

        total_score += layer_score

    # Apply lab boost for key AI labs
    lab_boost, lab_name = get_lab_boost(item)
    total_score += lab_boost

    # Apply source boost for curated content
    source = item.get("source", "")
    source_boost = SOURCE_BOOST.get(source, 0)
    total_score += source_boost

    result = {
        "id": item.get("id", ""),
        "source": item.get("source", "unknown"),
        "title": item.get("title", ""),
        "url": item.get("url", ""),
        "text": item.get("text", ""),
        "score": total_score,
        "layers": sorted(matched_layers),
        "matched_keywords": sorted(matched_keywords),
        "metadata": item.get("metadata", {}),
        "lab_boost": lab_name,  # Track which lab provided the boost
    }
    # Pass through published_at if present
    if item.get("published_at"):
        result["published_at"] = item["published_at"]
    return result


