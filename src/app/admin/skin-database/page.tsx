"use client";

import * as React from "react";
import {
  INGREDIENT_EVIDENCE,
  CONDITION_TREATMENTS,
  getIngredientById,
} from "@/lib/skin/evidence-database";
import { PRODUCTS } from "@/lib/skin/product-database";
import type { PendingPaper } from "@/lib/skin/pubmed-search";

type TabId = "overview" | "evidence" | "products" | "research";

interface ValidationResult {
  status: "idle" | "running" | "complete";
  totalLinks: number;
  validLinks: number;
  invalidLinks: string[];
  timestamp?: Date;
}

export default function AdminSkinDatabase() {
  const [activeTab, setActiveTab] = React.useState<TabId>("overview");
  const [validation, setValidation] = React.useState<ValidationResult>({
    status: "idle",
    totalLinks: 0,
    validLinks: 0,
    invalidLinks: [],
  });
  const [productSearch, setProductSearch] = React.useState("");
  const [conditionFilter, setConditionFilter] = React.useState<string>("all");
  const [expandedConditions, setExpandedConditions] = React.useState<
    Set<string>
  >(new Set());

  // Research discovery state
  const [pendingPapers, setPendingPapers] = React.useState<PendingPaper[]>([]);
  const [discoveryStatus, setDiscoveryStatus] = React.useState<
    "idle" | "discovering" | "loading"
  >("idle");
  const [discoveryResult, setDiscoveryResult] = React.useState<{
    discovered: number;
    newPapers: number;
  } | null>(null);
  const [expandedPapers, setExpandedPapers] = React.useState<Set<string>>(
    new Set(),
  );
  const [approvalModal, setApprovalModal] = React.useState<{
    paper: PendingPaper;
    ingredientId: string;
  } | null>(null);
  const [actionStatus, setActionStatus] = React.useState<{
    pmid: string;
    action: "approving" | "rejecting";
  } | null>(null);

  // Load pending papers on mount
  React.useEffect(() => {
    loadPendingPapers();
  }, []);

  const loadPendingPapers = async () => {
    try {
      setDiscoveryStatus("loading");
      const res = await fetch("/api/admin/pending-papers");
      const data = await res.json();
      if (data.success) {
        setPendingPapers(data.papers);
      }
    } catch (error) {
      console.error("Failed to load pending papers:", error);
    } finally {
      setDiscoveryStatus("idle");
    }
  };

  const runDiscovery = async (daysBack: number = 365) => {
    try {
      setDiscoveryStatus("discovering");
      setDiscoveryResult(null);
      const res = await fetch("/api/admin/discover-papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ daysBack, maxPerQuery: 10 }),
      });
      const data = await res.json();
      if (data.success) {
        setDiscoveryResult({
          discovered: data.discovered,
          newPapers: data.newPapers,
        });
        await loadPendingPapers();
      }
    } catch (error) {
      console.error("Discovery failed:", error);
    } finally {
      setDiscoveryStatus("idle");
    }
  };

  const approvePaper = async (pmid: string, ingredientId: string) => {
    try {
      setActionStatus({ pmid, action: "approving" });
      const res = await fetch("/api/admin/pending-papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pmid, action: "approve", ingredientId }),
      });
      const data = await res.json();
      if (data.success) {
        setPendingPapers((prev) => prev.filter((p) => p.pmid !== pmid));
        setApprovalModal(null);
      }
    } catch (error) {
      console.error("Approval failed:", error);
    } finally {
      setActionStatus(null);
    }
  };

  const rejectPaper = async (pmid: string) => {
    try {
      setActionStatus({ pmid, action: "rejecting" });
      const res = await fetch("/api/admin/pending-papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pmid, action: "reject" }),
      });
      const data = await res.json();
      if (data.success) {
        setPendingPapers((prev) => prev.filter((p) => p.pmid !== pmid));
      }
    } catch (error) {
      console.error("Rejection failed:", error);
    } finally {
      setActionStatus(null);
    }
  };

  const togglePaperExpand = (pmid: string) => {
    setExpandedPapers((prev) => {
      const next = new Set(prev);
      if (next.has(pmid)) {
        next.delete(pmid);
      } else {
        next.add(pmid);
      }
      return next;
    });
  };

  // Run validation check on PubMed links
  const runValidation = async () => {
    setValidation((prev) => ({ ...prev, status: "running" }));

    const allLinks: string[] = [];
    const invalidLinks: string[] = [];

    // Collect all PubMed URLs from evidence database
    INGREDIENT_EVIDENCE.forEach((evidence) => {
      evidence.citations.forEach((citation) => {
        if (citation.url) {
          allLinks.push(citation.url);
        }
      });
    });

    // Simulate validation - check URL format
    let validCount = 0;
    for (const url of allLinks) {
      try {
        const urlObj = new URL(url);
        if (
          urlObj.hostname.includes("pubmed") ||
          urlObj.hostname.includes("nih.gov")
        ) {
          validCount++;
        } else {
          invalidLinks.push(url);
        }
      } catch {
        invalidLinks.push(url);
      }
    }

    setValidation({
      status: "complete",
      totalLinks: allLinks.length,
      validLinks: validCount,
      invalidLinks,
      timestamp: new Date(),
    });
  };

  // Get stats
  const stats = React.useMemo(() => {
    const ingredients = INGREDIENT_EVIDENCE.length;
    const conditions = CONDITION_TREATMENTS.length;
    const products = PRODUCTS.length;
    const brands = new Set(PRODUCTS.map((p) => p.brand)).size;
    const citations = INGREDIENT_EVIDENCE.reduce(
      (sum, e) => sum + e.citations.length,
      0,
    );

    return { ingredients, conditions, products, brands, citations };
  }, []);

  // Pre-compute lowercase values for search optimization (computed once)
  const productsWithSearchIndex = React.useMemo(
    () =>
      PRODUCTS.map((p) => ({
        product: p,
        searchIndex: [
          p.name.toLowerCase(),
          p.brand.toLowerCase(),
          ...p.activeIngredients.map((ai) => ai.ingredient.toLowerCase()),
        ].join(" "),
      })),
    [],
  );

  // Filter products using pre-computed search index
  const filteredProducts = React.useMemo(() => {
    let result = productsWithSearchIndex;

    if (productSearch) {
      const search = productSearch.toLowerCase();
      result = result.filter((p) => p.searchIndex.includes(search));
    }

    if (conditionFilter !== "all") {
      result = result.filter((p) =>
        p.product.targetConditions.includes(conditionFilter as any),
      );
    }

    return result.map((p) => p.product);
  }, [productSearch, conditionFilter, productsWithSearchIndex]);

  // Toggle condition expansion
  const toggleCondition = (condition: string) => {
    setExpandedConditions((prev) => {
      const next = new Set(prev);
      if (next.has(condition)) {
        next.delete(condition);
      } else {
        next.add(condition);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* Header */}
      <header className="bg-white border-b border-[#eaeaea] px-6 py-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-semibold text-black">
            Skin Database Admin
          </h1>
          <p className="text-sm text-[#666] mt-1">
            Manage evidence database and product catalog
          </p>
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-[#eaeaea] bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <nav className="flex gap-6">
            {(["overview", "evidence", "products", "research"] as TabId[]).map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab
                      ? "border-black text-black"
                      : "border-transparent text-[#666] hover:text-black"
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ),
            )}
          </nav>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <StatCard label="Ingredients" value={stats.ingredients} />
              <StatCard label="Conditions" value={stats.conditions} />
              <StatCard label="Products" value={stats.products} />
              <StatCard label="Brands" value={stats.brands} />
              <StatCard label="Citations" value={stats.citations} />
            </div>

            {/* Health Check */}
            <div className="bg-white rounded-lg border border-[#eaeaea] p-6">
              <h2 className="text-lg font-medium text-black mb-4">
                Health Check
              </h2>
              <div className="flex items-center gap-4">
                <button
                  onClick={runValidation}
                  disabled={validation.status === "running"}
                  className="px-4 py-2 bg-black text-white text-sm font-medium rounded-lg hover:bg-[#333] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {validation.status === "running"
                    ? "Validating..."
                    : "Run Validation"}
                </button>

                {validation.status === "complete" && (
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-green-600">
                      {validation.validLinks} valid links
                    </span>
                    {validation.invalidLinks.length > 0 && (
                      <span className="text-red-600">
                        {validation.invalidLinks.length} invalid
                      </span>
                    )}
                    <span className="text-[#666]">
                      Last run: {validation.timestamp?.toLocaleTimeString()}
                    </span>
                  </div>
                )}
              </div>

              {validation.invalidLinks.length > 0 && (
                <div className="mt-4 p-4 bg-red-50 rounded-lg">
                  <p className="text-sm font-medium text-red-800 mb-2">
                    Invalid Links:
                  </p>
                  <ul className="text-sm text-red-600 space-y-1">
                    {validation.invalidLinks.map((url, i) => (
                      <li key={i} className="font-mono text-xs">
                        {url}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Database Info */}
            <div className="bg-white rounded-lg border border-[#eaeaea] p-6">
              <h2 className="text-lg font-medium text-black mb-4">
                Database Info
              </h2>
              <p className="text-sm text-[#666] mb-4">
                This database is managed via TypeScript files. Major changes
                should be done via Claude Code for research and validation.
              </p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium text-black">Evidence Database</p>
                  <p className="text-[#666]">
                    src/lib/skin/evidence-database.ts
                  </p>
                </div>
                <div>
                  <p className="font-medium text-black">Product Database</p>
                  <p className="text-[#666]">
                    src/lib/skin/product-database.ts
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "evidence" && (
          <div className="space-y-4">
            <h2 className="text-lg font-medium text-black">
              Evidence by Condition
            </h2>
            <p className="text-sm text-[#666]">
              Click a condition to expand and view ingredients with evidence.
            </p>

            {CONDITION_TREATMENTS.map((treatment) => {
              const allIngredientIds = [
                ...treatment.primaryIngredients,
                ...treatment.secondaryIngredients,
              ];

              return (
                <div
                  key={treatment.condition}
                  className="bg-white rounded-lg border border-[#eaeaea] overflow-hidden"
                >
                  <button
                    onClick={() => toggleCondition(treatment.condition)}
                    className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#fafafa] transition-colors"
                  >
                    <div>
                      <span className="font-medium text-black capitalize">
                        {treatment.condition}
                      </span>
                      <span className="ml-2 text-sm text-[#666]">
                        ({allIngredientIds.length} ingredients)
                      </span>
                    </div>
                    <span className="text-[#666]">
                      {expandedConditions.has(treatment.condition) ? "−" : "+"}
                    </span>
                  </button>

                  {expandedConditions.has(treatment.condition) && (
                    <div className="border-t border-[#eaeaea] divide-y divide-[#eaeaea]">
                      {allIngredientIds.map((ingredientId) => {
                        const evidence = getIngredientById(ingredientId);
                        if (!evidence) return null;

                        return (
                          <div key={ingredientId} className="px-4 py-3">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-black">
                                {evidence.ingredient}
                              </span>
                              <span
                                className={`text-xs px-2 py-0.5 rounded ${
                                  evidence.evidenceLevel === "strong"
                                    ? "bg-green-100 text-green-700"
                                    : evidence.evidenceLevel === "moderate"
                                      ? "bg-yellow-100 text-yellow-700"
                                      : "bg-blue-100 text-blue-700"
                                }`}
                              >
                                {evidence.evidenceLevel}
                              </span>
                            </div>
                            <p className="text-sm text-[#666] mt-1">
                              {evidence.concentrationRange} ·{" "}
                              {evidence.mechanism.slice(0, 100)}...
                            </p>
                            <div className="mt-2 text-xs text-[#888]">
                              {evidence.citations.length} citation(s)
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "products" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                placeholder="Search products or ingredients..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="flex-1 px-4 py-2 border border-[#eaeaea] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black/10"
              />
              <select
                value={conditionFilter}
                onChange={(e) => setConditionFilter(e.target.value)}
                className="px-4 py-2 border border-[#eaeaea] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black/10"
              >
                <option value="all">All Conditions</option>
                {CONDITION_TREATMENTS.map((t) => (
                  <option key={t.condition} value={t.condition}>
                    {t.condition}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-sm text-[#666]">
              Showing {filteredProducts.length} of {PRODUCTS.length} products
            </p>

            <div className="bg-white rounded-lg border border-[#eaeaea] divide-y divide-[#eaeaea]">
              {filteredProducts.slice(0, 20).map((product) => (
                <div key={product.id} className="px-4 py-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium text-black">
                        {product.name}
                      </span>
                      <span className="ml-2 text-sm text-[#666]">
                        {product.brand}
                      </span>
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded ${
                        product.priceRange === "budget"
                          ? "bg-green-100 text-green-700"
                          : product.priceRange === "mid"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-purple-100 text-purple-700"
                      }`}
                    >
                      {product.priceRange}
                    </span>
                  </div>
                  <p className="text-sm text-[#666] mt-1">
                    {product.activeIngredients
                      .map((ai) => `${ai.ingredient} ${ai.concentration}`)
                      .join(", ")}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {product.targetConditions.map((condition) => (
                      <span
                        key={condition}
                        className="text-xs px-2 py-0.5 bg-[#f5f5f5] text-[#666] rounded"
                      >
                        {condition}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {filteredProducts.length > 20 && (
              <p className="text-sm text-[#666] text-center">
                Showing first 20 results. Refine your search to see more.
              </p>
            )}
          </div>
        )}

        {activeTab === "research" && (
          <div className="space-y-6">
            {/* Header with actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-medium text-black">
                  Pending Research Papers
                </h2>
                <p className="text-sm text-[#666]">
                  {pendingPapers.length} papers awaiting review
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => runDiscovery(30)}
                  disabled={discoveryStatus === "discovering"}
                  className="px-4 py-2 border border-[#eaeaea] text-sm font-medium rounded-lg hover:bg-[#fafafa] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Recent (30 days)
                </button>
                <button
                  onClick={() => runDiscovery(365)}
                  disabled={discoveryStatus === "discovering"}
                  className="px-4 py-2 bg-black text-white text-sm font-medium rounded-lg hover:bg-[#333] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {discoveryStatus === "discovering"
                    ? "Discovering..."
                    : "Bulk Import (1 year)"}
                </button>
              </div>
            </div>

            {/* Discovery result banner */}
            {discoveryResult && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800">
                  Discovery complete: Found {discoveryResult.discovered} papers,{" "}
                  {discoveryResult.newPapers} new papers added to queue.
                </p>
              </div>
            )}

            {/* Loading state */}
            {discoveryStatus === "loading" && (
              <div className="text-center py-8 text-[#666]">
                Loading pending papers...
              </div>
            )}

            {/* Empty state */}
            {discoveryStatus === "idle" && pendingPapers.length === 0 && (
              <div className="bg-white rounded-lg border border-[#eaeaea] p-8 text-center">
                <p className="text-[#666] mb-4">
                  No papers pending review. Run discovery to find new research.
                </p>
                <button
                  onClick={() => runDiscovery(365)}
                  className="px-4 py-2 bg-black text-white text-sm font-medium rounded-lg hover:bg-[#333] transition-colors"
                >
                  Run Bulk Import
                </button>
              </div>
            )}

            {/* Paper list */}
            {pendingPapers.length > 0 && (
              <div className="space-y-3">
                {pendingPapers.map((paper) => (
                  <div
                    key={paper.pmid}
                    className="bg-white rounded-lg border border-[#eaeaea] overflow-hidden"
                  >
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <a
                            href={`https://pubmed.ncbi.nlm.nih.gov/${paper.pmid}/`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-black hover:underline line-clamp-2"
                          >
                            {paper.title}
                          </a>
                          <div className="flex flex-wrap items-center gap-2 mt-2 text-sm text-[#666]">
                            <span>{paper.journal}</span>
                            <span>·</span>
                            <span>{paper.year}</span>
                            {paper.authors.length > 0 && (
                              <>
                                <span>·</span>
                                <span>
                                  {paper.authors.slice(0, 2).join(", ")}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span
                            className={`text-xs px-2 py-1 rounded font-medium ${
                              paper.relevanceScore >= 50
                                ? "bg-green-100 text-green-700"
                                : paper.relevanceScore >= 30
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            Score: {paper.relevanceScore}
                          </span>
                          <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded capitalize">
                            {paper.condition}
                          </span>
                        </div>
                      </div>

                      {/* Publication types */}
                      {paper.publicationTypes.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {paper.publicationTypes.slice(0, 3).map((type, i) => (
                            <span
                              key={i}
                              className="text-xs px-2 py-0.5 bg-[#f5f5f5] text-[#666] rounded"
                            >
                              {type}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Suggested ingredient */}
                      {paper.suggestedIngredient && (
                        <div className="mt-2 text-xs text-[#888]">
                          Suggested: {paper.suggestedIngredient}
                        </div>
                      )}

                      {/* Abstract toggle */}
                      {paper.abstract && (
                        <button
                          onClick={() => togglePaperExpand(paper.pmid)}
                          className="mt-2 text-xs text-[#666] hover:text-black"
                        >
                          {expandedPapers.has(paper.pmid)
                            ? "Hide abstract"
                            : "Show abstract"}
                        </button>
                      )}

                      {/* Expanded abstract */}
                      {expandedPapers.has(paper.pmid) && paper.abstract && (
                        <p className="mt-2 text-sm text-[#666] bg-[#fafafa] p-3 rounded">
                          {paper.abstract}
                        </p>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() =>
                            setApprovalModal({
                              paper,
                              ingredientId: paper.suggestedIngredient || "",
                            })
                          }
                          disabled={actionStatus?.pmid === paper.pmid}
                          className="px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700 disabled:opacity-50 transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => rejectPaper(paper.pmid)}
                          disabled={actionStatus?.pmid === paper.pmid}
                          className="px-3 py-1.5 border border-red-300 text-red-600 text-sm font-medium rounded hover:bg-red-50 disabled:opacity-50 transition-colors"
                        >
                          {actionStatus?.pmid === paper.pmid &&
                          actionStatus.action === "rejecting"
                            ? "Rejecting..."
                            : "Reject"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Approval Modal */}
        {approvalModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-lg font-medium text-black mb-4">
                Approve Citation
              </h3>
              <p className="text-sm text-[#666] mb-4 line-clamp-2">
                {approvalModal.paper.title}
              </p>
              <div className="mb-4">
                <label className="block text-sm font-medium text-black mb-2">
                  Select Ingredient
                </label>
                <select
                  value={approvalModal.ingredientId}
                  onChange={(e) =>
                    setApprovalModal({
                      ...approvalModal,
                      ingredientId: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-[#eaeaea] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black/10"
                >
                  <option value="">Choose ingredient...</option>
                  {INGREDIENT_EVIDENCE.map((evidence) => (
                    <option key={evidence.id} value={evidence.id}>
                      {evidence.ingredient}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setApprovalModal(null)}
                  className="px-4 py-2 border border-[#eaeaea] text-sm font-medium rounded-lg hover:bg-[#fafafa] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    approvePaper(
                      approvalModal.paper.pmid,
                      approvalModal.ingredientId,
                    )
                  }
                  disabled={
                    !approvalModal.ingredientId ||
                    actionStatus?.action === "approving"
                  }
                  className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {actionStatus?.action === "approving"
                    ? "Approving..."
                    : "Approve"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white rounded-lg border border-[#eaeaea] p-4">
      <p className="text-2xl font-semibold text-black">{value}</p>
      <p className="text-sm text-[#666]">{label}</p>
    </div>
  );
}
