
import React from "react";
import { NavLink } from "react-router-dom";

function Sidebar() {
    const menuItems = [
        { name: "Dashboard", path: "/dashboard", icon: "📊" },
        { name: "Trending News", path: "/trending", icon: "📰" },
        { name: "Text Detection", path: "/text-detection", icon: "📝" },
        { name: "URL Detection", path: "/url-detection", icon: "🔗" },
        { name: "Image Detection", path: "/image-detection", icon: "🖼️" },
        { name: "AI Chatbot", path: "/chatbot", icon: "🤖" },
        { name: "Prediction History", path: "/history", icon: "📚" },
        { name: "Profile", path: "/profile", icon: "👤" }
    ];

    return (
        <aside className="sidebar">
            
            <div className="sidebar-menu-heading">
                MAIN MENU
            </div>

            <nav className="sidebar-navigation">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `sidebar-link ${isActive ? "active" : ""}`
                        }
                    >
                        <span className="sidebar-icon">
                            {item.icon}
                        </span>

                        <span className="sidebar-label">
                            {item.name}
                        </span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-footer-icon">🛡️</div>
                <div>
                    <h4>Stay Informed</h4>
                    <p>Think before you share.</p>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
