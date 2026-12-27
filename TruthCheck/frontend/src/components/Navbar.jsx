
import React, { useState } from "react";
import {
    NavLink,
    useNavigate
} from "react-router-dom";

function Navbar() {

    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    // Get logged-in user safely
    let user = null;

    try {
        user = JSON.parse(
            localStorage.getItem("truthcheck_user") || "null"
        );
    } catch {
        user = null;
    }

    // Logout function
    const handleLogout = () => {
        localStorage.removeItem("truthcheck_user");
        navigate("/login");
    };

    // Navigation links
    const navigationItems = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: "▦"
        },
        {
            name: "Trending News",
            path: "/trending",
            icon: "▤"
        },
        {
            name: "Text Detection",
            path: "/text-detection",
            icon: "✎"
        },
        {
            name: "URL Detection",
            path: "/url-detection",
            icon: "↗"
        },
        {
            name: "Image Detection",
            path: "/image-detection",
            icon: "▧"
        },
        
        {
            name: "Prediction History",
            path: "/history",
            icon: "◷"
        }
    ];

    const closeMenu = () => {
        setMenuOpen(false);
    };

    return (
        <header className="tc-header">

            {/* TOP BRAND AND ACCOUNT BAR */}
            <div className="tc-header-main">

                {/* Logo and Brand */}
                <div
                    className="tc-brand"
                    onClick={() => navigate("/dashboard")}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            navigate("/dashboard");
                        }
                    }}
                >

                    <div className="tc-brand-logo">
                        TC
                    </div>

                    <div className="tc-brand-details">
                        <h2>TruthCheck</h2>
                        <p>AI News Verification Platform</p>
                    </div>

                </div>


                {/* Right Account Section */}
                <div className="tc-account-section">

                    <div className="tc-welcome">

                        <span className="tc-welcome-icon">
                            👋
                        </span>

                        <div>
                            <p>Welcome back,</p>
                            <h4>{user?.name || "User"}</h4>
                        </div>

                    </div>


                    <button
                        className="tc-profile-button"
                        onClick={() => {
                            navigate("/profile");
                            closeMenu();
                        }}
                    >
                        <span>♙</span>
                        Profile
                    </button>


                    <button
                        className="tc-logout-button"
                        onClick={handleLogout}
                    >
                        <span>↪</span>
                        Logout
                    </button>


                    {/* Mobile Menu Button */}
                    <button
                        className="tc-mobile-toggle"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle navigation menu"
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? "✕" : "☰"}
                    </button>

                </div>

            </div>


            {/* HORIZONTAL NAVIGATION BAR */}
            <nav
                className={`tc-navigation ${
                    menuOpen ? "tc-navigation-open" : ""
                }`}
            >

                <div className="tc-navigation-inner">

                    {navigationItems.map((item) => (

                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={closeMenu}
                            className={({ isActive }) =>
                                `tc-nav-link ${
                                    isActive ? "active" : ""
                                }`
                            }
                        >

                            <span className="tc-nav-icon">
                                {item.icon}
                            </span>

                            <span>
                                {item.name}
                            </span>

                        </NavLink>

                    ))}

                    {/* Profile link on mobile navigation */}
                    <NavLink
                        to="/profile"
                        onClick={closeMenu}
                        className={({ isActive }) =>
                            `tc-nav-link tc-mobile-profile-link ${
                                isActive ? "active" : ""
                            }`
                        }
                    >
                        <span className="tc-nav-icon">♙</span>
                        <span>Profile</span>
                    </NavLink>

                </div>

            </nav>

        </header>
    );
}

export default Navbar;
