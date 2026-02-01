// state.js - Manages application state (SIMPLIFIED)
const StateModule = (() => {
    let currentCategory = 'normal';
    let currentCustomFood = null;
    let selectedIngredients = {};
    let expandedItems = {};
    
    // Load cart from localStorage or initialize empty
    let cart = JSON.parse(localStorage.getItem('fastfood_cart')) || [];

    // User authentication state
    let currentUser = JSON.parse(localStorage.getItem('fastfood_currentUser')) || null;
    
    // Order history
    let orders = JSON.parse(localStorage.getItem('fastfood_orders')) || [];
    
    // Save cart to localStorage whenever it changes
    const saveCartToStorage = () => {
        localStorage.setItem('fastfood_cart', JSON.stringify(cart));
    };

    // Save user data
    const saveUserData = () => {
        if (currentUser) {
            localStorage.setItem('fastfood_currentUser', JSON.stringify(currentUser));
        }
        localStorage.setItem('fastfood_orders', JSON.stringify(orders));
    };

    return {
        getCurrentCategory: () => currentCategory,
        setCurrentCategory: (category) => { 
            currentCategory = category; 
            // Reset expanded items when switching categories to prevent freezing
            expandedItems = {};
        },
        
        getCurrentCustomFood: () => currentCustomFood,
        setCurrentCustomFood: (food) => { currentCustomFood = food; },
        
        getSelectedIngredients: () => selectedIngredients,
        setSelectedIngredients: (ingredients) => { selectedIngredients = ingredients; },
        updateSelectedIngredient: (ingredientId, amount) => { 
            selectedIngredients[ingredientId] = amount; 
        },
        resetSelectedIngredients: () => { selectedIngredients = {}; },
        
        getExpandedItems: () => expandedItems,
        setExpandedItems: (items) => { expandedItems = items; },
        toggleExpandedItem: (itemId) => { 
            // Close all other expanded items when opening a new one
            Object.keys(expandedItems).forEach(id => {
                if (expandedItems[id] && id != itemId) {
                    expandedItems[id] = false;
                }
            });
            expandedItems[itemId] = !expandedItems[itemId]; 
        },
        resetExpandedItems: () => { expandedItems = {}; },
        
        // Cart methods
        getCart: () => cart,
        addToCart: (item) => {
            cart.push({
                ...item,
                id: Date.now(), // Unique ID for cart item
                timestamp: new Date().toLocaleString()
            });
            saveCartToStorage();
        },
        removeFromCart: (itemId) => {
            cart = cart.filter(item => item.id !== itemId);
            saveCartToStorage();
        },
        clearCart: () => {
            cart = [];
            saveCartToStorage();
        },
        getCartTotal: () => {
            return cart.reduce((total, item) => total + item.price, 0);
        },

        // User authentication methods
        getCurrentUser: () => currentUser,
        loginUser: (userData) => {
            currentUser = userData;
            saveUserData();
        },
        logoutUser: () => {
            currentUser = null;
            saveUserData();
        },
        registerUser: (userData) => {
            currentUser = userData;
            saveUserData();
        },

        // Order methods
        getOrders: () => {
            if (!currentUser) return [];
            return orders.filter(order => order.userId === currentUser.id);
        },
        getAllOrders: () => {
            return orders;
        },
        addOrder: (orderData) => {
            // Save orders for guest users too
            const order = {
                id: orderData.id || Date.now(),
                userId: orderData.userId || (currentUser ? currentUser.id : 'guest'),
                items: orderData.items || [],
                total: orderData.total || 0,
                paymentRef: orderData.paymentRef || '',
                status: orderData.status || 'New Order',
                date: orderData.date || new Date().toISOString(),
                deliveryType: orderData.deliveryType || 'pickup'
            };

            orders.push(order);
            saveUserData();
            return true;
        },

        // User stats method
        getUserStats: () => {
            if (!currentUser) return null;
            
            const userOrders = orders.filter(order => order.userId === currentUser.id);
            
            return {
                totalOrders: userOrders.length,
                totalSpent: userOrders.reduce((total, order) => total + order.total, 0),
                joinDate: currentUser.joinDate
            };
        },

        // Check if current user is admin
        isAdmin: () => {
            return currentUser && currentUser.role === 'admin';
        },
        
        // Check if current user is staff
        isStaff: () => {
            return currentUser && currentUser.role === 'staff';
        }
    };
})();