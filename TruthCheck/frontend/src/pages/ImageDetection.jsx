
import React, { useState, useEffect } from "react";
import { detectImageNews } from "../services/api";

function ImageDetection() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];

    setError("");
    setResult(null);

    if (!selectedImage) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(selectedImage.type)) {
      setImage(null);
      setPreview("");
      setError("Please upload JPG, PNG or WEBP images.");
      e.target.value = "";
      return;
    }

    if (selectedImage.size > 10 * 1024 * 1024) {
      setImage(null);
      setPreview("");
      setError("Image size must be less than 10 MB.");
      e.target.value = "";
      return;
    }

    setImage(selectedImage);
    setPreview(URL.createObjectURL(selectedImage));
  };

  const handleDetection = async (e) => {
    e.preventDefault();

    setError("");
    setResult(null);

    if (!image) {
      setError("Please upload an image first.");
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

      const formData = new FormData();

      formData.append("image", image);
      formData.append("user_id", user.id);

      const response = await detectImageNews(formData);

      console.log("IMAGE BACKEND RESPONSE:", response.data);

      const apiData = response.data;

      const analysis =
        apiData.result ||
        apiData.data?.result ||
        apiData.data ||
        apiData;

      if (!analysis?.prediction) {
        console.error("Unexpected response:", apiData);
        setError("AI prediction received, but the response format is unexpected.");
        return;
      }

      setResult(analysis);

    } catch (err) {
      console.error("Image Detection Error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to analyze the image."
      );

    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setImage(null);
    setPreview("");
    setResult(null);
    setError("");

    const fileInput = document.getElementById("news-image-upload");
    if (fileInput) fileInput.value = "";
  };

  const getResultClass = (prediction) => {
    const value = prediction?.toUpperCase();

    if (value === "REAL") return "image-real-result";
    if (value === "FAKE") return "image-fake-result";
    return "image-unverified-result";
  };

  const getResultIcon = (prediction) => {
    const value = prediction?.toUpperCase();

    if (value === "REAL") return "✓";
    if (value === "FAKE") return "✕";
    return "?";
  };

  const extractedText =
    result?.extracted_text ||
    result?.text ||
    "No extracted text available.";

  return (
    <div className="image-detection-page">

      {/* Hero Section */}
      <div className="image-detection-hero">
        <div>
          <span className="image-detection-tag">
            AI-POWERED IMAGE VERIFICATION
          </span>

          <h1>Image News Detection</h1>

          <p>
            Upload news images and extract text using OCR
            before analyzing the content with AI.
          </p>
        </div>

        <div className="image-hero-icon">▧</div>
      </div>

      {/* Main Layout */}
      <div className="image-detection-layout">

        {/* Upload Section */}
        <div className="image-upload-card">

          <div className="image-card-heading">
            <div>
              <h2>Upload News Image</h2>
              <p>Select an image containing news content.</p>
            </div>

            <span className="image-card-icon">▣</span>
          </div>

          <form onSubmit={handleDetection}>

            <label className="image-upload-label">
              Select Image
            </label>

            <div className="image-upload-area">

              <div className="image-upload-symbol">↑</div>

              <h3>Choose an Image</h3>

              <p>
                Upload a news screenshot, newspaper image
                or social media news image.
              </p>

              <input
                id="news-image-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />

              <span className="image-upload-format">
                JPG, PNG, WEBP · Maximum 10 MB
              </span>

            </div>

            {image && (
              <div className="image-file-details">
                <div>
                  <strong>{image.name}</strong>
                  <span>
                    {(image.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </div>
                <span className="image-file-status">Selected</span>
              </div>
            )}

            {preview && (
              <div className="image-preview-section">
                <h3>Image Preview</h3>

                <img
                  src={preview}
                  alt="Uploaded news preview"
                  className="image-preview-display"
                />
              </div>
            )}

            {error && (
              <div className="image-error-message">
                ⚠ {error}
              </div>
            )}

            <div className="image-action-buttons">

              <button
                type="submit"
                className="image-analyze-btn"
                disabled={loading || !image}
              >
                {loading ? (
                  <>
                    <span className="image-loading-spinner"></span>
                    Analyzing Image...
                  </>
                ) : (
                  <>✦ Analyze Image</>
                )}
              </button>

              <button
                type="button"
                className="image-clear-btn"
                onClick={handleClear}
                disabled={loading}
              >
                Clear
              </button>

            </div>

          </form>
        </div>

        {/* Information Section */}
        <div className="image-info-card">

          <h3>How It Works</h3>

          <div className="image-info-step">
            <span>01</span>
            <div>
              <h4>Upload Image</h4>
              <p>Select a news screenshot or image.</p>
            </div>
          </div>

          <div className="image-info-step">
            <span>02</span>
            <div>
              <h4>Text Extraction</h4>
              <p>OCR extracts readable text from the image.</p>
            </div>
          </div>

          <div className="image-info-step">
            <span>03</span>
            <div>
              <h4>AI Analysis</h4>
              <p>AI analyzes the extracted news content.</p>
            </div>
          </div>

          <div className="image-info-note">
            <strong>Supported Formats</strong>
            <p>
              JPG, JPEG, PNG and WEBP images are supported.
              Maximum upload size is 10 MB.
            </p>
          </div>

        </div>
      </div>

      {/* Detection Result */}
      {result && (
        <div className={`image-result-panel ${getResultClass(result.prediction)}`}>

          <div className="image-result-heading">
            <div>
              <span className="image-detection-tag">
                ANALYSIS COMPLETED
              </span>

              <h2>Image Detection Result</h2>
            </div>

            <div className="image-result-symbol">
              {getResultIcon(result.prediction)}
            </div>
          </div>

          <div className="image-prediction-section">

            <div>
              <span>AI Prediction</span>
              <h1>{result.prediction}</h1>
            </div>

            <div className="image-confidence">
              <span>Confidence Score</span>

              <strong>{result.confidence}%</strong>

              <div className="image-confidence-track">
                <div
                  className="image-confidence-fill"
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

          <div className="image-result-details">
            <h3>Extracted Text</h3>

            <div className="image-extracted-text">
              {extractedText}
            </div>
          </div>

          <div className="image-result-details">
            <h3>Explanation</h3>
            <p>
              {result.explanation || "No explanation available."}
            </p>
          </div>

          {result.warning_signs?.length > 0 && (
            <div className="image-result-details">
              <h3>Warning Signs</h3>

              <ul>
                {result.warning_signs.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {result.suggestions?.length > 0 && (
            <div className="image-result-details">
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

export default ImageDetection;
