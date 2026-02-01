// js/auth-api.js - MongoDB API integration
const AuthAPI = (() => {
    const API_BASE = window.location.origin;

    const register = async (userData) => {
        try {
            const res = await fetch(`${API_BASE}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
            return await res.json();
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: 'Network error' };
        }
    };

    const login = async (email, password) => {
        try {
            const res = await fetch(`${API_BASE}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            return await res.json();
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Network error' };
        }
    };

    const getProfile = async (userId) => {
        try {
            const res = await fetch(`${API_BASE}/api/auth/profile/${userId}`);
            return await res.json();
        } catch (error) {
            console.error('Get profile error:', error);
            return { success: false, message: 'Network error' };
        }
    };

    const updateProfile = async (userId, data) => {
        try {
            const res = await fetch(`${API_BASE}/api/auth/profile/${userId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            return await res.json();
        } catch (error) {
            console.error('Update profile error:', error);
            return { success: false, message: 'Network error' };
        }
    };

    const createOrder = async (orderData) => {
        try {
            const res = await fetch(`${API_BASE}/api/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });
            return await res.json();
        } catch (error) {
            console.error('Create order error:', error);
            return { success: false, message: 'Network error' };
        }
    };

    const getUserOrders = async (userId) => {
        try {
            const res = await fetch(`${API_BASE}/api/orders/user/${userId}`);
            return await res.json();
        } catch (error) {
            console.error('Get orders error:', error);
            return { success: false, message: 'Network error' };
        }
    };

    const getAllOrders = async () => {
        try {
            const res = await fetch(`${API_BASE}/api/orders`);
            return await res.json();
        } catch (error) {
            console.error('Get all orders error:', error);
            return { success: false, message: 'Network error' };
        }
    };

    const addFavorite = async (favoriteData) => {
        try {
            const res = await fetch(`${API_BASE}/api/favorites`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(favoriteData)
            });
            return await res.json();
        } catch (error) {
            console.error('Add favorite error:', error);
            return { success: false, message: 'Network error' };
        }
    };

    const getUserFavorites = async (userId) => {
        try {
            const res = await fetch(`${API_BASE}/api/favorites/user/${userId}`);
            return await res.json();
        } catch (error) {
            console.error('Get favorites error:', error);
            return { success: false, message: 'Network error' };
        }
    };

    const removeFavorite = async (favoriteId) => {
        try {
            const res = await fetch(`${API_BASE}/api/favorites/${favoriteId}`, {
                method: 'DELETE'
            });
            return await res.json();
        } catch (error) {
            console.error('Remove favorite error:', error);
            return { success: false, message: 'Network error' };
        }
    };

    return {
        register,
        login,
        getProfile,
        updateProfile,
        createOrder,
        getUserOrders,
        getAllOrders,
        addFavorite,
        getUserFavorites,
        removeFavorite
    };
})();