
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await loginUser({
        email: email.trim(),
        password
      });

      const user = response.data.user;

      localStorage.setItem(
        "truthcheck_user",
        JSON.stringify(user)
      );

      navigate("/dashboard");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">

      {/* Left Branding Section */}
      <div className="signup-visual">

        <div className="signup-brand">
          <div className="brand-icon">T</div>
          <span>TruthCheck</span>
        </div>

        <div className="signup-visual-content">

          <span className="visual-tag">
            AI-POWERED NEWS VERIFICATION
          </span>

          <h1>
            Welcome Back.
            <br />
            <span>Stay Informed.</span>
          </h1>

          <p>
            Your trusted space for intelligent news verification.
            Sign in to explore news, analyze information and
            identify potentially misleading content.
          </p>

          <div className="signup-feature-list">

            <div className="signup-feature">
              <span className="feature-icon">✦</span>
              <div>
                <strong>Intelligent News Detection</strong>
                <small>Analyze news with AI-powered technology.</small>
              </div>
            </div>

            <div className="signup-feature">
              <span className="feature-icon">✓</span>
              <div>
                <strong>News Verification</strong>
                <small>Understand claims and suspicious information.</small>
              </div>
            </div>

            <div className="signup-feature">
              <span className="feature-icon">◈</span>
              <div>
                <strong>Your Personal Dashboard</strong>
                <small>Access your previous detection results.</small>
              </div>
            </div>

          </div>

        </div>

        <div className="signup-visual-footer">
          © 2026 TruthCheck AI. All rights reserved.
        </div>

      </div>

      {/* Right Login Section */}
      <div className="signup-form-section">

        <div className="signup-form-wrapper">

          <div className="signup-mobile-brand">
            <div className="brand-icon">T</div>
            <span>TruthCheck</span>
          </div>

          <div className="signup-form-heading">

            <span className="signup-welcome">
              WELCOME BACK
            </span>

            <h2>Sign in to your account</h2>

            <p>
              Enter your credentials to access your TruthCheck dashboard.
            </p>

          </div>

          {error && (
            <div className="signup-error">
              {error}
            </div>
          )}

          <form
            onSubmit={handleLogin}
            className="professional-signup-form"
          >

            <div className="signup-input-group">

              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

            </div>

            <div className="signup-input-group">

              <label>Password</label>

              <div className="password-input-wrapper">

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>

            </div>

            <button
              type="submit"
              className="signup-submit-btn"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <span>→</span>}
            </button>

          </form>

          <div className="signup-login-link">
            Don't have an account?
            <Link to="/signup"> Create Account</Link>
          </div>

          <div className="signup-security-note">
            <span>🔒</span>
            Your account credentials are protected.
          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;
