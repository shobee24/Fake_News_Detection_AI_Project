
import React, { useEffect, useState } from "react";

import {
    getPredictionHistory,
    deletePredictionHistory,
    clearPredictionHistory
} from "../services/api";


function History() {

    // Get logged-in user safely
    let user = null;

    try {
        user = JSON.parse(
            localStorage.getItem("truthcheck_user") || "null"
        );
    } catch {
        user = null;
    }

    // States
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [deletingId, setDeletingId] = useState(null);
    const [clearing, setClearing] = useState(false);


    // Fetch prediction history
    const loadHistory = async () => {

        if (!user?.id) {
            setError("Please log in to view prediction history.");
            setLoading(false);
            return;
        }

        try {

            setLoading(true);
            setError("");

            const response = await getPredictionHistory(user.id);

            setHistory(response.data.history || []);

        } catch (err) {

            console.error("History Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load prediction history."
            );

        } finally {

            setLoading(false);

        }

    };


    useEffect(() => {
        loadHistory();
    }, []);


    // Delete individual prediction
    const handleDelete = async (historyId) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this prediction?"
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {

            setDeletingId(historyId);

            await deletePredictionHistory(historyId, user.id);

            setHistory(previous =>
                previous.filter(item => item.id !== historyId)
            );

            setMessage("Prediction deleted successfully.");

        } catch (err) {

            console.error("Delete Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to delete prediction."
            );

        } finally {

            setDeletingId(null);

        }

    };


    // Clear all prediction history
    const handleClearHistory = async () => {

        if (history.length === 0) return;

        const confirmed = window.confirm(
            "Are you sure you want to clear all prediction history?"
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {

            setClearing(true);

            await clearPredictionHistory(user.id);

            setHistory([]);

            setMessage(
                "All prediction history cleared successfully."
            );

        } catch (err) {

            console.error("Clear History Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to clear prediction history."
            );

        } finally {

            setClearing(false);

        }

    };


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


    // Prediction badge
    const getPredictionClass = (prediction) => {

        const value = prediction?.toUpperCase();

        if (value === "REAL") return "history-real";

        if (value === "FAKE") return "history-fake";

        return "history-unverified";

    };


    // Input type icon
    const getInputIcon = (type) => {

        const value = type?.toLowerCase();

        if (value?.includes("text")) return "T";

        if (value?.includes("url")) return "↗";

        if (value?.includes("image")) return "▧";

        return "•";

    };


    // Loading screen
    if (loading) {

        return (

            <div className="history-loading">

                <div className="history-spinner"></div>

                <p>
                    Loading prediction history...
                </p>

            </div>

        );

    }


    return (

        <div className="history-page">


            {/* Hero Section */}

            <div className="history-hero">

                <div>

                    <span className="history-tag">
                        ACTIVITY OVERVIEW
                    </span>

                    <h1>
                        Prediction History
                    </h1>

                    <p>
                        Track, review and manage your previous
                        news verification results.
                    </p>

                </div>

                <div className="history-hero-icon">
                    ◷
                </div>

            </div>


            {/* Notifications */}

            {error && (

                <div className="history-alert history-alert-error">
                    ⚠ {error}
                </div>

            )}

            {message && (

                <div className="history-alert history-alert-success">
                    ✓ {message}
                </div>

            )}


            {/* Statistics */}

            <div className="history-stats-grid">


                {/* Total Predictions */}

                <div className="history-stat-card">

                    <div className="history-stat-icon purple">
                        ▤
                    </div>

                    <div>

                        <p>
                            Total Predictions
                        </p>

                        <h2>
                            {history.length}
                        </h2>

                        <span>
                            All analyzed records
                        </span>

                    </div>

                </div>


                {/* Real News */}

                <div className="history-stat-card">

                    <div className="history-stat-icon green">
                        ✓
                    </div>

                    <div>

                        <p>
                            Real News
                        </p>

                        <h2>
                            {realCount}
                        </h2>

                        <span>
                            Predicted as real
                        </span>

                    </div>

                </div>


                {/* Fake News */}

                <div className="history-stat-card">

                    <div className="history-stat-icon red">
                        ✕
                    </div>

                    <div>

                        <p>
                            Fake News
                        </p>

                        <h2>
                            {fakeCount}
                        </h2>

                        <span>
                            Predicted as fake
                        </span>

                    </div>

                </div>


                {/* Unverified */}

                <div className="history-stat-card">

                    <div className="history-stat-icon orange">
                        ?
                    </div>

                    <div>

                        <p>
                            Unverified
                        </p>

                        <h2>
                            {unverifiedCount}
                        </h2>

                        <span>
                            Needs further review
                        </span>

                    </div>

                </div>


            </div>


            {/* History Section */}

            <div className="history-main-card">


                <div className="history-section-header">

                    <div>

                        <h2>
                            Previous Predictions
                        </h2>

                        <p>
                            Your news analysis activity and results.
                        </p>

                    </div>


                    <button
                        className="history-clear-btn"
                        onClick={handleClearHistory}
                        disabled={history.length === 0 || clearing}
                    >

                        {clearing
                            ? "Clearing..."
                            : "⌫ Clear All History"}

                    </button>

                </div>


                {/* Empty State */}

                {history.length === 0 ? (

                    <div className="history-empty-state">

                        <div className="history-empty-icon">
                            ▤
                        </div>

                        <h3>
                            No Prediction History Found
                        </h3>

                        <p>
                            Your previous news detection results
                            will appear here.
                        </p>

                    </div>

                ) : (


                    /* History Table */

                    <div className="history-table-wrapper">

                        <table className="history-modern-table">

                            <thead>

                                <tr>

                                    <th>ID</th>

                                    <th>Input Type</th>

                                    <th>News Content</th>

                                    <th>Prediction</th>

                                    <th>Confidence</th>

                                    <th>Date & Time</th>

                                    <th>Action</th>

                                </tr>

                            </thead>


                            <tbody>

                                {history.map(item => (

                                    <tr key={item.id}>

                                        <td>

                                            <span className="history-id">
                                                #{item.id}
                                            </span>

                                        </td>


                                        <td>

                                            <span className="history-input-type">

                                                <span>
                                                    {getInputIcon(item.input_type)}
                                                </span>

                                                {item.input_type}

                                            </span>

                                        </td>


                                        <td className="history-content-cell">

                                            {item.input_content?.length > 100
                                                ? item.input_content.substring(0, 100) + "..."
                                                : item.input_content || "-"}

                                        </td>


                                        <td>

                                            <span
                                                className={`history-prediction-badge ${getPredictionClass(item.prediction)}`}
                                            >

                                                {item.prediction}

                                            </span>

                                        </td>


                                        <td>

                                            <strong className="history-confidence">
                                                {item.confidence}%
                                            </strong>

                                        </td>


                                        <td className="history-date">

                                            {item.created_at
                                                ? new Date(item.created_at).toLocaleString()
                                                : "-"}

                                        </td>


                                        <td>

                                            <button
                                                className="history-delete-btn"
                                                onClick={() => handleDelete(item.id)}
                                                disabled={
                                                    deletingId === item.id || clearing
                                                }
                                            >

                                                {deletingId === item.id
                                                    ? "Deleting..."
                                                    : "Delete"}

                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}


                {/* Table Footer */}

                {history.length > 0 && (

                    <div className="history-table-footer">

                        Showing {history.length} prediction
                        {history.length !== 1 ? "s" : ""}

                    </div>

                )}

            </div>


        </div>

    );

}


export default History;
