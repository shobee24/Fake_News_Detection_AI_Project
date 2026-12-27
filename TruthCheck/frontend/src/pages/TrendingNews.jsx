
import React, { useEffect, useState } from "react";
import {
  getTrendingNews,
  searchTrendingNews
} from "../services/api";

function TrendingNews() {
  const [news, setNews] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const loadTrendingNews = async () => {
    try {
      setLoading(true);
      setError("");
      setSearched(false);

      const response = await getTrendingNews();
      setNews(response.data.news || []);

    } catch (err) {
      console.error("Trending News Error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load trending news."
      );
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!keyword.trim()) {
      loadTrendingNews();
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSearched(true);

      const response = await searchTrendingNews(keyword.trim());
      setNews(response.data.news || []);

    } catch (err) {
      console.error("Search Error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to search news."
      );
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const getCategory = (category) => {
    if (Array.isArray(category)) {
      return category.length
        ? category.join(", ")
        : "General";
    }

    return category || "General";
  };

  useEffect(() => {
    loadTrendingNews();
  }, []);

  return (
    <div className="page-container trending-page">

      {/* Hero Section */}
      <section className="trending-hero">

        <div>
          <span className="trending-eyebrow">
            TRUTHCHECK NEWS CENTER
          </span>

          <h1>
            Explore What's
            <br />
            <span>Happening Today.</span>
          </h1>

          <p>
            Discover the latest headlines, explore important
            topics and stay informed with TruthCheck.
          </p>
        </div>

        <div className="trending-hero-icon">
          📰
        </div>

      </section>

      {/* Search */}
      <section className="trending-search-panel">

        <form
          onSubmit={handleSearch}
          className="trending-search-form"
        >

          <div className="trending-search-input">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search technology, politics, business, sports..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="trending-search-btn"
            disabled={loading}
          >
            Search News
          </button>

          <button
            type="button"
            className="trending-refresh-btn"
            onClick={() => {
              setKeyword("");
              loadTrendingNews();
            }}
            disabled={loading}
          >
            ↻ Refresh
          </button>

        </form>

      </section>

      {/* Section Header */}
      <section className="trending-content">

        <div className="trending-section-heading">

          <div>
            <span className="trending-section-label">
              NEWS & UPDATES
            </span>

            <h2>
              {searched ? "Search Results" : "Latest Headlines"}
            </h2>

            <p>
              {searched
                ? `Showing articles matching "${keyword.trim()}"`
                : "Explore recently published news articles."}
            </p>
          </div>

          {!loading && (
            <span className="trending-count">
              {news.length} Articles
            </span>
          )}

        </div>

        {/* Error */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (

          <div className="trending-loading">
            <div className="trending-loader"></div>
            <h3>Discovering Latest News</h3>
            <p>Please wait while we retrieve articles.</p>
          </div>

        ) : news.length === 0 ? (

          <div className="trending-empty">
            <span>📰</span>
            <h3>No Articles Found</h3>
            <p>Try another search keyword or refresh the latest news.</p>

            <button
              className="trending-search-btn"
              onClick={() => {
                setKeyword("");
                loadTrendingNews();
              }}
            >
              View Latest News
            </button>
          </div>

        ) : (

          <div className="trending-news-grid">

            {news.map((item, index) => (

              <article
                className="trending-news-card"
                key={item.id || index}
              >

                <div className="trending-image-wrapper">

                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title || "News image"}
                      className="trending-news-image"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="trending-image-placeholder">
                      📰
                    </div>
                  )}

                  <span className="trending-category">
                    {getCategory(item.category)}
                  </span>

                </div>

                <div className="trending-news-body">

                  <div className="trending-news-date">
                    <span>◷</span>
                    {formatDate(item.published)}
                  </div>

                  <h3>
                    {item.title || "Untitled News Article"}
                  </h3>

                  <p className="trending-news-description">
                    {item.description ||
                      "No article description is available."}
                  </p>

                  <div className="trending-news-footer">

                    <span className="trending-author">
                      By {item.author || "Unknown"}
                    </span>

                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="trending-read-link"
                      >
                        Read Article →
                      </a>
                    )}

                  </div>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

      {/* Information Banner */}
      <section className="trending-info-banner">

        <div>
          <h3>Read Beyond the Headlines</h3>

          <p>
            Found a suspicious news story? Use TruthCheck's
            detection tools to analyze its content.
          </p>
        </div>

        <a
          href="/text-detection"
          className="trending-info-btn"
        >
          Verify News →
        </a>

      </section>

    </div>
  );
}

export default TrendingNews;
