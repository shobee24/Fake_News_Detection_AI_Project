
import React, { useEffect, useState } from "react";

import {
  getUserProfile,
  updateUserProfile,
  changeUserPassword
} from "../services/api";

function Profile() {
  const storedUser = JSON.parse(
    localStorage.getItem("truthcheck_user") || "null"
  );

  const userId = storedUser?.id;

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load profile
  const loadProfile = async () => {
    try {
      if (!userId) {
        setError("Please log in again.");
        return;
      }

      const response = await getUserProfile(userId);
      const profile = response.data.user;

      setUser(profile);
      setName(profile.name);
      setEmail(profile.email);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // Update profile
  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim()) {
      setError("Please fill in all profile fields.");
      return;
    }

    try {
      setSaving(true);

      const response = await updateUserProfile(userId, {
        name: name.trim(),
        email: email.trim()
      });

      const updatedUser = response.data.user;

      setUser(updatedUser);

      const savedUser = {
        ...storedUser,
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email
      };

      localStorage.setItem(
        "truthcheck_user",
        JSON.stringify(savedUser)
      );

      setEditing(false);
      setSuccess("Profile updated successfully!");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // Change password
  const handleChangePassword = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    try {
      setSaving(true);

      const response = await changeUserPassword(userId, {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword
      });

      setSuccess(
        response.data.message || "Password changed successfully!"
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setChangingPassword(false);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to change password."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="profile-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-page">
        <div className="profile-error-box">
          {error || "Profile information unavailable."}
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">

      {/* Header */}
      <div className="profile-hero">
        <div>
          <span className="profile-tag">
            ACCOUNT MANAGEMENT
          </span>

          <h1>My Profile</h1>

          <p>
            Manage your personal information and account security.
          </p>
        </div>

        <div className="profile-hero-icon">◉</div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="profile-alert profile-alert-error">
          <span>⚠</span>
          {error}
        </div>
      )}

      {success && (
        <div className="profile-alert profile-alert-success">
          <span>✓</span>
          {success}
        </div>
      )}

      <div className="profile-layout">

        {/* Left Profile Card */}
        <div className="profile-main-card">

          <div className="profile-cover"></div>

          <div className="profile-user-section">

            <div className="profile-avatar">
              {user.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <h2>{user.name}</h2>
            <p>{user.email}</p>

            <span className="profile-account-badge">
              <span></span>
              TruthCheck Account
            </span>

          </div>

          <div className="profile-divider"></div>

          <div className="profile-details-section">

            <h3>Personal Information</h3>

            <div className="profile-detail-grid">

              <div className="profile-detail-item">
                <span className="profile-detail-icon">ID</span>
                <div>
                  <label>User ID</label>
                  <strong>{user.id}</strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <span className="profile-detail-icon">N</span>
                <div>
                  <label>Full Name</label>
                  <strong>{user.name}</strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <span className="profile-detail-icon">@</span>
                <div>
                  <label>Email Address</label>
                  <strong>{user.email}</strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <span className="profile-detail-icon">D</span>
                <div>
                  <label>Account Created</label>
                  <strong>
                    {user.created_at
                      ? new Date(user.created_at).toLocaleDateString()
                      : "Not available"}
                  </strong>
                </div>
              </div>

            </div>
          </div>

          <div className="profile-action-section">

            <button
              className="profile-edit-btn"
              onClick={() => {
                setEditing(!editing);
                setChangingPassword(false);
                setError("");
                setSuccess("");
                setName(user.name);
                setEmail(user.email);
              }}
            >
              {editing ? "Cancel Editing" : "✎ Edit Profile"}
            </button>

            <button
              className="profile-password-btn"
              onClick={() => {
                setChangingPassword(!changingPassword);
                setEditing(false);
                setError("");
                setSuccess("");
              }}
            >
              {changingPassword ? "Cancel" : "♧ Change Password"}
            </button>

          </div>

        </div>

        

      </div>

      {/* Edit Profile Form */}
      {editing && (
        <div className="profile-form-card">

          <div className="profile-form-heading">
            <div>
              <span className="profile-tag">PERSONAL DETAILS</span>
              <h2>Edit Profile Information</h2>
              <p>Update your account information below.</p>
            </div>
            <span className="profile-form-icon">✎</span>
          </div>

          <form onSubmit={handleUpdateProfile}>

            <div className="profile-form-grid">

              <div className="profile-form-group">
                <label>Full Name</label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="profile-form-group">
                <label>Email Address</label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                />
              </div>

            </div>

            <button
              type="submit"
              className="profile-save-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>

          </form>
        </div>
      )}

      {/* Change Password Form */}
      {changingPassword && (
        <div className="profile-form-card">

          <div className="profile-form-heading">
            <div>
              <span className="profile-tag">ACCOUNT SECURITY</span>
              <h2>Change Password</h2>
              <p>Create a new password to secure your account.</p>
            </div>

            <span className="profile-form-icon">♧</span>
          </div>

          <form onSubmit={handleChangePassword}>

            <div className="profile-password-fields">

              <div className="profile-form-group">
                <label>Current Password</label>

                <div className="profile-password-wrapper">
                  <input
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                  >
                    {showCurrent ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="profile-form-group">
                <label>New Password</label>

                <div className="profile-password-wrapper">
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                  >
                    {showNew ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="profile-form-group">
                <label>Confirm New Password</label>

                <div className="profile-password-wrapper">
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                  >
                    {showConfirm ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

            </div>

            <div className="profile-password-note">
              Your new password must contain at least 8 characters.
            </div>

            <button
              type="submit"
              className="profile-save-btn"
              disabled={saving}
            >
              {saving ? "Updating..." : "Update Password"}
            </button>

          </form>
        </div>
      )}

    </div>
  );
}

export default Profile;
