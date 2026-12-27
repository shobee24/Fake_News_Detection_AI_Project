import axios from "axios";

// Flask Backend URL
const API = axios.create({
    baseURL: "http://127.0.0.1:5000/api",
    timeout: 60000,
    headers: {
        "Content-Type": "application/json"
    }
});


// =====================================
// AUTHENTICATION APIs
// =====================================

export const signupUser = (userData) => {
    return API.post("/auth/signup", userData);
};

export const loginUser = (loginData) => {
    return API.post("/auth/login", loginData);
};

export const getUserProfile = (userId) => {
    return API.get(`/auth/profile/${userId}`);
};

// Update Profile
export const updateUserProfile = (userId, userData) => {
    return API.put(`/auth/profile/${userId}`, userData);
};

// Change Password
export const changeUserPassword = (userId, passwordData) => {
    return API.post(`/auth/change-password/${userId}`, passwordData);
};


// =====================================
// NEWS DETECTION APIs
// =====================================

export const detectTextNews = (data) => {
    return API.post("/detection/text", data);
};

export const detectURLNews = (data) => {
    return API.post("/detection/url", data);
};

export const detectImageNews = (formData) => {
    return API.post(
        "/detection/image",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    );
};


// =====================================
// CHATBOT API
// =====================================

export const sendChatMessage = (chatData) => {
    return API.post("/chatbot/chat", chatData);
};


// =====================================
// TRENDING NEWS APIs
// =====================================

export const getTrendingNews = () => {
    return API.get("/trending/");
};

export const searchTrendingNews = (keyword) => {
    return API.get("/trending/search", {
        params: {
            keyword
        }
    });
};


// =====================================
// PREDICTION HISTORY APIs
// =====================================

export const getPredictionHistory = (userId) => {
    return API.get("/history/", {
        params: {
            user_id: userId
        }
    });
};

export const getHistoryDetails = (historyId, userId) => {
    return API.get(`/history/${historyId}`, {
        params: {
            user_id: userId
        }
    });
};

export const deletePredictionHistory = (historyId, userId) => {
    return API.delete(`/history/${historyId}`, {
        params: {
            user_id: userId
        }
    });
};

export const clearPredictionHistory = (userId) => {
    return API.delete("/history/clear", {
        data: {
            user_id: userId
        }
    });
};


// =====================================
// EXPORT API INSTANCE
// =====================================

export default API;