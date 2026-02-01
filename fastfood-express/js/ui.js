// ui.js - Handles all DOM manipulation and UI updates (SIMPLIFIED)
const UIModule = (() => {
    // Cache DOM elements
    const elements = {
        mainMenu: document.getElementById('main-menu'),
        buildPage: document.getElementById('build-page'),
        menuItemsContainer: document.getElementById('menu-items-container'),
        categoryButtons: document.querySelectorAll('.category-btn'),
        backButton: document.getElementById('back-btn'),
        buildFoodName: document.getElementById('build-food-name'),
        ingredientsContainer: document.getElementById('ingredients-container'),
        baseFood: document.getElementById('base-food'),
        foodVisualization: document.getElementById('food-visualization'),
        selectedIngredientsList: document.getElementById('selected-ingredients-list'),
        totalPriceElement: document.getElementById('total-price'),
        saveButton: document.getElementById('save-btn'),
        resetButton: document.getElementById('reset-btn'),
        addCartButton: document.getElementById('add-cart-btn'),
        cartIcon: document.querySelector('.cart-icon'),
        // Off-canvas menu elements
        menuToggle: document.getElementById('menu-toggle'),
        closeMenu: document.getElementById('close-menu'),
        offCanvasOverlay: document.getElementById('off-canvas-overlay'),
        offCanvasMenu: document.getElementById('off-canvas-menu'),
        viewCartBtn: document.getElementById('view-cart-btn'),
        checkoutPreviewBtn: document.getElementById('checkout-preview-btn'),
        cartPreview: document.getElementById('cart-preview'),
        cartPreviewTotal: document.getElementById('cart-preview-total')
    };

    // Track event listeners to prevent duplicates
    let eventListeners = [];
    let modalEventListeners = [];
    let currentModalOverlay = null;

    // Clean up event listeners
    const cleanupEventListeners = () => {
        eventListeners.forEach(({ element, event, handler }) => {
            element.removeEventListener(event, handler);
        });
        eventListeners = [];
    };

    // Clean up modal event listeners
    const cleanupModalEventListeners = () => {
        modalEventListeners.forEach(({ element, event, handler }) => {
            element.removeEventListener(event, handler);
        });
        modalEventListeners = [];
    };

    // Add event listener with tracking
    const addTrackedEventListener = (element, event, handler) => {
        element.addEventListener(event, handler);
        eventListeners.push({ element, event, handler });
    };

    // Add modal event listener with tracking
    const addModalEventListener = (element, event, handler) => {
        element.addEventListener(event, handler);
        modalEventListeners.push({ element, event, handler });
    };

    // Remove modal safely
    const removeModal = () => {
        if (currentModalOverlay && document.body.contains(currentModalOverlay)) {
            document.body.removeChild(currentModalOverlay);
            currentModalOverlay = null;
        }
        cleanupModalEventListeners();
    };

    // Initialize cart count badge
    const initCart = () => {
        updateCartCountBadge();
    };

    // Off-canvas menu methods
    const initOffCanvasMenu = () => {
        const menuToggle = document.getElementById('menu-toggle');
        const closeMenu = document.getElementById('close-menu');
        const offCanvasOverlay = document.getElementById('off-canvas-overlay');
        const offCanvasMenu = document.getElementById('off-canvas-menu');
        const viewCartBtn = document.getElementById('view-cart-btn');
        const checkoutPreviewBtn = document.getElementById('checkout-preview-btn');

        // Menu toggle
        menuToggle.addEventListener('click', () => {
            offCanvasOverlay.classList.add('active');
            offCanvasMenu.classList.add('active');
            updateCartPreview();
        });

        // Close menu
        closeMenu.addEventListener('click', closeOffCanvasMenu);
        offCanvasOverlay.addEventListener('click', closeOffCanvasMenu);

        // View full cart from preview
        viewCartBtn.addEventListener('click', () => {
            closeOffCanvasMenu();
            showCartModal();
        });

        // Checkout from preview
        checkoutPreviewBtn.addEventListener('click', () => {
            closeOffCanvasMenu();
            handleCheckout();
        });

        // Account option buttons
        document.getElementById('login-btn').addEventListener('click', () => {
            closeOffCanvasMenu();
            showLoginModal();
        });

        document.getElementById('order-history-btn').addEventListener('click', () => {
            closeOffCanvasMenu();
            showOrderHistory();
        });
    };

    const closeOffCanvasMenu = () => {
        const offCanvasOverlay = document.getElementById('off-canvas-overlay');
        const offCanvasMenu = document.getElementById('off-canvas-menu');
        
        offCanvasOverlay.classList.remove('active');
        offCanvasMenu.classList.remove('active');
    };

    const updateCartPreview = () => {
        const cartPreview = document.getElementById('cart-preview');
        const cartPreviewTotal = document.getElementById('cart-preview-total');
        const cart = StateModule.getCart();
        
        if (cart.length === 0) {
            cartPreview.innerHTML = '<div class="empty-cart-preview">سبد خرید شما خالی است</div>';
            cartPreviewTotal.textContent = '۰ ریال';
            return;
        }
        
        // Show last 3 items
        const recentItems = cart.slice(-3);
        cartPreview.innerHTML = recentItems.map(item => `
            <div class="cart-preview-item">
                <span class="cart-preview-item-emoji">${item.emoji}</span>
                <div class="cart-preview-item-details">
                    <span class="cart-preview-item-name">${item.name.length > 20 ? item.name.substring(0, 20) + '...' : item.name}</span>
                    <span class="cart-preview-item-price">${item.price.toLocaleString()} ریال</span>
                </div>
            </div>
        `).join('');
        
        const total = StateModule.getCartTotal();
        cartPreviewTotal.textContent = `${total.toLocaleString()} ریال`;
    };

    const updateCartCountBadge = () => {
        const cartCountBadge = document.querySelector('.cart-count-badge');
        const cart = StateModule.getCart();
        
        if (cartCountBadge) {
            cartCountBadge.textContent = cart.length;
            cartCountBadge.style.display = cart.length > 0 ? 'flex' : 'none';
        }
    };

    const updateCartCount = () => {
        updateCartCountBadge();
    };

    // Account feature methods
    const showLoginModal = () => {
        AuthModule.showAuthModal();
    };

    const showOrderHistory = () => {
        const user = StateModule.getCurrentUser();
        if (!user) {
            showToast('لطفاً برای مشاهده تاریخچه سفارشات وارد شوید', 'warning');
            AuthModule.showAuthModal();
            return;
        }
        
        const orders = StateModule.getOrders();
        if (orders.length === 0) {
            showToast('تاریخچه سفارشی یافت نشد', 'info');
            return;
        }
        
        // Create order history modal
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="cart-modal">
                <div class="cart-header">
                    <h2>تاریخچه سفارشات</h2>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="cart-items">
                    ${orders.map(order => `
                        <div class="order-item">
                            <div class="order-header">
                                <span class="order-id">سفارش شماره ${order.id}</span>
                                <span class="order-date">${new Date(order.date).toLocaleDateString('fa-IR')}</span>
                            </div>
                            <div class="order-items">
                                ${order.items.map(item => `
                                    <div class="order-item-detail">
                                        <span class="item-emoji">${item.emoji}</span>
                                        <span class="item-name">${item.name}</span>
                                        <span class="item-price">${item.price.toLocaleString()} ریال</span>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="order-total">
                                مجموع: ${order.total.toLocaleString()} ریال
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add event listeners
        modal.querySelector('.close-modal').addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    };

    const updateProfileModal = async () => {
        const user = StateModule.getCurrentUser();
        if (!user) return;
        
        // Try to fetch updated profile from MongoDB
        try {
            const response = await fetch(`${window.location.origin}/api/auth/profile/${user._id}`);
            const result = await response.json();
            
            if (result.success) {
                const userData = result.user;
                
                // Update user info
                document.getElementById('profile-name').textContent = userData.name;
                document.getElementById('profile-email').textContent = userData.email;
                document.getElementById('profile-role').textContent = 
                    userData.role === 'admin' ? 'مدیر سیستم' : 
                    (userData.role === 'staff' ? 'کارمند' : 'کاربر');
                
                // Format join date
                const joinDate = new Date(userData.joinDate);
                document.getElementById('member-since').textContent = joinDate.toLocaleDateString('fa-IR');
                
                // Update stats from MongoDB
                if (userData.stats) {
                    document.getElementById('total-orders').textContent = userData.stats.totalOrders;
                    document.getElementById('total-spent').textContent = `${userData.stats.totalSpent.toLocaleString()} ریال`;
                } else {
                    document.getElementById('total-orders').textContent = '0';
                    document.getElementById('total-spent').textContent = '۰ ریال';
                }
            }
        } catch (error) {
            console.error('Fetch profile error:', error);
            // Fallback to localStorage data
            document.getElementById('profile-name').textContent = user.name;
            document.getElementById('profile-email').textContent = user.email;
            document.getElementById('profile-role').textContent = 
                user.role === 'admin' ? 'مدیر سیستم' : 
                (user.role === 'staff' ? 'کارمند' : 'کاربر');
            
            const joinDate = new Date(user.joinDate);
            document.getElementById('member-since').textContent = joinDate.toLocaleDateString('fa-IR');
            
            const stats = StateModule.getUserStats();
            if (stats) {
                document.getElementById('total-orders').textContent = stats.totalOrders;
                document.getElementById('total-spent').textContent = `${stats.totalSpent.toLocaleString()} ریال`;
            } else {
                document.getElementById('total-orders').textContent = '0';
                document.getElementById('total-spent').textContent = '۰ ریال';
            }
        }

        // Show/hide admin panel button based on role
        const adminPanelBtn = document.getElementById('admin-panel-btn');
        if (adminPanelBtn) {
            if (user.role === 'admin') {
                adminPanelBtn.style.display = 'flex';
            } else {
                adminPanelBtn.style.display = 'none';
            }
        }
    };

    const renderMenuItems = (category) => {
        // Clean up previous event listeners
        cleanupEventListeners();
        
        // Check if user is staff or admin - show appropriate panel
        const user = StateModule.getCurrentUser();
        if (user && (user.role === 'staff' || user.role === 'admin')) {
            if (user.role === 'staff') {
                showStaffPanel();
            } else if (user.role === 'admin') {
                // Hide cart for admin
                const cartIcon = document.querySelector('.cart-icon');
                if (cartIcon) cartIcon.style.display = 'none';
            }
            return;
        }
        
        elements.menuItemsContainer.innerHTML = '';
        const items = DataModule.getMenuData()[category];
        
        items.forEach(item => {
            const menuItem = createMenuItem(item, category);
            elements.menuItemsContainer.appendChild(menuItem);
        });
        
        attachMenuEventListeners(category);
    };

    const createMenuItem = (item, category) => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        const isExpanded = StateModule.getExpandedItems()[item.id] || false;
        
        menuItem.innerHTML = `
            <div class="menu-item-header" data-id="${item.id}">
                <div>
                    <div class="item-name">${item.name}</div>
                    <div class="item-price">${(item.price || item.basePrice).toLocaleString()} ریال</div>
                </div>
                <div class="item-emoji">${item.emoji}</div>
            </div>
            <div class="item-details" id="details-${item.id}" ${isExpanded ? 'style="max-height: 500px; padding-bottom: 1.2rem;"' : ''}>
                <div class="item-description">${item.description}</div>
                <button class="add-btn" data-id="${item.id}">
                    ${category === 'normal' ? 'افزودن به سبد' : 'سفارشی سازی'}
                </button>
            </div>
        `;
        return menuItem;
    };

    const attachMenuEventListeners = (category) => {
        // Header click for expand/collapse
        document.querySelectorAll('.menu-item-header').forEach(header => {
            addTrackedEventListener(header, 'click', (e) => {
                if (e.target.classList.contains('add-btn')) return;
                const itemId = parseInt(header.dataset.id);
                toggleMenuItemExpansion(itemId);
            });
        });

        // Add button click
        document.querySelectorAll('.add-btn').forEach(button => {
            addTrackedEventListener(button, 'click', (e) => {
                e.stopPropagation();
                const itemId = parseInt(e.target.dataset.id);
                handleAddButtonClick(category, itemId);
            });
        });
    };

    const toggleMenuItemExpansion = (itemId) => {
        const details = document.getElementById(`details-${itemId}`);
        StateModule.toggleExpandedItem(itemId);
        const isExpanded = StateModule.getExpandedItems()[itemId];
        
        if (isExpanded) {
            details.style.maxHeight = '500px';
            details.style.paddingBottom = '1.2rem';
        } else {
            details.style.maxHeight = '0';
            details.style.paddingBottom = '0';
        }
    };

    const showBuildPage = (foodId) => {
    const currentCustomFood = DataModule.findMenuItem('custom', foodId);
    StateModule.setCurrentCustomFood(currentCustomFood);
    
    // Start with ONLY default ingredients (others start at 0)
    StateModule.resetSelectedIngredients();
    MainModule.setDefaultAmounts();
    
    elements.buildFoodName.textContent = currentCustomFood.name;
    elements.mainMenu.style.display = 'none';
    elements.buildPage.style.display = 'block';
    elements.baseFood.textContent = DataModule.getIngredientsData()[foodId].base;
    
    // Clear previous emoji container
    const emojiContainer = document.getElementById('emoji-row-container');
    if (emojiContainer) {
        emojiContainer.innerHTML = '';
    }
    
    renderIngredients(foodId);
    updateVisualization();
    updateSelectedIngredients();
    
    // Show message about defaults
    showToast('بعضی از مواد  اولیه در حالت پیشفرض موجود هستند.در صورت نیاز حذف کنید.', 'info', 5000);
    };

    const renderIngredients = (foodId) => {
        elements.ingredientsContainer.innerHTML = '';
        const categories = DataModule.getIngredientsData()[foodId].categories;
        
        categories.forEach(category => {
            const categoryElement = createCategoryElement(category, foodId);
            elements.ingredientsContainer.appendChild(categoryElement);
        });
        
        attachIngredientEventListeners(foodId);
    };

    // In ui.js - Update the createCategoryElement function:
    
    const createCategoryElement = (category, foodId) => {
    const categoryElement = document.createElement('div');
    categoryElement.className = 'ingredient-category';
    
    const selectedIngredients = StateModule.getSelectedIngredients();
    
    const ingredientsHTML = category.ingredients.map(ingredient => {
        const currentAmount = selectedIngredients[ingredient.id] || (ingredient.default || 0);
        const percentage = (currentAmount / ingredient.max) * 100;
        const defaultPercentage = ingredient.default ? (ingredient.default / ingredient.max) * 100 : 0;
        
        // Calculate if current amount is different from default
        const isDefault = ingredient.default !== undefined ? currentAmount === ingredient.default : false;
        
        return `
            <div class="ingredient-item ${currentAmount > 0 ? 'selected' : ''}" 
                 data-id="${ingredient.id}" 
                 data-max="${ingredient.max}"
                 data-default="${ingredient.default || 0}">
                <div class="ingredient-emoji">${ingredient.emoji}</div>
                <div class="ingredient-name">${ingredient.name}</div>
                <div class="ingredient-default">
                    ${ingredient.measurement || 'per serving'}
                    ${ingredient.default !== undefined ? `<br><small class="default-text">(  پیشفرض : ${ingredient.default})</small>` : ''}
                </div>
                <div class="ingredient-controls">
                    <button class="control-btn minus" data-id="${ingredient.id}">−</button>
                    <div class="volume-control">
                        <div class="volume-bar-container">
                            <div class="volume-bar" id="bar-${ingredient.id}" style="width: ${percentage}%"></div>
                            ${ingredient.default !== undefined && ingredient.default > 0 ? 
                                `<div class="slider-default-marker" style="left: ${defaultPercentage}%"></div>` 
                                : ''}
                        </div>
                        <div class="volume-text" id="volume-text-${ingredient.id}">
                            <span class="current-amount">${currentAmount}</span>
                            <span class="default-amount">/${ingredient.max} 
                                ${ingredient.default !== undefined && isDefault ? '<span class="default-text">( پیشفرض )</span>' : ''}
                                ${ingredient.default === undefined ? '<span class="optional-text">(انتخابی)</span>' : ''}
                            </span>
                        </div>
                    </div>
                    <button class="control-btn plus" data-id="${ingredient.id}">+</button>
                </div>
            </div>
        `;
    }).join('');
    
    categoryElement.innerHTML = `
        <div class="category-header">
            <div class="category-title">${category.name}</div>
            <div class="category-toggle">▼</div>
        </div>
        <div class="ingredients-list" id="ingredients-${category.name.replace(/\s+/g, '-')}">
                    ${ingredientsHTML}
                </div>`;
            return categoryElement;
        };

    const attachIngredientEventListeners = (foodId) => {
        // Category headers
        document.querySelectorAll('.category-header').forEach(header => {
            addTrackedEventListener(header, 'click', () => {
                const ingredientsList = header.nextElementSibling;
                const toggle = header.querySelector('.category-toggle');
                
                if (ingredientsList.classList.contains('expanded')) {
                    ingredientsList.classList.remove('expanded');
                    toggle.classList.remove('rotated');
                } else {
                    ingredientsList.classList.add('expanded');
                    toggle.classList.add('rotated');
                }
            });
        });

        // Minus buttons
        document.querySelectorAll('.control-btn.minus').forEach(btn => {
            addTrackedEventListener(btn, 'click', (e) => {
                e.stopPropagation();
                const ingredientId = parseInt(e.target.dataset.id);
                MainModule.adjustIngredient(ingredientId, -1);
            });
        });

        // Plus buttons
        document.querySelectorAll('.control-btn.plus').forEach(btn => {
            addTrackedEventListener(btn, 'click', (e) => {
                e.stopPropagation();
                const ingredientId = parseInt(e.target.dataset.id);
                MainModule.adjustIngredient(ingredientId, 1);
            });
        });

        // Simple slider functionality
        setupVolumeSliders(foodId);
    };

    const setupVolumeSliders = (foodId) => {
        const volumeBars = document.querySelectorAll('.volume-bar-container');
        
        volumeBars.forEach(container => {
            container.addEventListener('click', (e) => {
                const rect = container.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const percentage = (clickX / rect.width) * 100;
                
                const ingredientId = parseInt(container.closest('.ingredient-item').dataset.id);
                const ingredient = DataModule.findIngredient(foodId, ingredientId);
                
                if (ingredient) {
                    let newAmount = Math.round((percentage / 100) * ingredient.max);
                    
                    // Ensure amount is within bounds
                    newAmount = Math.max(0, Math.min(newAmount, ingredient.max));
                    
                    const currentAmount = StateModule.getSelectedIngredients()[ingredientId] || 0;
                    const change = newAmount - currentAmount;
                    
                    if (change !== 0) {
                        MainModule.adjustIngredient(ingredientId, change);
                    }
                }
            });
        });
    };

    const updateIngredientUI = (ingredientId, newAmount, ingredient) => {
        const countElement = document.getElementById(`count-${ingredientId}`);
        const barElement = document.getElementById(`bar-${ingredientId}`);
        const volumeTextElement = document.getElementById(`volume-text-${ingredientId}`);
        const ingredientItem = document.querySelector(`.ingredient-item[data-id="${ingredientId}"]`);
        
        if (countElement) countElement.textContent = newAmount;
        if (barElement) {
            const percentage = (newAmount / ingredient.max) * 100;
            barElement.style.width = `${percentage}%`;
        }
        if (volumeTextElement) {
            const isDefault = newAmount === ingredient.default;
            volumeTextElement.innerHTML = `
                <span class="current-amount">${newAmount}</span>
                <span class="default-amount">/${ingredient.max} ${isDefault ? '<span class="default-text">(Default)</span>' : ''}</span>
            `;
        }
        
        if (ingredientItem) {
            // Update selected state
            if (newAmount > 0) {
                ingredientItem.classList.add('selected');
            } else {
                ingredientItem.classList.remove('selected');
            }
        }
    };

    const updateVisualization = () => {
        const selectedIngredients = StateModule.getSelectedIngredients();
        const currentCustomFood = StateModule.getCurrentCustomFood();
        
        // Get the emoji container
        let emojiContainer = document.getElementById('emoji-row-container');
        
        // If container doesn't exist, create it
        if (!emojiContainer) {
            emojiContainer = document.createElement('div');
            emojiContainer.className = 'emoji-row-container';
            emojiContainer.id = 'emoji-row-container';
            elements.foodVisualization.appendChild(emojiContainer);
        }
        
        // Clear the container
        emojiContainer.innerHTML = '';
        
        // Count total ingredients
        let totalIngredients = 0;
        Object.values(selectedIngredients).forEach(amount => {
            totalIngredients += amount;
        });
        
        // If no ingredients selected, show empty state
        if (totalIngredients === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-visualization';
            emptyState.innerHTML = `
                <div style="text-align: center; color: #9ca3af; padding: 20px;">
                    <div style="font-size: 2rem; margin-bottom: 10px;">➕</div>
                    <div>مواد تشکیل‌دهنده را در بالا اضافه کنید تا اینجا نمایش داده شوند</div>
                </div>
            `;
            emojiContainer.appendChild(emptyState);
            return;
        }
        
        // Create emoji row
        const emojiRow = document.createElement('div');
        emojiRow.className = 'emoji-row';
        
        // Get all ingredients with their emojis and counts
        const ingredientList = [];
        
        // Check all ingredients
        const ingredientsData = DataModule.getIngredientsData()[currentCustomFood.id];
        ingredientsData.categories.forEach(category => {
            category.ingredients.forEach(ingredient => {
                const currentAmount = selectedIngredients[ingredient.id] || 0;
                
                if (currentAmount > 0) {
                    ingredientList.push({
                        emoji: ingredient.emoji,
                        name: ingredient.name,
                        amount: currentAmount
                    });
                }
            });
        });
        
        // Build the HTML with plus signs
        let html = '';
        
        // Add base food
        html += `<span class="base-emoji">${elements.baseFood.textContent}</span>`;
        
        // Add plus sign after base if there are ingredients
        if (ingredientList.length > 0) {
            html += `<span class="plus-sign">+</span>`;
        }
        
        // Add ingredients with their counts
        ingredientList.forEach((ingredient, index) => {
            // Add the ingredient emoji with counter badge
            html += `
                <span class="ingredient-emoji" title="${ingredient.name}">
                    ${ingredient.emoji}
                    ${ingredient.amount > 1 ? `<span class="emoji-counter">${ingredient.amount}</span>` : ''}
                </span>
            `;
            
            // Add plus sign between ingredients
            if (index < ingredientList.length - 1) {
                html += `<span class="plus-sign">+</span>`;
            }
        });
        
        emojiRow.innerHTML = html;
        emojiContainer.appendChild(emojiRow);
        
        // Add click handlers to show ingredient details
        emojiContainer.querySelectorAll('.ingredient-emoji').forEach(emojiElement => {
            emojiElement.addEventListener('click', function() {
                const title = this.getAttribute('title');
                if (title) {
                    showToast(title, 'info');
                }
            });
        });
    };

    const updateSelectedIngredients = () => {
        elements.selectedIngredientsList.innerHTML = '';
        const totalPrice = calculateTotalPrice();
        const currentCustomFood = StateModule.getCurrentCustomFood();
        
        // Base item
        const baseItem = document.createElement('div');
        baseItem.className = 'selected-ingredient';
        baseItem.innerHTML = `
            <span>${currentCustomFood.name} Base</span>
            <span>${currentCustomFood.basePrice.toLocaleString()} ریال</span>
        `;
        elements.selectedIngredientsList.appendChild(baseItem);
        
        // Selected ingredients
        const selectedIngredients = StateModule.getSelectedIngredients();
        Object.keys(selectedIngredients).forEach(ingredientId => {
            const amount = selectedIngredients[ingredientId];
            if (amount > 0) {
                const ingredient = DataModule.findIngredient(currentCustomFood.id, parseInt(ingredientId));
                if (ingredient) {
                    const ingredientTotal = ingredient.price * amount;
                    const isDefault = amount === ingredient.default;
                    const ingredientItem = document.createElement('div');
                    ingredientItem.className = 'selected-ingredient';
                    
                    ingredientItem.innerHTML = `
                        <span>${ingredient.name} ${amount > 1 ? `(x${amount})` : ''} ${!isDefault ? `<small style="color: #f59e0b;">(Default: ${ingredient.default})</small>` : ''}</span>
                        <span>${ingredientTotal.toLocaleString()} ریال</span>
                    `;
                    elements.selectedIngredientsList.appendChild(ingredientItem);
                }
            }
        });
        
        elements.totalPriceElement.textContent = `مجموع: ${totalPrice.toLocaleString()} ریال`;
    };

    const calculateTotalPrice = () => {
        const currentCustomFood = StateModule.getCurrentCustomFood();
        let totalPrice = currentCustomFood.basePrice;
        
        const selectedIngredients = StateModule.getSelectedIngredients();
        Object.keys(selectedIngredients).forEach(ingredientId => {
            const amount = selectedIngredients[ingredientId];
            if (amount > 0) {
                const ingredient = DataModule.findIngredient(currentCustomFood.id, parseInt(ingredientId));
                if (ingredient) {
                    totalPrice += ingredient.price * amount;
                }
            }
        });
        
        return totalPrice;
    };

    const resetCustomizationUI = () => {
        const currentCustomFood = StateModule.getCurrentCustomFood();
        if (!currentCustomFood) return;
        
        // Reset to default ingredients
        MainModule.setDefaultAmounts();
        
        // Update visualization and selected ingredients list
        updateVisualization();
        updateSelectedIngredients();
    };

    const showMainMenu = () => {
        elements.buildPage.style.display = 'none';
        elements.mainMenu.style.display = 'block';
        // Re-render menu to ensure clean state
        renderMenuItems(StateModule.getCurrentCategory());
    };

    const updateActiveCategory = (category) => {
        elements.categoryButtons.forEach(button => {
            if (button.dataset.category === category) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
    };

    const handleAddButtonClick = (category, itemId) => {
        if (category === 'normal') {
            const item = DataModule.findMenuItem('normal', itemId);
            addNormalItemToCart(item);
        } else {
            showBuildPage(itemId);
        }
    };

    const addNormalItemToCart = (item) => {
        StateModule.addToCart({
            name: item.name,
            price: item.price,
            emoji: item.emoji,
            type: 'normal',
            timestamp: new Date().toLocaleString()
        });
        updateCartCount();
        showToast(`${item.name} به سبد خرید اضافه شد!`, 'success');
        
        // Auto-reset: Collapse the expanded item
        StateModule.resetExpandedItems();
        // Re-render to update UI
        renderMenuItems(StateModule.getCurrentCategory());
    };

    const addCustomItemToCart = (customFood, selectedIngredients, totalPrice) => {
        // Create a description of the custom food
        let description = `سفارشی ${customFood.name.split(' ').pop()}`;
        const modifications = [];
        
        Object.keys(selectedIngredients).forEach(ingredientId => {
            const amount = selectedIngredients[ingredientId];
            if (amount > 0) {
                const ingredient = DataModule.findIngredient(customFood.id, parseInt(ingredientId));
                if (ingredient) {
                    modifications.push(`${ingredient.name} x${amount}`);
                }
            }
        });
        
        if (modifications.length > 0) {
            description += ` (${modifications.join(', ')})`;
        }
        
        StateModule.addToCart({
            name: description,
            price: totalPrice,
            emoji: customFood.emoji,
            type: 'custom',
            customData: {
                foodId: customFood.id,
                selectedIngredients: {...selectedIngredients}
            },
            timestamp: new Date().toLocaleString()
        });
        updateCartCount();
        showToast('سفارش سفارشی به سبد خرید اضافه شد!', 'success');
    };

    // Cart modal
    const showCartModal = () => {
        const cart = StateModule.getCart();
        
        // Remove any existing modal first
        removeModal();
        
        // Create modal overlay
        currentModalOverlay = document.createElement('div');
        currentModalOverlay.className = 'modal-overlay';
        currentModalOverlay.innerHTML = `
            <div class="cart-modal">
                <div class="cart-header">
                    <h2>سبد خرید شما</h2>
                    <button class="close-cart">&times;</button>
                </div>
                <div class="cart-items">
                    ${cart.length === 0 ? 
                        '<div class="empty-cart">سبد خرید شما خالی است</div>' : 
                        cart.map(item => `
                            <div class="cart-item" data-id="${item.id}">
                                <div class="cart-item-info">
                                    <span class="cart-item-emoji">${item.emoji}</span>
                                    <div class="cart-item-details">
                                        <div class="cart-item-name">${item.name}</div>
                                        <div class="cart-item-price">${item.price.toLocaleString()} ریال</div>
                                        <div class="cart-item-time">${item.timestamp}</div>
                                    </div>
                                </div>
                                <button class="remove-item" data-id="${item.id}">حذف</button>
                            </div>
                        `).join('')
                    }
                </div>
                ${cart.length > 0 ? `
                    <div class="cart-footer">
                        <div class="cart-total">مجموع: ${StateModule.getCartTotal().toLocaleString()} ریال</div>
                        <button class="checkout-btn">تسویه حساب</button>
                        <button class="clear-cart-btn">خالی کردن سبد</button>
                    </div>
                ` : ''}
            </div>
        `;
        
        document.body.appendChild(currentModalOverlay);
        
        // Add event listeners using modal-specific tracking
        const closeBtn = currentModalOverlay.querySelector('.close-cart');
        addModalEventListener(closeBtn, 'click', () => {
            removeModal();
        });
        
        addModalEventListener(currentModalOverlay, 'click', (e) => {
            if (e.target === currentModalOverlay) {
                removeModal();
            }
        });
        
        // Remove item buttons
        currentModalOverlay.querySelectorAll('.remove-item').forEach(btn => {
            addModalEventListener(btn, 'click', (e) => {
                const itemId = parseInt(e.target.dataset.id);
                StateModule.removeFromCart(itemId);
                updateCartCount();
                showToast('آیتم از سبد خرید حذف شد', 'info', 3000);
                showCartModal(); // Refresh the modal
            });
        });
        
        // Clear cart button
        const clearCartBtn = currentModalOverlay.querySelector('.clear-cart-btn');
        if (clearCartBtn) {
            addModalEventListener(clearCartBtn, 'click', () => {
                StateModule.clearCart();
                updateCartCount();
                showToast('سبد خرید با موفقیت خالی شد', 'success', 4000);
                if (StateModule.getCart().length === 0) {
                    removeModal();
                } else {
                    showCartModal(); // Refresh the modal if there are still items
                }
            });
        }
        
        // Checkout button
        const checkoutBtn = currentModalOverlay.querySelector('.checkout-btn');
        if (checkoutBtn) {
            addModalEventListener(checkoutBtn, 'click', () => {
                if (cart.length > 0) {
                    handleCheckout();
                    removeModal();
                }
            });
        }
    };

    // Simplified staff panel with status progression
    const showStaffPanel = () => {
        elements.mainMenu.style.display = 'block';
        elements.buildPage.style.display = 'none';
        
        // Hide cart for staff
        const cartIcon = document.querySelector('.cart-icon');
        if (cartIcon) cartIcon.style.display = 'none';
        
        // Replace menu content with staff panel
        elements.menuItemsContainer.innerHTML = `
            <div style="text-align: center; padding: 2rem;">
                <h2 style="margin-bottom: 2rem; color: #ef4444;">👨‍🍳 پنل کارکنان</h2>
                
                <div style="margin-bottom: 1rem; display: flex; gap: 10px; justify-content: center;">
                    <button id="clear-all-orders-btn" style="padding: 8px 15px; background: #dc2626; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 12px;">
                        🗑️ پاک کردن همه سفارشات
                    </button>
                    <button id="refresh-staff-btn" style="padding: 8px 15px; background: #333; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 12px;">
                        🔄 بروزرسانی
                    </button>
                </div>
                
                <div id="staff-orders-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; margin-top: 1rem;">
                    <!-- سفارشات اینجا نمایش داده می‌شوند -->
                </div>
            </div>
        `;
        
        // Load staff orders
        loadStaffOrders();
        
        // Add refresh button listener
        document.getElementById('refresh-staff-btn').addEventListener('click', loadStaffOrders);
        
        // Add clear all orders button listener
        document.getElementById('clear-all-orders-btn').addEventListener('click', clearAllOrders);
    };

    // Simplified staff orders with status progression
    const loadStaffOrders = () => {
        const ordersContainer = document.getElementById('staff-orders-grid');
        if (!ordersContainer) return;
        
        const orders = JSON.parse(localStorage.getItem('fastfood_orders')) || [];
        
        // Show order count
        const header = document.querySelector('h2');
        if (header && orders.length > 0) {
            header.innerHTML = `👨‍🍳 پنل کارکنان <small style="color: #888; font-size: 0.8rem;">(${orders.length} سفارش)</small>`;
        }
        
        if (orders.length === 0) {
            ordersContainer.innerHTML = `
                <div style="text-align: center; padding: 3rem; grid-column: 1 / -1;">
                    <div style="font-size: 4rem;">📭</div>
                    <h3>هنوز سفارشی وجود ندارد</h3>
                    <p>در انتظار سفارشات مشتریان...</p>
                </div>
            `;
            return;
        }
        
        // Sort by timestamp (FIFO) - oldest first
        const sortedOrders = [...orders].sort((a, b) => new Date(a.date) - new Date(b.date));
        
        ordersContainer.innerHTML = sortedOrders.map(order => {
            // Define status colors
            const statusColors = {
                'New Order': '#ef4444',
                'Preparing': '#f59e0b',
                'Ready': '#10b981',
                'Completed': '#6b7280'
            };
            
            // Define next status
            const statusFlow = ['سفارش جدید', 'در حال آماده‌سازی', 'آماده', 'تکمیل شده'];
            const englishStatuses = ['New Order', 'Preparing', 'Ready', 'Completed'];
            const currentIndex = englishStatuses.indexOf(order.status);
            const nextStatus = currentIndex < englishStatuses.length - 1 ? statusFlow[currentIndex + 1] : 'تکمیل شده';
            const persianStatus = statusFlow[currentIndex] || order.status;
            
            return `
                <div style="
                    background: linear-gradient(135deg, ${statusColors[order.status] || '#f59e0b'}, ${statusColors[order.status] || '#fbbf24'});
                    padding: 20px;
                    border-radius: 12px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                    position: relative;
                    min-height: 220px;
                    display: flex;
                    flex-direction: column;
                ">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                        <div>
                            <h4 style="color: #111; margin: 0;">سفارش شماره ${order.id}</h4>
                            <small style="color: #555;">${new Date(order.date).toLocaleString('fa-IR')}</small>
                        </div>
                        <div style="display: flex; gap: 5px;">
                            ${order.status !== 'Completed' ? `
                                <button class="next-status-btn" data-id="${order.id}" 
                                        style="background: #444; color: white; border: none; padding: 8px 12px; 
                                                border-radius: 4px; cursor: pointer; font-size: 12px;">
                                    بعدی → ${nextStatus}
                                </button>
                            ` : ''}
                            <button class="delete-order-btn" data-id="${order.id}" 
                                    style="background: #444; color: white; border: none; padding: 8px 12px; 
                                            border-radius: 4px; cursor: pointer; font-size: 12px;">
                                حذف
                            </button>
                        </div>
                    </div>
                    
                    <div style="margin-bottom: 10px;">
                        <span class="order-status" style="background: rgba(0,0,0,0.2); color: #111; padding: 5px 10px; border-radius: 4px; font-weight: bold;">
                            ${persianStatus}
                        </span>
                    </div>
                    
                    <div style="flex: 1; margin-bottom: 15px;">
                        ${order.items.map(item => `
                            <div style="display: flex; justify-content: space-between; 
                                        padding: 5px 0; border-bottom: 1px solid rgba(0,0,0,0.1);">
                                <span>${item.emoji} ${item.name}</span>
                                <span>${item.price.toLocaleString()} ریال</span>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div style="border-top: 2px solid rgba(0,0,0,0.2); padding-top: 10px;">
                        <div style="display: flex; justify-content: space-between; font-weight: bold;">
                            <span>مجموع:</span>
                            <span style="color: #111;">${order.total.toLocaleString()} ریال</span>
                        </div>
                        ${order.paymentRef ? `
                            <div style="font-size: 11px; color: #555; margin-top: 5px;">
                                کد پیگیری: ${order.paymentRef}
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');
        
        // Add event listeners to next status buttons
        document.querySelectorAll('.next-status-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.dataset.id;
                advanceOrderStatus(orderId);
            });
        });
        
        // Add event listeners to delete buttons
        document.querySelectorAll('.delete-order-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.dataset.id;
                deleteOrderFromStaff(orderId);
            });
        });
    };

    const advanceOrderStatus = (orderId) => {
        const orders = JSON.parse(localStorage.getItem('fastfood_orders')) || [];
        const orderIndex = orders.findIndex(order => order.id == orderId);
        
        if (orderIndex !== -1) {
            const statusFlow = ['سفارش جدید', 'در حال آماده‌سازی', 'آماده', 'تکمیل شده'];
            const englishStatuses = ['New Order', 'Preparing', 'Ready', 'Completed'];
            const currentIndex = englishStatuses.indexOf(orders[orderIndex].status);
            
            if (currentIndex < englishStatuses.length - 1) {
                orders[orderIndex].status = englishStatuses[currentIndex + 1];
                localStorage.setItem('fastfood_orders', JSON.stringify(orders));
                loadStaffOrders(); // Refresh the display
                showToast(`وضعیت سفارش به ${statusFlow[currentIndex + 1]} به‌روزرسانی شد`, 'success');
            }
        }
    };

    const deleteOrderFromStaff = (orderId) => {
        if (!confirm('آیا مطمئن هستید که می‌خواهید این سفارش را حذف کنید؟')) {
            return;
        }
        
        const orders = JSON.parse(localStorage.getItem('fastfood_orders')) || [];
        const updatedOrders = orders.filter(order => order.id != orderId);
        localStorage.setItem('fastfood_orders', JSON.stringify(updatedOrders));
        loadStaffOrders(); // Refresh the display
        showToast('سفارش حذف شد', 'success');
    };

    const clearAllOrders = () => {
        if (confirm('آیا همه سفارشات از سیستم پاک شود؟ این عمل قابل بازگشت نیست!')) {
            localStorage.removeItem('fastfood_orders');
            showToast('همه سفارشات پاک شدند', 'success');
            loadStaffOrders();
        }
    };

    const handleCheckout = () => {
        const cart = StateModule.getCart();
        if (cart.length === 0) {
            showToast('سبد خرید شما خالی است!', 'warning');
            return;
        }
        
        // Check if user is admin - prevent admins from ordering
        const user = StateModule.getCurrentUser();
        if (user && user.role === 'admin') {
            showToast('ادمین‌ها نمی‌توانند سفارش دهند. لطفاً از حساب کاربری عادی استفاده کنید.', 'error');
            return;
        }
        
        // Close off-canvas menu and any modals
        closeOffCanvasMenu();
        
        // Redirect to checkout page
        window.location.href = 'checkout.html';
    };

    // Toast System
    const showToast = (message, type = 'info', duration = null) => {
        // Smart duration based on type if not specified
        if (duration === null) {
            switch(type) {
                case 'success':
                    duration = 7000; // 7 seconds for success
                    break;
                case 'error':
                    duration = 8000; // 8 seconds for errors (users need time to read)
                    break;
                case 'warning':
                    duration = 6000; // 6 seconds for warnings
                    break;
                case 'info':
                default:
                    duration = 5000; // 5 seconds for info
            }
        }
        
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        // Auto-detect Persian text for RTL
        const hasPersian = /[\u0600-\u06FF]/.test(message);
        if (hasPersian) {
            toast.lang = 'fa';
            toast.dir = 'rtl';
            duration = Math.max(duration, 8000); // Persian messages need more time
        }

        const icons = {
            success: '✓',
            error: '✗',
            info: 'ℹ',
            warning: '⚠'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type] || 'ℹ'}</div>
            <div class="toast-message">${message}</div>
            <button class="toast-close">×</button>
        `;

        container.appendChild(toast);

        const timer = setTimeout(() => {
            toast.style.animation = 'toastOut 0.6s ease forwards';
            setTimeout(() => toast.remove(), 600);
        }, duration);

        // Pause timer on hover
        toast.addEventListener('mouseenter', () => {
            clearTimeout(timer);
        });
        
        toast.addEventListener('mouseleave', () => {
            setTimeout(() => {
                toast.style.animation = 'toastOut 0.6s ease forwards';
                setTimeout(() => toast.remove(), 600);
            }, 2000); // Show for 2 more seconds after mouse leaves
        });

        toast.querySelector('.toast-close').onclick = () => {
            clearTimeout(timer);
            toast.style.animation = 'toastOut 0.6s ease forwards';
            setTimeout(() => toast.remove(), 600);
        };
    };

    // Expose showToast globally for inline scripts
    window.showToast = showToast;

    return {
        initCart,
        initOffCanvasMenu,
        renderMenuItems,
        showBuildPage,
        showMainMenu,
        updateActiveCategory,
        updateIngredientUI,
        updateVisualization,
        updateSelectedIngredients,
        resetCustomizationUI,
        calculateTotalPrice,
        addNormalItemToCart,
        addCustomItemToCart,
        showCartModal,
        updateCartCount,
        cleanupEventListeners,
        showToast,
        getElements: () => elements
    };
})();