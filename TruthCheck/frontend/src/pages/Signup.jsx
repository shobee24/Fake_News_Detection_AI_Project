
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../services/api";

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all required fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await signupUser({
        name: name.trim(),
        email: email.trim(),
        password
      });

      // Get the registered user from backend response
      const newUser = response.data.user;

      // Check whether backend returned a user ID
      if (!newUser || !newUser.id) {
        throw new Error(
          "Account created, but user information was not returned by the server."
        );
      }

      // Save user information
      const savedUser = {
        id: newUser.id,
        name: newUser.name || name.trim(),
        email: newUser.email || email.trim()
      };

      localStorage.setItem(
        "truthcheck_user",
        JSON.stringify(savedUser)
      );

      // Automatically redirect to Dashboard
      navigate("/dashboard", { replace: true });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Signup failed. Please try again."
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
            Think Clearly.
            <br />
            <span>Trust Wisely.</span>
          </h1>

          <p>
            Stay informed with intelligent news verification.
            Identify misleading information and make decisions
            based on more reliable information.
          </p>

          <div className="signup-feature-list">

            <div className="signup-feature">
              <span className="feature-icon">✦</span>
              <div>
                <strong>AI-Powered Detection</strong>
                <small>Analyze news using AI technology.</small>
              </div>
            </div>

            <div className="signup-feature">
              <span className="feature-icon">✓</span>
              <div>
                <strong>Smart Verification</strong>
                <small>Understand suspicious news claims.</small>
              </div>
            </div>

            <div className="signup-feature">
              <span className="feature-icon">◈</span>
              <div>
                <strong>Stay Informed</strong>
                <small>Explore news and verification insights.</small>
              </div>
            </div>

          </div>

        </div>

        <div className="signup-visual-footer">
          © 2026 TruthCheck AI. All rights reserved.
        </div>

      </div>

      {/* Right Registration Section */}
      <div className="signup-form-section">

        <div className="signup-form-wrapper">

          <div className="signup-mobile-brand">
            <div className="brand-icon">T</div>
            <span>TruthCheck</span>
          </div>

          <div className="signup-form-heading">

            <span className="signup-welcome">
              GET STARTED TODAY
            </span>

            <h2>Create your account</h2>

            <p>
              Join TruthCheck and experience smarter news verification.
            </p>

          </div>

          {error && (
            <div className="signup-error">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSignup}
            className="professional-signup-form"
          >

            <div className="signup-input-group">
              <label>Full Name</label>

              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>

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
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  autoComplete="new-password"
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

              <small className="input-hint">
                Use at least 8 characters.
              </small>
            </div>

            <div className="signup-input-group">
              <label>Confirm Password</label>

              <div className="password-input-wrapper">

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>

              </div>
            </div>

            <button
              type="submit"
              className="signup-submit-btn"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <span>→</span>}
            </button>

          </form>

          <div className="signup-login-link">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </div>

          <div className="signup-security-note">
            <span>🔒</span>
            Your password is securely hashed before storage.
          </div>

        </div>

      </div>

    </div>
  );
}

export default Signup;
