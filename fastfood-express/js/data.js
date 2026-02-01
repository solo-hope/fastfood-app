// data.js - مدیریت تمام داده‌های منو و مواد تشکیل‌دهنده (آپدیت شده)
const DataModule = (() => {
    // بارگذاری داده‌های منو از localStorage یا استفاده از پیش‌فرض
    let menuData = JSON.parse(localStorage.getItem('fastfood_menu')) || {
        normal: [
            { 
                id: 1, 
                name: "برگر کلاسیک", 
                price: 89900, // ریال - معادل 8.99 دلار
                emoji: "🍔",
                description: "پتی گوشت امضا شده ما با کاهو، گوجه‌فرنگی و سس ویژه"
            },
            { 
                id: 2, 
                name: "چیزبرگر", 
                price: 99900, // ریال - معادل 9.99 دلار
                emoji: "🧀",
                description: "برگر کلاسیک با یک برش پنیر آب‌شده"
            },
            { 
                id: 3, 
                name: "برگر بیکن", 
                price: 109900, // ریال - معادل 10.99 دلار
                emoji: "🥓",
                description: "برگر آبدار با نوارهای بیکن ترد"
            },
            { 
                id: 4, 
                name: "برگر گیاهی", 
                price: 79900, // ریال - معادل 7.99 دلار
                emoji: "🥬",
                description: "پتی گیاهی با سبزیجات تازه"
            },
            { 
                id: 5, 
                name: "برگر مرغ", 
                price: 84900, // ریال - معادل 8.49 دلار
                emoji: "🍗",
                description: "سینه مرغ گریل شده با مایونز و کاهو"
            },
            { 
                id: 6, 
                name: "دابل برگر", 
                price: 129900, // ریال - معادل 12.99 دلار
                emoji: "🍔🍔",
                description: "دو پتی گوشت برای دو برابر طعم"
            }
        ],
        custom: [
            { 
                id: 101, 
                name: "برگر قابل سفارشی سازی", 
                basePrice: 79900, // ریال - معادل 7.99 دلار
                emoji: "🍔",
                description: "برگر ایده‌آل خود را با انتخاب گسترده مواد تشکیل‌دهنده ما بسازید"
            },
            { 
                id: 102, 
                name: "پیتزای  قابل سفارشی سازی", 
                basePrice: 99900, // ریال - معادل 9.99 دلار
                emoji: "🍕",
                description: "پیتزای رویایی خود را با تاپینگ‌های نامحدود طراحی کنید"
            },
            { 
                id: 103, 
                name: "سالاد قابل سفارشی سازی", 
                basePrice: 69900, // ریال - معادل 6.99 دلار
                emoji: "🥗",
                description: "مواد تشکیل‌دهنده تازه را ترکیب کنید و یک غذای سالم درست کنید"
            },
            { 
                id: 104, 
                name: "ساندویچ قابل سفارشی سازی", 
                basePrice: 64900, // ریال - معادل 6.49 دلار
                emoji: "🥪",
                description: "مواد تشکیل‌دهنده مورد علاقه خود را بین دو تکه نان بچینید"
            }
        ]
    };

    // بارگذاری داده‌های مواد تشکیل‌دهنده از localStorage یا استفاده از پیش‌فرض
    let ingredientsData = JSON.parse(localStorage.getItem('fastfood_ingredients')) || {
        101: {
            base: "🍔",
            categories: [
                {
                    name: "پروتئین‌ها",
                    ingredients: [
                        { id: 1, name: "پتی گوشت", price: 20000, emoji: "🥩", max: 2, default: 1, measurement: "۱ عدد پتی" }, // ریال - معادل 2.00 دلار
                        { id: 2, name: "پتی مرغ", price: 18000, emoji: "🍗", max: 2, measurement: "۱ عدد پتی" }, // ریال - معادل 1.80 دلار
                        { id: 3, name: "پتی گیاهی", price: 15000, emoji: "🌱", max: 2, measurement: "۱ عدد پتی" }, // ریال - معادل 1.50 دلار
                        { id: 4, name: "بیکن", price: 10000, emoji: "🥓", max: 4, measurement: "۲ برش" }, // ریال - معادل 1.00 دلار
                        { id: 5, name: "ژامبون", price: 12000, emoji: "🐖", max: 3, measurement: "۲ برش" }, // ریال - معادل 1.20 دلار
                        { id: 6, name: "سالامی", price: 11000, emoji: "🍖", max: 3, measurement: "۳ برش" } // ریال - معادل 1.10 دلار
                    ]
                },
                {
                    name: "پنیرها",
                    ingredients: [
                        { id: 7, name: "پنیر چدار", price: 5000, emoji: "🧀", max: 3, default: 1, measurement: "۱ برش" }, // ریال - معادل 0.50 دلار
                        { id: 8, name: "پنیر سوئیسی", price: 6000, emoji: "🍯", max: 3, measurement: "۱ برش" }, // ریال - معادل 0.60 دلار
                        { id: 9, name: "موزارلا", price: 5500, emoji: "🧀", max: 3, measurement: "۱ برش" }, // ریال - معادل 0.55 دلار
                        { id: 10, name: "پنیر آبی", price: 7000, emoji: "🟦", max: 2, measurement: "۳۰ گرم" }, // ریال - معادل 0.70 دلار
                        { id: 11, name: "پروولونه", price: 6500, emoji: "🧀", max: 3, measurement: "۱ برش" } // ریال - معادل 0.65 دلار
                    ]
                },
                {
                    name: "سبزیجات",
                    ingredients: [
                        { id: 12, name: "کاهو", price: 2500, emoji: "🥬", max: 3, default: 1, measurement: "۲۰ گرم" }, // ریال - معادل 0.25 دلار
                        { id: 13, name: "گوجه‌فرنگی", price: 2500, emoji: "🍅", max: 3, default: 2, measurement: "۲ برش" }, // ریال - معادل 0.25 دلار
                        { id: 14, name: "پیاز", price: 2500, emoji: "🧅", max: 3, default: 3, measurement: "۳ حلقه" }, // ریال - معادل 0.25 دلار
                        { id: 15, name: "خیارشور", price: 2500, emoji: "🥒", max: 5, measurement: "۳ برش" }, // ریال - معادل 0.25 دلار
                        { id: 16, name: "فلفل هالاپینو", price: 3000, emoji: "🌶️", max: 3, measurement: "۴ برش" }, // ریال - معادل 0.30 دلار
                        { id: 17, name: "قارچ", price: 4000, emoji: "🍄", max: 3, measurement: "۴ برش" } // ریال - معادل 0.40 دلار
                    ]
                },
                {
                    name: "سس‌ها",
                    ingredients: [
                        { id: 18, name: "کچاپ", price: 3000, emoji: "🍅", max: 2, default: 1, measurement: "۱۵ میلی‌لیتر" }, // ریال - معادل 0.30 دلار
                        { id: 19, name: "مایونز", price: 3000, emoji: "⬜", max: 2, default: 1, measurement: "۱۵ میلی‌لیتر" }, // ریال - معادل 0.30 دلار
                        { id: 20, name: "خردل", price: 3000, emoji: "🟨", max: 2, measurement: "۱۵ میلی‌لیتر" }, // ریال - معادل 0.30 دلار
                        { id: 21, name: "سس باربیکیو", price: 4000, emoji: "🍖", max: 2, measurement: "۱۵ میلی‌لیتر" }, // ریال - معادل 0.40 دلار
                        { id: 22, name: "سس ویژه", price: 5000, emoji: "👑", max: 2, measurement: "۱۵ میلی‌لیتر" } // ریال - معادل 0.50 دلار
                    ]
                }
            ]
        },
        102: {
            base: "🍕",
            categories: [
                {
                    name: "گوشت‌ها",
                    ingredients: [
                        { id: 1, name: "پپرونی", price: 15000, emoji: "🍖", max: 4, default: 8, measurement: "۸ برش" }, // ریال - معادل 1.50 دلار
                        { id: 2, name: "سوسیس", price: 12500, emoji: "🐖", max: 3, measurement: "۶ تکه" }, // ریال - معادل 1.25 دلار
                        { id: 3, name: "ژامبون", price: 12000, emoji: "🐖", max: 3, measurement: "۶ برش" }, // ریال - معادل 1.20 دلار
                        { id: 4, name: "بیکن", price: 10000, emoji: "🥓", max: 4, measurement: "۴ نوار" }, // ریال - معادل 1.00 دلار
                        { id: 5, name: "مرغ", price: 15000, emoji: "🍗", max: 3, measurement: "۵ تکه" }, // ریال - معادل 1.50 دلار
                        { id: 6, name: "سالامی", price: 11000, emoji: "🍖", max: 3, measurement: "۶ برش" } // ریال - معادل 1.10 دلار
                    ]
                },
                {
                    name: "سبزیجات",
                    ingredients: [
                        { id: 7, name: "قارچ", price: 7500, emoji: "🍄", max: 3, default: 8, measurement: "۸ برش" }, // ریال - معادل 0.75 دلار
                        { id: 8, name: "فلفل دلمه‌ای", price: 5000, emoji: "🫑", max: 3, measurement: "۶ نوار" }, // ریال - معادل 0.50 دلار
                        { id: 9, name: "زیتون", price: 5000, emoji: "🫒", max: 3, measurement: "۱۰ عدد" }, // ریال - معادل 0.50 دلار
                        { id: 10, name: "پیاز", price: 5000, emoji: "🧅", max: 3, measurement: "۸ حلقه" }, // ریال - معادل 0.50 دلار
                        { id: 11, name: "گوجه‌فرنگی", price: 5000, emoji: "🍅", max: 3, measurement: "۶ برش" }, // ریال - معادل 0.50 دلار
                        { id: 12, name: "آناناس", price: 6000, emoji: "🍍", max: 3, measurement: "۸ تکه" } // ریال - معادل 0.60 دلار
                    ]
                },
                {
                    name: "پنیرها",
                    ingredients: [
                        { id: 13, name: "پنیر اضافه", price: 10000, emoji: "🧀", max: 3, measurement: "۱۰۰ گرم" }, // ریال - معادل 1.00 دلار
                        { id: 14, name: "موزارلا", price: 8000, emoji: "🧀", max: 3, default: 1, measurement: "۱۰۰ گرم" }, // ریال - معادل 0.80 دلار
                        { id: 15, name: "پارمزان", price: 7000, emoji: "🧀", max: 2, measurement: "۳۰ گرم" }, // ریال - معادل 0.70 دلار
                        { id: 16, name: "فِتا", price: 9000, emoji: "🧀", max: 2, measurement: "۵۰ گرم" } // ریال - معادل 0.90 دلار
                    ]
                }
            ]
        },
        103: {
            base: "🥗",
            categories: [
                {
                    name: "سبزیجات برگ‌دار",
                    ingredients: [
                        { id: 1, name: "مخلوط سبزیجات برگ‌دار", price: 5000, emoji: "🥬", max: 3, default: 2, measurement: "۱۰۰ گرم" }, // ریال - معادل 0.50 دلار
                        { id: 2, name: "اسفناج", price: 4000, emoji: "🌿", max: 3, measurement: "۵۰ گرم" }, // ریال - معادل 0.40 دلار
                        { id: 3, name: "آروگولا", price: 4500, emoji: "🌱", max: 2, measurement: "۳۰ گرم" }, // ریال - معادل 0.45 دلار
                        { id: 4, name: "کاهو رومی", price: 3500, emoji: "🥬", max: 3, measurement: "۸۰ گرم" } // ریال - معادل 0.35 دلار
                    ]
                },
                {
                    name: "پروتئین‌ها",
                    ingredients: [
                        { id: 5, name: "مرغ گریل شده", price: 18000, emoji: "🍗", max: 3, measurement: "۲ نوار" }, // ریال - معادل 1.80 دلار
                        { id: 6, name: "ماهی سالمون", price: 20000, emoji: "🐟", max: 2, measurement: "۱ فیله" }, // ریال - معادل 2.00 دلار
                        { id: 7, name: "توفو", price: 12000, emoji: "🧈", max: 3, measurement: "۲ مکعب" }, // ریال - معادل 1.20 دلار
                        { id: 8, name: "تخم‌مرغ آب‌پز", price: 8000, emoji: "🥚", max: 2, measurement: "۱ عدد تخم‌مرغ" } // ریال - معادل 0.80 دلار
                    ]
                },
                {
                    name: "تاپینگ‌ها",
                    ingredients: [
                        { id: 9, name: "گوجه‌فرنگی گیلاسی", price: 3000, emoji: "🍅", max: 4, default: 8, measurement: "۸ عدد" }, // ریال - معادل 0.30 دلار
                        { id: 10, name: "خیار", price: 2500, emoji: "🥒", max: 3, measurement: "۶ برش" }, // ریال - معادل 0.25 دلار
                        { id: 11, name: "هویج", price: 2000, emoji: "🥕", max: 3, measurement: "۵ برش" }, // ریال - معادل 0.20 دلار
                        { id: 12, name: "نان تست", price: 4000, emoji: "🍞", max: 3, measurement: "۱۰ تکه" } // ریال - معادل 0.40 دلار
                    ]
                }
            ]
        },
        104: {
            base: "🥪",
            categories: [
                {
                    name: "نان‌ها",
                    ingredients: [
                        { id: 1, name: "نان سفید", price: 0, emoji: "🍞", max: 1, default: 1, measurement: "۲ برش" },
                        { id: 2, name: "نان گندم کامل", price: 0, emoji: "🌾", max: 1, measurement: "۲ برش" },
                        { id: 3, name: "چاباتا", price: 5000, emoji: "🥖", max: 1, measurement: "۱ عدد" }, // ریال - معادل 0.50 دلار
                        { id: 4, name: "بِیگل", price: 3000, emoji: "🥯", max: 1, measurement: "۱ عدد" } // ریال - معادل 0.30 دلار
                    ]
                },
                {
                    name: "پرکننده‌ها",
                    ingredients: [
                        { id: 5, name: "بوقلمون", price: 15000, emoji: "🦃", max: 3, default: 2, measurement: "۲ برش" }, // ریال - معادل 1.50 دلار
                        { id: 6, name: "راست بیف", price: 16000, emoji: "🥩", max: 3, measurement: "۲ برش" }, // ریال - معادل 1.60 دلار
                        { id: 7, name: "سالاد تن", price: 14000, emoji: "🐟", max: 2, measurement: "۱۰۰ گرم" }, // ریال - معادل 1.40 دلار
                        { id: 8, name: "گیاهی", price: 12000, emoji: "🥑", max: 3, measurement: "۲ سرو" } // ریال - معادل 1.20 دلار
                    ]
                },
                {
                    name: "پنیرها",
                    ingredients: [
                        { id: 9, name: "پنیر آمریکایی", price: 5000, emoji: "🧀", max: 2, default: 1, measurement: "۱ برش" }, // ریال - معادل 0.50 دلار
                        { id: 10, name: "پروولونه", price: 6000, emoji: "🧀", max: 2, measurement: "۱ برش" }, // ریال - معادل 0.60 دلار
                        { id: 11, name: "پنیر سوئیسی", price: 6500, emoji: "🧀", max: 2, measurement: "۱ برش" } // ریال - معادل 0.65 دلار
                    ]
                }
            ]
        }
    };

    // ذخیره داده‌های منو در localStorage
    const saveMenuData = () => {
        localStorage.setItem('fastfood_menu', JSON.stringify(menuData));
    };

    // ذخیره داده‌های مواد تشکیل‌دهنده در localStorage
    const saveIngredientsData = () => {
        localStorage.setItem('fastfood_ingredients', JSON.stringify(ingredientsData));
    };

    // ایجاد شناسه منحصربه‌فرد برای آیتم‌های جدید
    const generateId = (category) => {
        const items = menuData[category];
        if (items.length === 0) {
            return category === 'normal' ? 1 : 101;
        }
        
        const maxId = Math.max(...items.map(item => item.id));
        return category === 'normal' ? maxId + 1 : Math.max(101, maxId + 1);
    };

    return {
        getMenuData: () => menuData,
        getIngredientsData: () => ingredientsData,
        findMenuItem: (category, id) => menuData[category].find(item => item.id === id),
        findIngredient: (foodId, ingredientId) => {
            const food = ingredientsData[foodId];
            if (!food || !food.categories) return null;
            
            for (const category of food.categories) {
                const ingredient = category.ingredients.find(ing => ing.id === ingredientId);
                if (ingredient) return ingredient;
            }
            return null;
        },

        // عملیات CRUD برای آیتم‌های منو
        addMenuItem: (category, itemData) => {
            const newItem = {
                ...itemData,
                id: generateId(category)
            };
            
            menuData[category].push(newItem);
            saveMenuData();
            return newItem;
        },

        updateMenuItem: (category, id, itemData) => {
            const index = menuData[category].findIndex(item => item.id === id);
            if (index !== -1) {
                menuData[category][index] = { ...menuData[category][index], ...itemData };
                saveMenuData();
                return menuData[category][index];
            }
            return null;
        },

        deleteMenuItem: (category, id) => {
            const index = menuData[category].findIndex(item => item.id === id);
            if (index !== -1) {
                const deletedItem = menuData[category].splice(index, 1)[0];
                saveMenuData();
                return deletedItem;
            }
            return null;
        },

        // گرفتن شناسه موجود بعدی برای یک دسته‌بندی
        getNextId: (category) => {
            return generateId(category);
        },

        // ===========================================
        // توابع جدید برای مدیریت مواد تشکیل‌دهنده
        // ===========================================

        // ذخیره داده‌های مواد تشکیل‌دهنده برای یک آیتم خاص
        saveIngredientsDataForItem: (foodId, newIngredientsData) => {
            ingredientsData[foodId] = newIngredientsData;
            saveIngredientsData();
            return true;
        },

        // ذخیره کل داده‌های مواد تشکیل‌دهنده
        saveIngredientsData: () => {
            saveIngredientsData();
            return true;
        },

        // دریافت شناسه بعدی برای آیتم‌های سفارشی
        getNextCustomFoodId: () => {
            const menuData = JSON.parse(localStorage.getItem('fastfood_menu')) || { custom: [] };
            if (menuData.custom.length === 0) return 101;
            const maxId = Math.max(...menuData.custom.map(item => item.id));
            return Math.max(101, maxId + 1);
        },

        // افزودن آیتم سفارشی جدید با ساختار مواد تشکیل‌دهنده
        addCustomMenuItemWithIngredients: (itemData, baseEmoji = '🍔') => {
            // افزودن آیتم به منو
            const newItem = this.addMenuItem('custom', itemData);
            
            if (newItem) {
                // ایجاد ساختار مواد تشکیل‌دهنده برای آیتم جدید
                ingredientsData[newItem.id] = {
                    base: baseEmoji,
                    categories: [
                        {
                            name: "مواد اصلی",
                            ingredients: []
                        }
                    ]
                };
                
                // ذخیره تغییرات
                saveIngredientsData();
            }
            
            return newItem;
        },

        // دریافت دسته‌بندی‌های یک آیتم سفارشی
        getIngredientCategories: (foodId) => {
            const food = ingredientsData[foodId];
            return food ? food.categories : [];
        },

        // افزودن دسته‌بندی جدید به یک آیتم سفارشی
        addIngredientCategory: (foodId, categoryName) => {
            const food = ingredientsData[foodId];
            if (!food) return null;
            
            if (!food.categories) {
                food.categories = [];
            }
            
            const newCategory = {
                name: categoryName,
                ingredients: []
            };
            
            food.categories.push(newCategory);
            saveIngredientsData();
            return newCategory;
        },

        // افزودن ماده تشکیل‌دهنده جدید به یک دسته‌بندی
        addIngredientToCategory: (foodId, categoryIndex, ingredientData) => {
            const food = ingredientsData[foodId];
            if (!food || !food.categories || !food.categories[categoryIndex]) {
                return null;
            }
            
            const category = food.categories[categoryIndex];
            
            // تولید شناسه منحصربه‌فرد برای ماده
            const ingredientId = Date.now();
            const newIngredient = {
                id: ingredientId,
                ...ingredientData
            };
            
            category.ingredients.push(newIngredient);
            saveIngredientsData();
            return newIngredient;
        },

        // به‌روزرسانی یک ماده تشکیل‌دهنده
        updateIngredient: (foodId, categoryIndex, ingredientIndex, ingredientData) => {
            const food = ingredientsData[foodId];
            if (!food || !food.categories || !food.categories[categoryIndex]) {
                return null;
            }
            
            const category = food.categories[categoryIndex];
            if (!category.ingredients || !category.ingredients[ingredientIndex]) {
                return null;
            }
            
            category.ingredients[ingredientIndex] = {
                ...category.ingredients[ingredientIndex],
                ...ingredientData
            };
            
            saveIngredientsData();
            return category.ingredients[ingredientIndex];
        },

        // حذف یک ماده تشکیل‌دهنده
        deleteIngredient: (foodId, categoryIndex, ingredientIndex) => {
            const food = ingredientsData[foodId];
            if (!food || !food.categories || !food.categories[categoryIndex]) {
                return false;
            }
            
            const category = food.categories[categoryIndex];
            if (!category.ingredients || !category.ingredients[ingredientIndex]) {
                return false;
            }
            
            category.ingredients.splice(ingredientIndex, 1);
            saveIngredientsData();
            return true;
        },

        // حذف یک دسته‌بندی
        deleteCategory: (foodId, categoryIndex) => {
            const food = ingredientsData[foodId];
            if (!food || !food.categories || !food.categories[categoryIndex]) {
                return false;
            }
            
            food.categories.splice(categoryIndex, 1);
            saveIngredientsData();
            return true;
        }
    };
})();