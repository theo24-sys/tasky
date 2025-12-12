"use client";

import { useState } from "react";
import { CheckCircle, XCircle, Loader } from "lucide-react";

export default function SetupGeminiPage() {
  const [apiKey, setApiKey] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const testGeminiAPI = async () => {
    if (!apiKey || apiKey.length < 20) {
      setTestResult({
        success: false,
        message: "Please enter a valid Gemini API key",
      });
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      // Test the API key using v1 API with gemini-1.5-flash model
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: "Say 'Hello from Gemini!' if you can hear me.",
                  },
                ],
              },
            ],
          }),
        },
      );

      if (response.ok) {
        const data = await response.json();
        const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

        setTestResult({
          success: true,
          message: `✅ API Key Works! Response: "${aiResponse}"`,
          fullResponse: data,
        });
      } else {
        const errorData = await response.json();
        setTestResult({
          success: false,
          message: `❌ API Key Error: ${response.statusText}`,
          error: JSON.stringify(errorData, null, 2),
        });
      }
    } catch (error) {
      setTestResult({
        success: false,
        message: `❌ Connection Error: ${error.message}`,
      });
    } finally {
      setTesting(false);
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
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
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
            🔑 Gemini API Setup
          </h1>
          <p style={{ color: "#6b7280", fontSize: "16px" }}>
            Configure Google Gemini for AI-powered task generation
          </p>
        </div>

        {/* Instructions Card */}
        <div
          style={{
            backgroundColor: "#dbeafe",
            border: "1px solid #3b82f6",
            borderRadius: "12px",
            padding: "24px",
            marginBottom: "24px",
          }}
        >
          <h3
            style={{
              fontSize: "18px",
              fontWeight: "600",
              color: "#1e40af",
              marginBottom: "12px",
            }}
          >
            📋 How to Add Your API Key
          </h3>
          <ol
            style={{
              color: "#1e40af",
              fontSize: "14px",
              lineHeight: "1.8",
              marginLeft: "20px",
            }}
          >
            <li>Copy your API key from the input below after testing</li>
            <li>
              Go to your project settings (look for the ⚙️ icon in the sidebar)
            </li>
            <li>Click on "Environment Variables" or "Secrets"</li>
            <li>
              Add a new variable:
              <ul style={{ marginTop: "8px", marginLeft: "20px" }}>
                <li>
                  <strong>Name:</strong> GEMINI_API
                </li>
                <li>
                  <strong>Value:</strong> {apiKey || "[Your API key]"}
                </li>
              </ul>
            </li>
            <li>Save and restart your development server</li>
            <li>
              Test at{" "}
              <a
                href="/admin/ai-task-generator"
                style={{ textDecoration: "underline" }}
              >
                /admin/ai-task-generator
              </a>
            </li>
          </ol>
        </div>

        {/* API Key Test Card */}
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
              marginBottom: "16px",
              color: "#111827",
            }}
          >
            Test Your API Key
          </h2>

          <div style={{ marginBottom: "16px" }}>
            <label
              style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#374151",
                marginBottom: "8px",
              }}
            >
              Gemini API Key
            </label>
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSyB7L2WeeWPnK8MPC9q4ZUc7Foq2dFnyX5g"
              style={{
                width: "100%",
                padding: "12px 16px",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                fontSize: "14px",
                fontFamily: "monospace",
              }}
            />
            <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
              Your API key is only used for testing and is not stored anywhere
            </p>
          </div>

          <button
            onClick={testGeminiAPI}
            disabled={testing || !apiKey}
            style={{
              width: "100%",
              padding: "12px",
              backgroundColor: testing || !apiKey ? "#d1d5db" : "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: testing || !apiKey ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            {testing ? (
              <>
                <Loader
                  size={20}
                  style={{ animation: "spin 1s linear infinite" }}
                />
                Testing API Key...
              </>
            ) : (
              "🧪 Test API Key"
            )}
          </button>

          {/* Test Result */}
          {testResult && (
            <div
              style={{
                marginTop: "20px",
                padding: "16px",
                backgroundColor: testResult.success ? "#ecfdf5" : "#fef2f2",
                border: `1px solid ${testResult.success ? "#10b981" : "#ef4444"}`,
                borderRadius: "8px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "8px",
                }}
              >
                {testResult.success ? (
                  <CheckCircle size={20} color="#10b981" />
                ) : (
                  <XCircle size={20} color="#ef4444" />
                )}
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "600",
                    color: testResult.success ? "#065f46" : "#991b1b",
                  }}
                >
                  {testResult.success ? "API Key Valid!" : "API Key Invalid"}
                </span>
              </div>
              <p
                style={{
                  fontSize: "14px",
                  color: testResult.success ? "#047857" : "#991b1b",
                  marginBottom: "8px",
                }}
              >
                {testResult.message}
              </p>

              {testResult.success && (
                <div
                  style={{
                    marginTop: "16px",
                    padding: "12px",
                    backgroundColor: "white",
                    borderRadius: "6px",
                  }}
                >
                  <p
                    style={{
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "#111827",
                      marginBottom: "8px",
                    }}
                  >
                    ✅ Next Steps:
                  </p>
                  <ol
                    style={{
                      fontSize: "12px",
                      color: "#374151",
                      marginLeft: "20px",
                      lineHeight: "1.6",
                    }}
                  >
                    <li>
                      Copy your API key:{" "}
                      <code
                        style={{
                          backgroundColor: "#f3f4f6",
                          padding: "2px 6px",
                          borderRadius: "4px",
                        }}
                      >
                        {apiKey}
                      </code>
                    </li>
                    <li>
                      Add it as <strong>GEMINI_API</strong> in your environment
                      variables
                    </li>
                    <li>Restart your development server</li>
                    <li>Go to AI Task Generator to start creating tasks!</li>
                  </ol>
                </div>
              )}

              {testResult.error && (
                <details style={{ marginTop: "12px" }}>
                  <summary
                    style={{
                      fontSize: "12px",
                      color: "#6b7280",
                      cursor: "pointer",
                    }}
                  >
                    Show error details
                  </summary>
                  <pre
                    style={{
                      fontSize: "11px",
                      color: "#6b7280",
                      marginTop: "8px",
                      padding: "8px",
                      backgroundColor: "#f9fafb",
                      borderRadius: "4px",
                      overflow: "auto",
                      maxHeight: "200px",
                    }}
                  >
                    {testResult.error}
                  </pre>
                </details>
              )}
            </div>
          )}
        </div>

        {/* API Key Info Card */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          }}
        >
          <h3
            style={{
              fontSize: "18px",
              fontWeight: "600",
              color: "#111827",
              marginBottom: "12px",
            }}
          >
            📚 About Gemini API
          </h3>
          <div
            style={{ fontSize: "14px", color: "#6b7280", lineHeight: "1.6" }}
          >
            <p style={{ marginBottom: "12px" }}>
              <strong>What is Gemini?</strong>
              <br />
              Google's Gemini is a powerful AI model that can generate creative,
              high-quality tasks tailored to your platform's needs.
            </p>
            <p style={{ marginBottom: "12px" }}>
              <strong>Benefits:</strong>
            </p>
            <ul style={{ marginLeft: "20px", marginBottom: "12px" }}>
              <li>Generate unique, creative tasks automatically</li>
              <li>Tasks are contextually relevant to Kenyan users</li>
              <li>Automatic EPR compliance validation</li>
              <li>Graceful fallback to template system if API unavailable</li>
            </ul>
            <p>
              <strong>Cost:</strong> Google Gemini API offers a generous free
              tier. Visit{" "}
              <a
                href="https://ai.google.dev/pricing"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#2563eb", textDecoration: "underline" }}
              >
                Google AI Pricing
              </a>{" "}
              for details.
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
