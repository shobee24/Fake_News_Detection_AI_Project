
import React from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

// Import Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import TrendingNews from "./pages/TrendingNews";
import TextDetection from "./pages/TextDetection";
import URLDetection from "./pages/URLDetection";
import ImageDetection from "./pages/ImageDetection";
import History from "./pages/History";
import Profile from "./pages/Profile";

// Import Components
import Navbar from "./components/Navbar";
import Chatbot from "./components/Chatbot";

// Main Layout
function MainLayout({ children }) {

    return (
        <div className="app-layout">

            {/* Common Navigation */}
            <Navbar />

            {/* Main Page Content */}
            <main className="page-content">
                {children}
            </main>

            {/* Floating Chatbot - Available on All Pages */}
            <Chatbot />

        </div>
    );
}

// Main App
function App() {

    return (
        <BrowserRouter>

            <Routes>

                {/* Authentication Pages */}

                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/signup"
                    element={<Signup />}
                />

                {/* Dashboard */}

                <Route
                    path="/dashboard"
                    element={
                        <MainLayout>
                            <Dashboard />
                        </MainLayout>
                    }
                />

                {/* Trending News */}

                <Route
                    path="/trending"
                    element={
                        <MainLayout>
                            <TrendingNews />
                        </MainLayout>
                    }
                />

                {/* Text Detection */}

                <Route
                    path="/text-detection"
                    element={
                        <MainLayout>
                            <TextDetection />
                        </MainLayout>
                    }
                />

                {/* URL Detection */}

                <Route
                    path="/url-detection"
                    element={
                        <MainLayout>
                            <URLDetection />
                        </MainLayout>
                    }
                />

                {/* Image Detection */}

                <Route
                    path="/image-detection"
                    element={
                        <MainLayout>
                            <ImageDetection />
                        </MainLayout>
                    }
                />

                {/* Prediction History */}

                <Route
                    path="/history"
                    element={
                        <MainLayout>
                            <History />
                        </MainLayout>
                    }
                />

                {/* User Profile */}

                <Route
                    path="/profile"
                    element={
                        <MainLayout>
                            <Profile />
                        </MainLayout>
                    }
                />

                {/* Old Chatbot URL */}
                <Route
                    path="/chatbot"
                    element={<Navigate to="/dashboard" replace />}
                />

                {/* Unknown Route */}

                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
