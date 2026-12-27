
import React, { useState } from "react";
import { detectTextNews } from "../services/api";

function TextDetection() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDetection = async (e) => {
    e.preventDefault();

    setError("");
    setResult(null);

    if (text.trim().length < 20) {
      setError("Please enter at least 20 characters of news text.");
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

      const response = await detectTextNews({
        text: text.trim(),
        user_id: user.id
      });

      console.log("Backend Response:", response.data);

      const apiData = response.data;

      const analysis =
        apiData.result ||
        apiData.data?.result ||
        apiData.data ||
        apiData;

      if (!analysis || !analysis.prediction) {
        setError("Prediction was not returned by the backend.");
        return;
      }

      setResult(analysis);

    } catch (err) {
      console.error("Detection Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to analyze the news. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setText("");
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
    <div className="text-detection-page">

      {/* Page Header */}
      <div className="text-detection-hero">
        <div>
          <span className="text-detection-tag">
            AI-POWERED VERIFICATION
          </span>

          <h1>Text News Detection</h1>

          <p>
            Verify news content using AI and identify potentially
            misleading information.
          </p>
        </div>

        <div className="text-hero-icon">✦</div>
      </div>

      {/* Main Content */}
      <div className="text-detection-layout">

        {/* Input Section */}
        <div className="text-input-card">

          <div className="text-card-heading">
            <div>
              <h2>Analyze News Content</h2>
              <p>Paste the news article you want to verify.</p>
            </div>

            <span className="text-card-icon">✎</span>
          </div>

          <form onSubmit={handleDetection}>

            <label className="text-input-label">
              News Content
            </label>

            <textarea
              className="news-textarea"
              rows="12"
              placeholder="Paste your news article, headline or social media news content here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
            />

            <div className="text-input-footer">
              <span>
                Characters: <strong>{text.length}</strong>
              </span>

              <span>
                Minimum: 20 characters
              </span>
            </div>

            {error && (
              <div className="text-error-message">
                ⚠ {error}
              </div>
            )}

            <div className="text-action-buttons">

              <button
                type="submit"
                className="text-analyze-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="text-loading-spinner"></span>
                    Analyzing...
                  </>
                ) : (
                  <>✦ Analyze News</>
                )}
              </button>

              <button
                type="button"
                className="text-clear-btn"
                onClick={clearForm}
                disabled={loading}
              >
                Clear
              </button>

            </div>
          </form>
        </div>

        {/* Information Section */}
        <div className="text-info-card">

          <h3>How It Works</h3>

          <div className="text-info-step">
            <span>01</span>
            <div>
              <h4>Enter News</h4>
              <p>Paste the news article into the text area.</p>
            </div>
          </div>

          <div className="text-info-step">
            <span>02</span>
            <div>
              <h4>AI Analysis</h4>
              <p>AI examines the content and identifies warning signs.</p>
            </div>
          </div>

          <div className="text-info-step">
            <span>03</span>
            <div>
              <h4>View Results</h4>
              <p>Review the prediction, confidence and explanation.</p>
            </div>
          </div>

          <div className="text-info-note">
            <strong>Important</strong>
            <p>
              AI predictions are assessments, not definitive proof.
              Verify important claims using reliable sources.
            </p>
          </div>

        </div>
      </div>

      {/* Detection Result */}
      {result && (
        <div className={`text-result-panel ${getResultClass(result.prediction)}`}>

          <div className="text-result-heading">
            <div>
              <span className="text-detection-tag">
                ANALYSIS COMPLETED
              </span>
              <h2>Detection Result</h2>
            </div>

            <div className="text-result-symbol">
              {getResultIcon(result.prediction)}
            </div>
          </div>

          <div className="text-prediction-section">
            <div>
              <span>AI Prediction</span>
              <h1>{result.prediction}</h1>
            </div>

            <div className="text-confidence">
              <span>Confidence Score</span>
              <strong>{result.confidence}%</strong>
              <div className="text-confidence-track">
                <div
                  className="text-confidence-fill"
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

          <div className="text-result-details">
            <h3>Explanation</h3>
            <p>
              {result.explanation || "No explanation available."}
            </p>
          </div>

          {result.warning_signs?.length > 0 && (
            <div className="text-result-details">
              <h3>Warning Signs</h3>
              <ul>
                {result.warning_signs.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {result.suggestions?.length > 0 && (
            <div className="text-result-details">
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

export default TextDetection;
