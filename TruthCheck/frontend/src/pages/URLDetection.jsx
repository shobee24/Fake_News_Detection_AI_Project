
import React, { useState } from "react";
import { detectURLNews } from "../services/api";

function URLDetection() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDetection = async (e) => {
    e.preventDefault();

    setError("");
    setResult(null);

    if (!url.trim()) {
      setError("Please enter a news article URL.");
      return;
    }

    const user = JSON.parse(
      localStorage.getItem("truthcheck_user") || "null"
    );

    if (!user?.id) {
      setError("Please log in again.");
      return;
    }

    try {
      setLoading(true);

      const response = await detectURLNews({
        url: url.trim(),
        user_id: user.id
      });

      console.log("URL BACKEND RESPONSE:", response.data);

      const apiData = response.data;

      const analysis =
        apiData.result ||
        apiData.data?.result ||
        apiData.data ||
        apiData;

      if (!analysis?.prediction) {
        console.error("Prediction missing:", apiData);
        setError("AI prediction received, but the response format is unexpected.");
        return;
      }

      setResult(analysis);

    } catch (err) {
      console.error("URL Detection Error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to analyze this URL."
      );

    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setUrl("");
    setResult(null);
    setError("");
  };

  const getResultClass = (prediction) => {
    const value = prediction?.toUpperCase();

    if (value === "REAL") return "real-result";
    if (value === "FAKE") return "fake-result";
    return "unverified-result";
  };

  const getResultIcon = (prediction) => {
    const value = prediction?.toUpperCase();

    if (value === "REAL") return "✓";
    if (value === "FAKE") return "✕";
    return "?";
  };

  return (
    <div className="url-detection-page">

      {/* Hero Section */}
      <div className="url-detection-hero">
        <div>
          <span className="url-detection-tag">
            AI-POWERED VERIFICATION
          </span>

          <h1>URL News Detection</h1>

          <p>
            Analyze news articles directly from websites and
            identify potentially misleading information.
          </p>
        </div>

        <div className="url-hero-icon">↗</div>
      </div>

      {/* Main Content */}
      <div className="url-detection-layout">

        {/* URL Input */}
        <div className="url-input-card">

          <div className="url-card-heading">
            <div>
              <h2>Analyze News URL</h2>
              <p>Enter the link of a news article below.</p>
            </div>

            <span className="url-card-icon">🌐</span>
          </div>

          <form onSubmit={handleDetection}>

            <label className="url-input-label">
              News Article URL
            </label>

            <input
              type="url"
              className="url-news-input"
              placeholder="https://example.com/news-article"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />

            <p className="url-input-hint">
              Enter a valid HTTP or HTTPS news article link.
            </p>

            {error && (
              <div className="url-error-message">
                ⚠ {error}
              </div>
            )}

            <div className="url-action-buttons">

              <button
                type="submit"
                className="url-analyze-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="url-loading-spinner"></span>
                    Analyzing URL...
                  </>
                ) : (
                  <>✦ Analyze URL</>
                )}
              </button>

              <button
                type="button"
                className="url-clear-btn"
                onClick={clearForm}
                disabled={loading}
              >
                Clear
              </button>

            </div>

          </form>
        </div>

        {/* Information Section */}
        <div className="url-info-card">

          <h3>How It Works</h3>

          <div className="url-info-step">
            <span>01</span>
            <div>
              <h4>Submit URL</h4>
              <p>Paste the news article website link.</p>
            </div>
          </div>

          <div className="url-info-step">
            <span>02</span>
            <div>
              <h4>Extract Content</h4>
              <p>The system extracts the available article text.</p>
            </div>
          </div>

          <div className="url-info-step">
            <span>03</span>
            <div>
              <h4>AI Verification</h4>
              <p>AI analyzes the extracted content and returns a prediction.</p>
            </div>
          </div>

          <div className="url-info-note">
            <strong>Important</strong>
            <p>
              Some websites may block automated content extraction.
              AI predictions are not definitive proof of authenticity.
            </p>
          </div>

        </div>
      </div>

      {/* Result Section */}
      {result && (
        <div className={`url-result-panel ${getResultClass(result.prediction)}`}>

          <div className="url-result-heading">
            <div>
              <span className="url-detection-tag">
                ANALYSIS COMPLETED
              </span>

              <h2>URL Detection Result</h2>
            </div>

            <div className="url-result-symbol">
              {getResultIcon(result.prediction)}
            </div>
          </div>

          {result.title && (
            <div className="url-article-title">
              <span>Article Title</span>
              <h3>{result.title}</h3>
            </div>
          )}

          <div className="url-prediction-section">

            <div>
              <span>AI Prediction</span>
              <h1>{result.prediction}</h1>
            </div>

            <div className="url-confidence">
              <span>Confidence Score</span>

              <strong>{result.confidence}%</strong>

              <div className="url-confidence-track">
                <div
                  className="url-confidence-fill"
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(100, Number(result.confidence) || 0)
                    )}%`
                  }}
                ></div>
              </div>
            </div>

          </div>

          <div className="url-result-details">
            <h3>Explanation</h3>
            <p>
              {result.explanation || "No explanation available."}
            </p>
          </div>

          {result.warning_signs?.length > 0 && (
            <div className="url-result-details">
              <h3>Warning Signs</h3>

              <ul>
                {result.warning_signs.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {result.suggestions?.length > 0 && (
            <div className="url-result-details">
              <h3>Suggestions</h3>

              <ul>
                {result.suggestions.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}

        </div>
      )}

    </div>
  );
}

export default URLDetection;
