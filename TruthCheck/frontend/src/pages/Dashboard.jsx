import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPredictionHistory } from "../services/api";

function Dashboard() {
  const user = JSON.parse(
    localStorage.getItem("truthcheck_user") || "null"
  );

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        if (!user?.id) {
          setError("Please log in to view your dashboard.");
          return;
        }

        const response = await getPredictionHistory(user.id);
        setHistory(response.data.history || []);

      } catch (err) {
        console.error("Dashboard Error:", err);
        setError("Unable to load dashboard information.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  // Prediction statistics
  const realCount = history.filter(
    item => item.prediction?.toUpperCase() === "REAL"
  ).length;

  const fakeCount = history.filter(
    item => item.prediction?.toUpperCase() === "FAKE"
  ).length;

  const unverifiedCount = history.filter(
    item => item.prediction?.toUpperCase() === "UNVERIFIED"
  ).length;

  const total = history.length;

  const percentage = (count) =>
    total ? Math.round((count / total) * 100) : 0;

  // Detection services
  const detectionOptions = [
    {
      title: "Text Detection",
      description: "Analyze news content and identify potentially misleading information.",
      path: "/text-detection",
      icon: "📝",
      label: "Analyze Text"
    },
    {
      title: "URL Detection",
      description: "Analyze news articles directly from website URLs.",
      path: "/url-detection",
      icon: "🌐",
      label: "Check URL"
    },
    {
      title: "Image Detection",
      description: "Extract text from images and analyze the content.",
      path: "/image-detection",
      icon: "🖼️",
      label: "Upload Image"
    },
    {
      title: "AI Chatbot",
      description: "Ask questions about misinformation and news verification.",
      path: "/chatbot",
      icon: "🤖",
      label: "Chat with AI"
    }
  ];

  const getPredictionClass = (prediction) => {
    const value = prediction?.toUpperCase();

    if (value === "REAL") return "real";
    if (value === "FAKE") return "fake";

    return "unverified";
  };

  return (
    <div className="page-container dashboard-page">

      {/* Welcome Banner */}
      <section className="dashboard-welcome">

        <div>
          <span className="dashboard-eyebrow">
            TRUTHCHECK AI ANALYTICS
          </span>

          <h1>
            Welcome back, {user?.name?.split(" ")[0] || "User"}!
          </h1>

          <p>
            Stay informed. Analyze information. Make smarter decisions.
          </p>
        </div>

        <div className="welcome-icon">
          ✦
        </div>

      </section>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Statistics */}
      <section className="dashboard-stat-grid">

        <div className="dashboard-stat-card total-stat">
          <div className="stat-top">
            <span>Total Predictions</span>
            <span className="stat-icon">📊</span>
          </div>

          <h2>{loading ? "..." : total}</h2>

          <p>All analyzed submissions</p>
        </div>

        <div className="dashboard-stat-card real-stat">
          <div className="stat-top">
            <span>Real News</span>
            <span className="stat-icon">✓</span>
          </div>

          <h2>{loading ? "..." : realCount}</h2>

          <p>{percentage(realCount)}% of predictions</p>
        </div>

        <div className="dashboard-stat-card fake-stat">
          <div className="stat-top">
            <span>Fake News</span>
            <span className="stat-icon">!</span>
          </div>

          <h2>{loading ? "..." : fakeCount}</h2>

          <p>{percentage(fakeCount)}% of predictions</p>
        </div>

        <div className="dashboard-stat-card unverified-stat">
          <div className="stat-top">
            <span>Unverified</span>
            <span className="stat-icon">?</span>
          </div>

          <h2>{loading ? "..." : unverifiedCount}</h2>

          <p>{percentage(unverifiedCount)}% of predictions</p>
        </div>

      </section>

      {/* Analytics and Quick Actions */}
      <section className="dashboard-main-grid">

        {/* Prediction Analytics */}
        <div className="dashboard-panel">

          <div className="dashboard-panel-heading">
            <div>
              <h2>Prediction Overview</h2>
              <p>Distribution of your detection results</p>
            </div>

            <span className="dashboard-period">
              All Time
            </span>
          </div>

          {loading ? (
            <p>Loading analytics...</p>
          ) : (

            <div className="prediction-analytics">

              <div className="analytics-total">
                <strong>{total}</strong>
                <span>Total Analyses</span>
              </div>

              <div className="analytics-bars">

                <div className="analytics-row">
                  <div className="analytics-label">
                    <span className="analytics-dot real-dot"></span>
                    Real News
                    <strong>{realCount}</strong>
                  </div>

                  <div className="analytics-track">
                    <div
                      className="analytics-fill real-fill"
                      style={{ width: `${percentage(realCount)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="analytics-row">
                  <div className="analytics-label">
                    <span className="analytics-dot fake-dot"></span>
                    Fake News
                    <strong>{fakeCount}</strong>
                  </div>

                  <div className="analytics-track">
                    <div
                      className="analytics-fill fake-fill"
                      style={{ width: `${percentage(fakeCount)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="analytics-row">
                  <div className="analytics-label">
                    <span className="analytics-dot unverified-dot"></span>
                    Unverified
                    <strong>{unverifiedCount}</strong>
                  </div>

                  <div className="analytics-track">
                    <div
                      className="analytics-fill unverified-fill"
                      style={{ width: `${percentage(unverifiedCount)}%` }}
                    ></div>
                  </div>
                </div>

              </div>

              {total === 0 && (
                <p className="analytics-empty">
                  Your analytics will appear after your first prediction.
                </p>
              )}

            </div>

          )}

        </div>

        {/* Quick Access */}
        <div className="dashboard-panel quick-access-panel">

          <div className="dashboard-panel-heading">
            <div>
              <h2>Quick Access</h2>
              <p>Start a new activity</p>
            </div>
          </div>

          <Link to="/text-detection" className="quick-access-item">
            <span className="quick-access-icon">📝</span>
            <span>
              <strong>Analyze News</strong>
              <small>Check news text</small>
            </span>
            <span className="quick-arrow">→</span>
          </Link>

          <Link to="/url-detection" className="quick-access-item">
            <span className="quick-access-icon">🌐</span>
            <span>
              <strong>Check Website</strong>
              <small>Analyze news URL</small>
            </span>
            <span className="quick-arrow">→</span>
          </Link>

          <Link to="/image-detection" className="quick-access-item">
            <span className="quick-access-icon">🖼️</span>
            <span>
              <strong>Image Analysis</strong>
              <small>Upload a news image</small>
            </span>
            <span className="quick-arrow">→</span>
          </Link>

          

        </div>

      </section>

      

    </div>
  );
}

export default Dashboard;