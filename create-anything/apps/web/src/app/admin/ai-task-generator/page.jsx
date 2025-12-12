"use client";

import { useState } from "react";

export default function AITaskGeneratorPage() {
  const [taskCount, setTaskCount] = useState(5);
  const [targetTier, setTargetTier] = useState(1);
  const [aiProvider, setAiProvider] = useState("chatgpt"); // Changed default to ChatGPT
  const [categories, setCategories] = useState([
    "social_media",
    "surveys",
    "content_review",
  ]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const availableCategories = [
    "social_media",
    "surveys",
    "content_review",
    "data_entry",
    "research",
    "testing",
    "transcription",
    "translation",
  ];

  const handleCategoryToggle = (category) => {
    if (categories.includes(category)) {
      setCategories(categories.filter((c) => c !== category));
    } else {
      setCategories([...categories, category]);
    }
  };

  const generateTasks = async () => {
    if (categories.length === 0) {
      setError("Please select at least one category");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/admin/tasks/multi-ai-generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          provider: aiProvider,
          tier: targetTier,
          count: taskCount,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Enhanced error message with details from server
        const errorMsg = data.error || `Server error: ${response.status}`;
        const errorDetails = [
          errorMsg,
          data.provider && `Provider: ${data.provider}`,
          data.details && `Details: ${data.details}`,
          data.rawResponse &&
            `Raw response preview: ${data.rawResponse.substring(0, 200)}...`,
        ]
          .filter(Boolean)
          .join("\n");

        throw new Error(errorDetails);
      }

      setResult(data);
    } catch (err) {
      console.error("Task generation error:", err);
      setError(err.message || "Unknown error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f9fafb",
        padding: "40px 20px",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "32px" }}>
          <h1
            style={{
              fontSize: "32px",
              fontWeight: "bold",
              color: "#111827",
              marginBottom: "8px",
            }}
          >
            🤖 Multi-AI Task Generator
          </h1>
          <p style={{ color: "#6b7280", fontSize: "16px" }}>
            Generate high-quality tasks using Gemini, ChatGPT, or Grok
          </p>
        </div>

        {/* Configuration Panel */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "32px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <h2
            style={{
              fontSize: "20px",
              fontWeight: "600",
              marginBottom: "24px",
              color: "#111827",
            }}
          >
            Task Generation Settings
          </h2>

          {/* AI Provider Selection - WITH STATUS INDICATORS */}
          <div style={{ marginBottom: "24px" }}>
            <label
              style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#374151",
                marginBottom: "12px",
              }}
            >
              AI Provider
            </label>
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={() => setAiProvider("gemini")}
                style={{
                  flex: 1,
                  padding: "14px 20px",
                  backgroundColor:
                    aiProvider === "gemini" ? "#3b82f6" : "white",
                  color: aiProvider === "gemini" ? "white" : "#374151",
                  border: `2px solid ${aiProvider === "gemini" ? "#3b82f6" : "#d1d5db"}`,
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  position: "relative",
                }}
              >
                <div style={{ fontSize: "24px", marginBottom: "4px" }}>🔷</div>
                Gemini
                <div
                  style={{
                    fontSize: "11px",
                    fontWeight: "400",
                    marginTop: "4px",
                  }}
                >
                  Google AI
                </div>
                <div
                  style={{
                    fontSize: "10px",
                    marginTop: "4px",
                    color: aiProvider === "gemini" ? "#dbeafe" : "#f59e0b",
                  }}
                >
                  ⚠️ May need setup
                </div>
              </button>

              <button
                onClick={() => setAiProvider("chatgpt")}
                style={{
                  flex: 1,
                  padding: "14px 20px",
                  backgroundColor:
                    aiProvider === "chatgpt" ? "#10b981" : "white",
                  color: aiProvider === "chatgpt" ? "white" : "#374151",
                  border: `2px solid ${aiProvider === "chatgpt" ? "#10b981" : "#d1d5db"}`,
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                <div style={{ fontSize: "24px", marginBottom: "4px" }}>🟢</div>
                ChatGPT
                <div
                  style={{
                    fontSize: "11px",
                    fontWeight: "400",
                    marginTop: "4px",
                  }}
                >
                  OpenAI GPT-4
                </div>
                <div
                  style={{
                    fontSize: "10px",
                    marginTop: "4px",
                    color: aiProvider === "chatgpt" ? "#d1fae5" : "#10b981",
                  }}
                >
                  ✅ Recommended
                </div>
              </button>

              <button
                onClick={() => setAiProvider("grok")}
                style={{
                  flex: 1,
                  padding: "14px 20px",
                  backgroundColor:
                    aiProvider === "grok" ? "#8b5cf6" : "#f3f4f6",
                  color: aiProvider === "grok" ? "white" : "#9ca3af",
                  border: `2px solid ${aiProvider === "grok" ? "#8b5cf6" : "#e5e7eb"}`,
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "not-allowed",
                  transition: "all 0.2s",
                  opacity: 0.6,
                }}
                disabled
              >
                <div style={{ fontSize: "24px", marginBottom: "4px" }}>🟣</div>
                Grok
                <div
                  style={{
                    fontSize: "11px",
                    fontWeight: "400",
                    marginTop: "4px",
                  }}
                >
                  xAI Grok 4
                </div>
                <div
                  style={{
                    fontSize: "10px",
                    marginTop: "4px",
                  }}
                >
                  🔒 Not Available
                </div>
              </button>
            </div>
            <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "8px" }}>
              💡 ChatGPT (GPT-4) is ready to use with your OpenAI API key
            </p>
          </div>

          {/* Task Count */}
          <div style={{ marginBottom: "24px" }}>
            <label
              style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#374151",
                marginBottom: "8px",
              }}
            >
              Number of Tasks
            </label>
            <input
              type="number"
              value={taskCount}
              onChange={(e) => setTaskCount(parseInt(e.target.value))}
              min="1"
              max="20"
              style={{
                width: "100%",
                maxWidth: "200px",
                padding: "10px 14px",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                fontSize: "14px",
              }}
            />
            <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
              Generate 1-20 tasks per batch
            </p>
          </div>

          {/* Target Tier */}
          <div style={{ marginBottom: "24px" }}>
            <label
              style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#374151",
                marginBottom: "12px",
              }}
            >
              Target Tier
            </label>
            <div style={{ display: "flex", gap: "12px" }}>
              {[1, 2, 3].map((tier) => (
                <button
                  key={tier}
                  onClick={() => setTargetTier(tier)}
                  style={{
                    padding: "12px 24px",
                    backgroundColor: targetTier === tier ? "#2563eb" : "white",
                    color: targetTier === tier ? "white" : "#374151",
                    border: `2px solid ${targetTier === tier ? "#2563eb" : "#d1d5db"}`,
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  Tier {tier}
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "400",
                      marginTop: "4px",
                    }}
                  >
                    {tier === 1
                      ? "3 KES/min"
                      : tier === 2
                        ? "9 KES/min"
                        : "18 KES/min"}
                  </div>
                </button>
              ))}
            </div>
            <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "8px" }}>
              Tasks will be optimized for this tier's minimum EPR
            </p>
          </div>

          {/* Categories */}
          <div style={{ marginBottom: "24px" }}>
            <label
              style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#374151",
                marginBottom: "12px",
              }}
            >
              Task Categories
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
                gap: "12px",
              }}
            >
              {availableCategories.map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryToggle(category)}
                  style={{
                    padding: "10px 16px",
                    backgroundColor: categories.includes(category)
                      ? "#10b981"
                      : "white",
                    color: categories.includes(category) ? "white" : "#374151",
                    border: `1px solid ${categories.includes(category) ? "#10b981" : "#d1d5db"}`,
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    textTransform: "capitalize",
                  }}
                >
                  {categories.includes(category) ? "✓ " : ""}
                  {category.replace("_", " ")}
                </button>
              ))}
            </div>
            <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "8px" }}>
              Selected: {categories.length}{" "}
              {categories.length === 1 ? "category" : "categories"}
            </p>
          </div>

          {/* Generate Button */}
          <button
            onClick={generateTasks}
            disabled={loading || categories.length === 0}
            style={{
              width: "100%",
              padding: "14px",
              backgroundColor:
                loading || categories.length === 0 ? "#d1d5db" : "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor:
                loading || categories.length === 0 ? "not-allowed" : "pointer",
              transition: "background-color 0.2s",
            }}
          >
            {loading
              ? `🤖 Generating with ${aiProvider.toUpperCase()}...`
              : "🚀 Generate Tasks"}
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div
            style={{
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "12px",
              padding: "20px",
              marginBottom: "24px",
            }}
          >
            <h3
              style={{
                fontSize: "16px",
                fontWeight: "600",
                color: "#dc2626",
                marginBottom: "8px",
              }}
            >
              ❌ Error
            </h3>
            <pre
              style={{
                color: "#991b1b",
                fontSize: "13px",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                fontFamily: "monospace",
                backgroundColor: "#fff1f2",
                padding: "12px",
                borderRadius: "6px",
                maxHeight: "300px",
                overflow: "auto",
              }}
            >
              {error}
            </pre>
            <p
              style={{ fontSize: "12px", color: "#dc2626", marginTop: "12px" }}
            >
              💡 Tip: Check the browser console (F12) for detailed logs
            </p>
          </div>
        )}

        {/* Results Display */}
        {result && (
          <div>
            {/* Success Banner */}
            <div
              style={{
                backgroundColor: "#ecfdf5",
                border: "1px solid #10b981",
                borderRadius: "12px",
                padding: "20px",
                marginBottom: "24px",
              }}
            >
              <h3
                style={{
                  fontSize: "18px",
                  fontWeight: "600",
                  color: "#065f46",
                  marginBottom: "8px",
                }}
              >
                ✅ {result.message}
              </h3>
              <p
                style={{
                  color: "#047857",
                  fontSize: "14px",
                  marginBottom: "12px",
                }}
              >
                {result.tasks.length} tasks generated using {result.provider} (
                {result.model})
              </p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    backgroundColor: "white",
                    padding: "12px",
                    borderRadius: "8px",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>
                    Provider
                  </div>
                  <div
                    style={{
                      fontSize: "18px",
                      fontWeight: "600",
                      color: "#111827",
                    }}
                  >
                    {result.provider}
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: "white",
                    padding: "12px",
                    borderRadius: "8px",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>
                    Response Time
                  </div>
                  <div
                    style={{
                      fontSize: "18px",
                      fontWeight: "600",
                      color: "#111827",
                    }}
                  >
                    {result.metrics.responseTime}ms
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: "white",
                    padding: "12px",
                    borderRadius: "8px",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>
                    Quality Score
                  </div>
                  <div
                    style={{
                      fontSize: "18px",
                      fontWeight: "600",
                      color: "#111827",
                    }}
                  >
                    {result.metrics.qualityScore}%
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: "white",
                    padding: "12px",
                    borderRadius: "8px",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>
                    EPR Compliance
                  </div>
                  <div
                    style={{
                      fontSize: "18px",
                      fontWeight: "600",
                      color: "#111827",
                    }}
                  >
                    {result.metrics.eprComplianceRate}%
                  </div>
                </div>
              </div>
            </div>

            {/* Generated Tasks */}
            <div
              style={{
                backgroundColor: "white",
                borderRadius: "12px",
                padding: "32px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              <h3
                style={{
                  fontSize: "20px",
                  fontWeight: "600",
                  marginBottom: "20px",
                  color: "#111827",
                }}
              >
                Generated Tasks ({result.tasks.length})
              </h3>
              <div style={{ display: "grid", gap: "16px" }}>
                {result.tasks.map((task, idx) => (
                  <div
                    key={task.id}
                    style={{
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      padding: "20px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "start",
                        marginBottom: "12px",
                      }}
                    >
                      <h4
                        style={{
                          fontSize: "16px",
                          fontWeight: "600",
                          color: "#111827",
                          flex: 1,
                        }}
                      >
                        {idx + 1}. {task.title}
                      </h4>
                      <div
                        style={{ display: "flex", gap: "8px", flexShrink: 0 }}
                      >
                        <span
                          style={{
                            padding: "4px 10px",
                            backgroundColor: "#dbeafe",
                            color: "#1e40af",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: "600",
                          }}
                        >
                          KES {task.rewardAmount}
                        </span>
                        <span
                          style={{
                            padding: "4px 10px",
                            backgroundColor: "#dcfce7",
                            color: "#166534",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: "600",
                          }}
                        >
                          {task.effectivePayoutRate.toFixed(1)} KES/min
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "12px",
                        fontSize: "12px",
                        color: "#6b7280",
                      }}
                    >
                      <span>⏱️ {task.estimatedMinutes} min</span>
                      <span>•</span>
                      <span>📊 Tier {task.taskTier}</span>
                      <span>•</span>
                      <span>🆔 #{task.id}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
