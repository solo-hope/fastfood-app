// main.js - Coordinates all modules and handles main logic
const MainModule = (() => {
    const init = () => {
        setupEventListeners();
        UIModule.initCart();
        UIModule.initOffCanvasMenu();
        UIModule.renderMenuItems('normal');
    };

    const setupEventListeners = () => {
        const elements = UIModule.getElements();
        
        // Category buttons
        elements.categoryButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const category = e.target.dataset.category;
                switchCategory(category);
            });
        });
        
        // Back button
        elements.backButton.addEventListener('click', () => {
            UIModule.showMainMenu();
            // Auto-reset when going back to menu
            MainModule.resetCustomization();
        });
        
        // Save button
        elements.saveButton.addEventListener('click', () => {
            showToast('Your custom creation has been saved! You can now order it from the normal menu.', 'success',5000);
            UIModule.showMainMenu();
            MainModule.resetCustomization();
        });
        
        // Reset button
        elements.resetButton.addEventListener('click', () => {
            resetCustomization();
        });
        
        // Add to cart button (for custom items)
        elements.addCartButton.addEventListener('click', () => {
            const totalPrice = UIModule.calculateTotalPrice();
            const currentCustomFood = StateModule.getCurrentCustomFood();
            const selectedIngredients = StateModule.getSelectedIngredients();
            
            UIModule.addCustomItemToCart(currentCustomFood, selectedIngredients, totalPrice);
            showToast(`Added your custom ${currentCustomFood.name.split(' ').pop()} to cart! Total: $${totalPrice.toFixed(2)}`, 'success',5000);
            
            // Auto-reset after adding to cart
            UIModule.showMainMenu();
            resetCustomization();
        });
        
        // Cart icon click (now opens off-canvas menu)
        elements.cartIcon.addEventListener('click', () => {
            // Trigger the menu toggle to open the off-canvas menu
            elements.menuToggle.click();
        });
    };

    const switchCategory = (category) => {
        StateModule.setCurrentCategory(category);
        UIModule.updateActiveCategory(category);
        UIModule.renderMenuItems(category);
    };

    const adjustIngredient = (ingredientId, change) => {
        const currentCustomFood = StateModule.getCurrentCustomFood();
        const ingredient = DataModule.findIngredient(currentCustomFood.id, ingredientId);
        
        if (!ingredient) return;
        
        const selectedIngredients = StateModule.getSelectedIngredients();
        const currentAmount = selectedIngredients[ingredientId] || 0;
        const newAmount = currentAmount + change;
        
        // Ensure amount stays within bounds (0 to max)
        if (newAmount >= 0 && newAmount <= ingredient.max) {
            StateModule.updateSelectedIngredient(ingredientId, newAmount);
            UIModule.updateIngredientUI(ingredientId, newAmount, ingredient);
            UIModule.updateVisualization();
            UIModule.updateSelectedIngredients();
        }
    };

    const resetCustomization = () => {
        // Reset ONLY ingredients that have defaults
        setDefaultAmounts();
        showToast('Reset to default ingredients', 'info');
    };

    // Function to set default amounts ONLY for ingredients that have defaults
    const setDefaultAmounts = () => {
        const currentCustomFood = StateModule.getCurrentCustomFood();
        if (!currentCustomFood) return;
        
        const ingredientsData = DataModule.getIngredientsData()[currentCustomFood.id];
        if (!ingredientsData) return;
        
        // Clear all ingredients first
        StateModule.resetSelectedIngredients();
        
        // Set ONLY ingredients that have default values
        ingredientsData.categories.forEach(category => {
            category.ingredients.forEach(ingredient => {
                // Only set if ingredient has a default value
                if (ingredient.default !== undefined && ingredient.default > 0) {
                    StateModule.updateSelectedIngredient(ingredient.id, ingredient.default);
                    UIModule.updateIngredientUI(ingredient.id, ingredient.default, ingredient);
                } else {
                    // Set to 0 for ingredients without defaults
                    StateModule.updateSelectedIngredient(ingredient.id, 0);
                    UIModule.updateIngredientUI(ingredient.id, 0, ingredient);
                }
            });
        });
        
        UIModule.updateVisualization();
        UIModule.updateSelectedIngredients();
    };

    // Function to refresh menu (can be called when admin makes changes)
    const refreshMenu = () => {
        UIModule.renderMenuItems(StateModule.getCurrentCategory());
    };

    return {
        init,
        adjustIngredient,
        resetCustomization,
        setDefaultAmounts, // Export the new function
        refreshMenu // Export the refresh function
    };
})();