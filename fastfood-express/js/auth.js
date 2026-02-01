// auth.js - مدیریت احراز هویت کاربر و حساب کاربری با MONGODB (ساده‌شده)
const AuthModule = (() => {
    // راه‌اندازی سیستم احراز هویت
    const init = () => {
        setupAuthEventListeners();
        updateAuthUI();
    };

    const setupAuthEventListeners = () => {
        // المنت‌های مدال احراز هویت
        const authModal = document.getElementById('auth-modal-overlay');
        const profileModal = document.getElementById('profile-modal-overlay');
        
        // دکمه‌های بستن
        document.querySelector('.close-auth')?.addEventListener('click', hideAuthModal);
        document.querySelector('.close-profile')?.addEventListener('click', hideProfileModal);
        
        // کلیک روی overlay
        authModal?.addEventListener('click', (e) => {
            if (e.target === authModal) hideAuthModal();
        });
        
        profileModal?.addEventListener('click', (e) => {
            if (e.target === profileModal) hideProfileModal();
        });
        
        // تغییر تب‌ها
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                switchAuthTab(tabName);
            });
        });
        
        // ارسال فرم‌ها
        document.getElementById('login-form')?.addEventListener('submit', handleLogin);
        document.getElementById('signup-form')?.addEventListener('submit', handleSignup);
        
        // اقدامات پروفایل
        document.getElementById('logout-btn')?.addEventListener('click', handleLogout);
        document.getElementById('edit-profile-btn')?.addEventListener('click', showEditProfile);
        document.getElementById('admin-panel-btn')?.addEventListener('click', showAdminPanel);
    };

    const switchAuthTab = (tabName) => {
        // به‌روزرسانی تب فعال
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });
        
        // به‌روزرسانی فرم فعال
        document.querySelectorAll('.auth-form').forEach(form => {
            form.classList.toggle('active', form.id === `${tabName}-form`);
        });
        
        // به‌روزرسانی عنوان مدال
        document.getElementById('auth-modal-title').textContent = 
            tabName === 'login' ? 'ورود' : 'ایجاد حساب';
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        // اعتبارسنجی ساده
        if (!email || !password) {
            showToast('لطفاً تمام فیلدها را پر کنید', 'error');
            return;
        }
        
        // فراخوانی API MongoDB
        try {
            const response = await fetch(`${window.location.origin}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            const result = await response.json();
            
            if (result.success) {
                // ورود موفقیت‌آمیز
                StateModule.loginUser(result.user);
                showToast('ورود موفقیت‌آمیز!', 'success');
                hideAuthModal();
                updateAuthUI();
                
                // نمایش خودکار پنل مناسب بر اساس نقش
                if (result.user.role === 'admin') {
                    showAdminPanel();
                    hideCartForAdmin();
                } else if (result.user.role === 'staff') {
                    // برای کارکنان، منو را رندر کن (که به طور خودکار پنل کارکنان را نشان می‌دهد)
                    UIModule.renderMenuItems('normal');
                }
                
                // پاک کردن فرم
                e.target.reset();
            } else {
                showToast(result.message || 'ایمیل یا رمز عبور نامعتبر است', 'error');
            }
        } catch (error) {
            console.error('خطای ورود:', error);
            showToast('خطای شبکه. لطفاً دوباره تلاش کنید.', 'error');
        }
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const phone = document.getElementById('signup-phone').value;
        
        // اعتبارسنجی
        if (!name || !email || !password) {
            showToast('لطفاً تمام فیلدهای ضروری را پر کنید', 'error');
            return;
        }
        
        if (password.length < 6) {
            showToast('رمز عبور باید حداقل ۶ کاراکتر باشد', 'error');
            return;
        }
        
        // فراخوانی API MongoDB
        try {
            const response = await fetch(`${window.location.origin}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, phone })
            });
            
            const result = await response.json();
            
            if (result.success) {
                // ورود خودکار
                StateModule.loginUser(result.user);
                showToast('حساب کاربری با موفقیت ایجاد شد!', 'success');
                hideAuthModal();
                updateAuthUI();
                
                // پاک کردن فرم
                e.target.reset();
            } else {
                showToast(result.message || 'ثبت‌نام ناموفق بود', 'error');
            }
        } catch (error) {
            console.error('خطای ثبت‌نام:', error);
            showToast('خطای شبکه. لطفاً دوباره تلاش کنید.', 'error');
        }
    };

    const handleLogout = () => {
        // نمایش مجدد عملکرد سبد خرید هنگام خروج
        showCartForUsers();
        StateModule.logoutUser();
        hideProfileModal();
        updateAuthUI();
        showToast('با موفقیت خارج شدید', 'success');
    };

    const showEditProfile = async () => {
        const user = StateModule.getCurrentUser();
        if (!user) return;
        
        const newName = prompt('نام جدید خود را وارد کنید:', user.name);
        
        if (newName && newName.trim() !== '') {
            try {
                const response = await fetch(`${window.location.origin}/api/auth/profile/${user._id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: newName.trim() })
                });
                
                const result = await response.json();
                
                if (result.success) {
                    // به‌روزرسانی کاربر فعلی در state
                    StateModule.loginUser(result.user);
                    updateAuthUI();
                    updateProfileModal();
                    showToast('پروفایل با موفقیت به‌روزرسانی شد', 'success');
                } else {
                    showToast(result.message || 'به‌روزرسانی ناموفق بود', 'error');
                }
            } catch (error) {
                console.error('خطای به‌روزرسانی پروفایل:', error);
                showToast('خطای شبکه. لطفاً دوباره تلاش کنید.', 'error');
            }
        }
    };

    const hideCartForAdmin = () => {
        const cartIcon = document.querySelector('.cart-icon');
        const categoryButtons = document.querySelectorAll('.category-btn');
        const addButtons = document.querySelectorAll('.add-btn');
        
        if (cartIcon) cartIcon.style.display = 'none';
        
        // مخفی کردن دکمه‌های افزودن به سبد در منو
        addButtons.forEach(btn => {
            btn.style.display = 'none';
        });
        
        // به‌روزرسانی دکمه‌های دسته‌بندی برای نمایش نمای ادمین
        categoryButtons.forEach(btn => {
            const category = btn.dataset.category;
            if (category === 'normal') {
                btn.textContent = 'مشاهده آیتم‌های منو';
            } else if (category === 'custom') {
                btn.textContent = 'مشاهده سفارش‌های سفارشی';
            }
        });
        
        // به‌روزرسانی منوی کشویی برای حذف عملکرد سبد خرید برای ادمین
        updateOffCanvasMenuForAdmin();
    };

    const showCartForUsers = () => {
        const cartIcon = document.querySelector('.cart-icon');
        const categoryButtons = document.querySelectorAll('.category-btn');
        const addButtons = document.querySelectorAll('.add-btn');
        
        if (cartIcon) cartIcon.style.display = 'block';
        
        // نمایش دکمه‌های افزودن به سبد در منو
        addButtons.forEach(btn => {
            btn.style.display = 'block';
        });
        
        // بازگرداندن متن دکمه‌های دسته‌بندی
        categoryButtons.forEach(btn => {
            const category = btn.dataset.category;
            if (category === 'normal') {
                btn.textContent = 'منوی عادی';
            } else if (category === 'custom') {
                btn.textContent = 'ساخت سفارشی';
            }
        });
        
        // بازگرداندن منوی کشویی برای کاربران عادی
        updateOffCanvasMenuForUsers();
    };

    const updateOffCanvasMenuForAdmin = () => {
        const cartSection = document.querySelector('.off-canvas-section:first-child');
        const accountOptions = document.querySelector('.account-options');
        
        if (cartSection) cartSection.style.display = 'none';
        
        // به‌روزرسانی گزینه‌های حساب برای ادمین
        if (accountOptions) {
            const orderHistoryBtn = document.getElementById('order-history-btn');
            if (orderHistoryBtn) orderHistoryBtn.style.display = 'none';
        }
    };

    const updateOffCanvasMenuForUsers = () => {
        const cartSection = document.querySelector('.off-canvas-section:first-child');
        const accountOptions = document.querySelector('.account-options');
        
        if (cartSection) cartSection.style.display = 'block';
        
        // بازگرداندن گزینه‌های حساب برای کاربران
        if (accountOptions) {
            const orderHistoryBtn = document.getElementById('order-history-btn');
            if (orderHistoryBtn) orderHistoryBtn.style.display = 'flex';
        }
    };

    const showAuthModal = () => {
        const authModal = document.getElementById('auth-modal-overlay');
        if (authModal) {
            authModal.style.display = 'flex';
            // بازنشانی به تب ورود
            switchAuthTab('login');
        }
    };

    const hideAuthModal = () => {
        const authModal = document.getElementById('auth-modal-overlay');
        if (authModal) {
            authModal.style.display = 'none';
        }
    };

    const showProfileModal = () => {
        const profileModal = document.getElementById('profile-modal-overlay');
        if (profileModal) {
            profileModal.style.display = 'flex';
            updateProfileModal();
        }
    };

    const hideProfileModal = () => {
        const profileModal = document.getElementById('profile-modal-overlay');
        if (profileModal) {
            profileModal.style.display = 'none';
        }
    };

    const updateProfileModal = async () => {
        const user = StateModule.getCurrentUser();
        if (!user) return;
        
        // تلاش برای دریافت پروفایل به‌روز شده از MongoDB
        try {
            const response = await fetch(`${window.location.origin}/api/auth/profile/${user._id}`);
            const result = await response.json();
            
            if (result.success) {
                const userData = result.user;
                
                // به‌روزرسانی اطلاعات کاربر
                document.getElementById('profile-name').textContent = userData.name;
                document.getElementById('profile-email').textContent = userData.email;
                document.getElementById('profile-role').textContent = 
                    userData.role === 'admin' ? 'مدیر سیستم' : 
                    (userData.role === 'staff' ? 'کارمند' : 'کاربر');
                
                // قالب‌بندی تاریخ عضویت
                const joinDate = new Date(userData.joinDate);
                document.getElementById('member-since').textContent = joinDate.toLocaleDateString('fa-IR');
                
                // به‌روزرسانی آمار از MongoDB
                if (userData.stats) {
                    document.getElementById('total-orders').textContent = userData.stats.totalOrders;
                    document.getElementById('total-spent').textContent = `$${userData.stats.totalSpent.toFixed(2)}`;
                } else {
                    document.getElementById('total-orders').textContent = '0';
                    document.getElementById('total-spent').textContent = '$0.00';
                }
            }
        } catch (error) {
            console.error('خطای دریافت پروفایل:', error);
            // بازگشت به داده‌های localStorage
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
                document.getElementById('total-spent').textContent = `$${stats.totalSpent.toFixed(2)}`;
            } else {
                document.getElementById('total-orders').textContent = '0';
                document.getElementById('total-spent').textContent = '$0.00';
            }
        }

        // نمایش/مخفی کردن دکمه پنل ادمین بر اساس نقش
        const adminPanelBtn = document.getElementById('admin-panel-btn');
        if (adminPanelBtn) {
            if (user.role === 'admin') {
                adminPanelBtn.style.display = 'flex';
            } else {
                adminPanelBtn.style.display = 'none';
            }
        }
    };

    const updateAuthUI = () => {
        const user = StateModule.getCurrentUser();
        const loginBtn = document.getElementById('login-btn');
        
        if (loginBtn) {
            if (user) {
                // کاربر وارد شده است - به‌روزرسانی دکمه برای نمایش پروفایل
                loginBtn.querySelector('.account-icon').textContent = '👤';
                let roleText = 'حساب من';
                if (user.role === 'admin') roleText = 'پنل ادمین';
                if (user.role === 'staff') roleText = 'پنل کارکنان';
                
                loginBtn.querySelector('.account-text').textContent = roleText;
                
                // حذف شنودگرهای کلیک موجود و اضافه کردن جدید
                loginBtn.replaceWith(loginBtn.cloneNode(true));
                if (user.role === 'admin') {
                    document.getElementById('login-btn').addEventListener('click', showAdminPanel);
                } else if (user.role === 'staff') {
                    document.getElementById('login-btn').addEventListener('click', showProfileModal);
                } else {
                    document.getElementById('login-btn').addEventListener('click', showProfileModal);
                }
            } else {
                // کاربر خارج شده است
                loginBtn.querySelector('.account-icon').textContent = '🔐';
                loginBtn.querySelector('.account-text').textContent = 'ورود / ثبت‌نام';
                
                // حذف شنودگرهای کلیک موجود و اضافه کردن جدید
                loginBtn.replaceWith(loginBtn.cloneNode(true));
                document.getElementById('login-btn').addEventListener('click', showAuthModal);
            }
        }
    };

    // ===========================================
    // توابع جدید مدیریت مواد تشکیل‌دهنده
    // ===========================================

    const showIngredientManagement = (foodId) => {
        const menuItem = DataModule.findMenuItem('custom', foodId);
        if (!menuItem) {
            showToast('آیتم منو یافت نشد', 'error');
            return;
        }

        const ingredientsData = DataModule.getIngredientsData()[foodId];
        if (!ingredientsData) {
            showToast('داده‌های مواد تشکیل‌دهنده یافت نشد', 'error');
            return;
        }

        // ایجاد مدال برای مدیریت مواد تشکیل‌دهنده
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="cart-modal admin-panel" style="max-width: 800px;">
                <div class="cart-header">
                    <h2>مدیریت مواد تشکیل‌دهنده: ${menuItem.name}</h2>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="admin-content">
                    <div class="admin-section">
                        <h3>مواد تشکیل‌دهنده فعلی</h3>
                        <div class="admin-actions">
                            <button class="admin-btn" id="add-ingredient-btn">افزودن ماده جدید</button>
                            <button class="admin-btn" id="add-category-btn">افزودن دسته‌بندی جدید</button>
                            <button class="admin-btn" id="save-ingredients-btn">ذخیره تغییرات</button>
                        </div>
                        <div id="ingredients-management-container">
                            <!-- مواد تشکیل‌دهنده اینجا لود می‌شوند -->
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // لود مواد تشکیل‌دهنده فعلی
        loadIngredientsForManagement(foodId, modal);

        // اضافه کردن شنودگرهای رویداد
        modal.querySelector('.close-modal').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });

        // دکمه افزودن ماده
        modal.querySelector('#add-ingredient-btn').addEventListener('click', () => {
            showAddIngredientForm(foodId, modal);
        });

        // دکمه افزودن دسته‌بندی
        modal.querySelector('#add-category-btn').addEventListener('click', () => {
            showAddCategoryForm(foodId, modal);
        });

        // دکمه ذخیره
        modal.querySelector('#save-ingredients-btn').addEventListener('click', () => {
            saveIngredients(foodId, modal);
        });
    };

    const loadIngredientsForManagement = (foodId, modal) => {
        const container = modal.querySelector('#ingredients-management-container');
        const ingredientsData = DataModule.getIngredientsData()[foodId];
        
        if (!ingredientsData || !ingredientsData.categories || ingredientsData.categories.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    هنوز هیچ ماده تشکیل‌دهنده‌ای وجود ندارد. 
                    <br>
                    <small>برای شروع یک ماده یا دسته‌بندی جدید اضافه کنید.</small>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="menu-management">
                ${ingredientsData.categories.map((category, catIndex) => `
                    <div class="menu-category">
                        <div class="category-header-admin">
                            <h4>${category.name}</h4>
                            <div class="user-actions">
                                <button class="admin-btn small edit-category-btn" data-cat-index="${catIndex}">ویرایش نام</button>
                                <button class="admin-btn small delete-category-btn" data-cat-index="${catIndex}">حذف</button>
                            </div>
                        </div>
                        <div class="menu-items-list">
                            ${category.ingredients.length > 0 ? 
                                category.ingredients.map((ingredient, ingIndex) => `
                                    <div class="menu-item-admin">
                                        <div class="menu-item-info">
                                            <span class="item-emoji">${ingredient.emoji}</span>
                                            <div class="item-details">
                                                <div class="item-name">${ingredient.name}</div>
                                                <div class="item-price">قیمت: ${ingredient.price.toLocaleString()} ریال</div>
                                                <div class="item-description">
                                                    <small>حداکثر: ${ingredient.max} | پیش‌فرض: ${ingredient.default || 0}</small>
                                                    <br>
                                                    <small>اندازه: ${ingredient.measurement || 'ندارد'}</small>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="menu-item-actions">
                                            <button class="admin-btn small edit-ingredient-btn" 
                                                    data-cat-index="${catIndex}" 
                                                    data-ing-index="${ingIndex}">
                                                ویرایش
                                            </button>
                                            <button class="admin-btn small delete-ingredient-btn" 
                                                    data-cat-index="${catIndex}" 
                                                    data-ing-index="${ingIndex}">
                                                حذف
                                            </button>
                                        </div>
                                    </div>
                                `).join('') : 
                                '<div class="empty-state" style="margin: 1rem;">این دسته‌بندی خالی است</div>'
                            }
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        // شنودگرهای ویرایش دسته‌بندی
        container.querySelectorAll('.edit-category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const catIndex = parseInt(e.target.dataset.catIndex);
                showEditCategoryForm(foodId, catIndex, modal);
            });
        });

        // شنودگرهای حذف دسته‌بندی
        container.querySelectorAll('.delete-category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const catIndex = parseInt(e.target.dataset.catIndex);
                deleteCategory(foodId, catIndex, modal);
            });
        });

        // شنودگرهای ویرایش ماده
        container.querySelectorAll('.edit-ingredient-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const catIndex = parseInt(e.target.dataset.catIndex);
                const ingIndex = parseInt(e.target.dataset.ingIndex);
                showEditIngredientForm(foodId, catIndex, ingIndex, modal);
            });
        });

        // شنودگرهای حذف ماده
        container.querySelectorAll('.delete-ingredient-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const catIndex = parseInt(e.target.dataset.catIndex);
                const ingIndex = parseInt(e.target.dataset.ingIndex);
                deleteIngredient(foodId, catIndex, ingIndex, modal);
            });
        });
    };

    const showAddIngredientForm = (foodId, modal) => {
        const ingredientsData = DataModule.getIngredientsData()[foodId];
        
        const formHtml = `
            <div class="add-item-form">
                <h4>افزودن ماده تشکیل‌دهنده جدید</h4>
                <form id="add-ingredient-form">
                    <div class="form-group">
                        <label>دسته‌بندی:</label>
                        <select id="ingredient-category" required>
                            ${ingredientsData.categories.map((cat, index) => 
                                `<option value="${index}">${cat.name}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div class="ingredient-form-row">
                        <div class="ingredient-form-group">
                            <label>نام ماده:</label>
                            <input type="text" id="ingredient-name" required placeholder="مثلاً: پتی گوشت">
                        </div>
                        <div class="ingredient-form-group">
                            <label>ایموجی:</label>
                            <input type="text" id="ingredient-emoji" required placeholder="🥩">
                        </div>
                    </div>
                    <div class="ingredient-form-row">
                        <div class="ingredient-form-group">
                            <label>قیمت (ریال):</label>
                            <input type="number" id="ingredient-price" step="1" min="0" value="50000" required>
                        </div>
                        <div class="ingredient-form-group">
                            <label>حداکثر تعداد:</label>
                            <input type="number" id="ingredient-max" min="1" max="10" value="3" required>
                        </div>
                    </div>
                    <div class="ingredient-form-row">
                        <div class="ingredient-form-group">
                            <label>مقدار پیش‌فرض:</label>
                            <input type="number" id="ingredient-default" min="0" value="0" placeholder="0 اگر اختیاری">
                        </div>
                        <div class="ingredient-form-group">
                            <label>اندازه:</label>
                            <input type="text" id="ingredient-measurement" placeholder="مثلاً: ۱ عدد یا ۲ برش">
                        </div>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="admin-btn">افزودن ماده</button>
                        <button type="button" class="admin-btn secondary" id="cancel-add-ingredient">لغو</button>
                    </div>
                </form>
            </div>
        `;

        const container = modal.querySelector('#ingredients-management-container');
        container.innerHTML = formHtml;

        // ارسال فرم
        document.getElementById('add-ingredient-form').addEventListener('submit', (e) => {
            e.preventDefault();
            addIngredient(foodId, modal);
        });

        // دکمه لغو
        document.getElementById('cancel-add-ingredient').addEventListener('click', () => {
            loadIngredientsForManagement(foodId, modal);
        });
    };

    const addIngredient = (foodId, modal) => {
        const ingredientsData = DataModule.getIngredientsData()[foodId];
        
        const categoryIndex = parseInt(document.getElementById('ingredient-category').value);
        const name = document.getElementById('ingredient-name').value.trim();
        const emoji = document.getElementById('ingredient-emoji').value.trim();
        const price = parseInt(document.getElementById('ingredient-price').value);
        const max = parseInt(document.getElementById('ingredient-max').value);
        const defaultValue = parseInt(document.getElementById('ingredient-default').value) || 0;
        const measurement = document.getElementById('ingredient-measurement').value.trim() || '1 عدد';

        if (!name || !emoji || isNaN(price) || isNaN(max)) {
            showToast('لطفاً تمام فیلدهای ضروری را پر کنید', 'error');
            return;
        }

        if (price < 0) {
            showToast('قیمت نمی‌تواند منفی باشد', 'error');
            return;
        }

        const newIngredient = {
            id: Date.now(), // تولید شناسه منحصربه‌فرد
            name,
            emoji,
            price,
            max,
            default: defaultValue,
            measurement
        };

        // افزودن به دسته‌بندی انتخاب شده
        const targetCategory = ingredientsData.categories[categoryIndex];
        if (!targetCategory) {
            showToast('دسته‌بندی یافت نشد', 'error');
            return;
        }

        if (!targetCategory.ingredients) {
            targetCategory.ingredients = [];
        }

        targetCategory.ingredients.push(newIngredient);

        // ذخیره در localStorage
        DataModule.saveIngredientsData(foodId, ingredientsData);
        
        showToast('ماده تشکیل‌دهنده با موفقیت اضافه شد', 'success');
        loadIngredientsForManagement(foodId, modal);
    };

    const showEditIngredientForm = (foodId, catIndex, ingIndex, modal) => {
        const ingredientsData = DataModule.getIngredientsData()[foodId];
        const category = ingredientsData.categories[catIndex];
        const ingredient = category.ingredients[ingIndex];
        
        if (!ingredient) {
            showToast('ماده تشکیل‌دهنده یافت نشد', 'error');
            return;
        }

        const formHtml = `
            <div class="add-item-form">
                <h4>ویرایش ماده تشکیل‌دهنده</h4>
                <form id="edit-ingredient-form">
                    <div class="form-group">
                        <label>دسته‌بندی:</label>
                        <select id="edit-ingredient-category" required disabled>
                            ${ingredientsData.categories.map((cat, index) => 
                                `<option value="${index}" ${index === catIndex ? 'selected' : ''}>${cat.name}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div class="ingredient-form-row">
                        <div class="ingredient-form-group">
                            <label>نام ماده:</label>
                            <input type="text" id="edit-ingredient-name" value="${ingredient.name}" required>
                        </div>
                        <div class="ingredient-form-group">
                            <label>ایموجی:</label>
                            <input type="text" id="edit-ingredient-emoji" value="${ingredient.emoji}" required>
                        </div>
                    </div>
                    <div class="ingredient-form-row">
                        <div class="ingredient-form-group">
                            <label>قیمت (ریال):</label>
                            <input type="number" id="edit-ingredient-price" step="1" min="0" value="${ingredient.price}" required>
                        </div>
                        <div class="ingredient-form-group">
                            <label>حداکثر تعداد:</label>
                            <input type="number" id="edit-ingredient-max" min="1" max="10" value="${ingredient.max}" required>
                        </div>
                    </div>
                    <div class="ingredient-form-row">
                        <div class="ingredient-form-group">
                            <label>مقدار پیش‌فرض:</label>
                            <input type="number" id="edit-ingredient-default" min="0" value="${ingredient.default || 0}">
                        </div>
                        <div class="ingredient-form-group">
                            <label>اندازه:</label>
                            <input type="text" id="edit-ingredient-measurement" value="${ingredient.measurement || ''}">
                        </div>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="admin-btn">به‌روزرسانی ماده</button>
                        <button type="button" class="admin-btn secondary" id="cancel-edit-ingredient">لغو</button>
                    </div>
                </form>
            </div>
        `;

        const container = modal.querySelector('#ingredients-management-container');
        container.innerHTML = formHtml;

        // ارسال فرم
        document.getElementById('edit-ingredient-form').addEventListener('submit', (e) => {
            e.preventDefault();
            updateIngredient(foodId, catIndex, ingIndex, modal);
        });

        // دکمه لغو
        document.getElementById('cancel-edit-ingredient').addEventListener('click', () => {
            loadIngredientsForManagement(foodId, modal);
        });
    };

    const updateIngredient = (foodId, catIndex, ingIndex, modal) => {
        const ingredientsData = DataModule.getIngredientsData()[foodId];
        const category = ingredientsData.categories[catIndex];
        
        if (!category || !category.ingredients[ingIndex]) {
            showToast('ماده تشکیل‌دهنده یافت نشد', 'error');
            return;
        }

        const name = document.getElementById('edit-ingredient-name').value.trim();
        const emoji = document.getElementById('edit-ingredient-emoji').value.trim();
        const price = parseInt(document.getElementById('edit-ingredient-price').value);
        const max = parseInt(document.getElementById('edit-ingredient-max').value);
        const defaultValue = parseInt(document.getElementById('edit-ingredient-default').value) || 0;
        const measurement = document.getElementById('edit-ingredient-measurement').value.trim() || '1 عدد';

        if (!name || !emoji || isNaN(price) || isNaN(max)) {
            showToast('لطفاً تمام فیلدهای ضروری را پر کنید', 'error');
            return;
        }

        if (price < 0) {
            showToast('قیمت نمی‌تواند منفی باشد', 'error');
            return;
        }

        // به‌روزرسانی ماده
        category.ingredients[ingIndex] = {
            ...category.ingredients[ingIndex],
            name,
            emoji,
            price,
            max,
            default: defaultValue,
            measurement
        };

        // ذخیره در localStorage
        DataModule.saveIngredientsData(foodId, ingredientsData);
        
        showToast('ماده تشکیل‌دهنده با موفقیت به‌روزرسانی شد', 'success');
        loadIngredientsForManagement(foodId, modal);
    };

    const deleteIngredient = (foodId, catIndex, ingIndex, modal) => {
        if (!confirm('آیا مطمئن هستید که می‌خواهید این ماده تشکیل‌دهنده را حذف کنید؟')) {
            return;
        }

        const ingredientsData = DataModule.getIngredientsData()[foodId];
        const category = ingredientsData.categories[catIndex];
        
        if (!category || !category.ingredients[ingIndex]) {
            showToast('ماده تشکیل‌دهنده یافت نشد', 'error');
            return;
        }

        // حذف ماده
        category.ingredients.splice(ingIndex, 1);

        // ذخیره در localStorage
        DataModule.saveIngredientsData(foodId, ingredientsData);
        
        showToast('ماده تشکیل‌دهنده با موفقیت حذف شد', 'success');
        loadIngredientsForManagement(foodId, modal);
    };

    const showAddCategoryForm = (foodId, modal) => {
        const formHtml = `
            <div class="add-item-form">
                <h4>افزودن دسته‌بندی جدید</h4>
                <form id="add-category-form">
                    <div class="form-group">
                        <label>نام دسته‌بندی:</label>
                        <input type="text" id="category-name" required placeholder="مثلاً: پروتئین‌ها">
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="admin-btn">افزودن دسته‌بندی</button>
                        <button type="button" class="admin-btn secondary" id="cancel-add-category">لغو</button>
                    </div>
                </form>
            </div>
        `;

        const container = modal.querySelector('#ingredients-management-container');
        container.innerHTML = formHtml;

        // ارسال فرم
        document.getElementById('add-category-form').addEventListener('submit', (e) => {
            e.preventDefault();
            addCategory(foodId, modal);
        });

        // دکمه لغو
        document.getElementById('cancel-add-category').addEventListener('click', () => {
            loadIngredientsForManagement(foodId, modal);
        });
    };

    const addCategory = (foodId, modal) => {
        const ingredientsData = DataModule.getIngredientsData()[foodId];
        const categoryName = document.getElementById('category-name').value.trim();

        if (!categoryName) {
            showToast('لطفاً نام دسته‌بندی را وارد کنید', 'error');
            return;
        }

        // بررسی وجود دسته‌بندی با همین نام
        const existingCategory = ingredientsData.categories.find(cat => 
            cat.name.toLowerCase() === categoryName.toLowerCase()
        );

        if (existingCategory) {
            showToast('دسته‌بندی با این نام از قبل وجود دارد', 'error');
            return;
        }

        // افزودن دسته‌بندی جدید
        const newCategory = {
            name: categoryName,
            ingredients: []
        };

        if (!ingredientsData.categories) {
            ingredientsData.categories = [];
        }

        ingredientsData.categories.push(newCategory);

        // ذخیره در localStorage
        DataModule.saveIngredientsData(foodId, ingredientsData);
        
        showToast('دسته‌بندی جدید با موفقیت اضافه شد', 'success');
        loadIngredientsForManagement(foodId, modal);
    };

    const showEditCategoryForm = (foodId, catIndex, modal) => {
        const ingredientsData = DataModule.getIngredientsData()[foodId];
        const category = ingredientsData.categories[catIndex];
        
        if (!category) {
            showToast('دسته‌بندی یافت نشد', 'error');
            return;
        }

        const formHtml = `
            <div class="add-item-form">
                <h4>ویرایش نام دسته‌بندی</h4>
                <form id="edit-category-form">
                    <div class="form-group">
                        <label>نام جدید دسته‌بندی:</label>
                        <input type="text" id="edit-category-name" value="${category.name}" required>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="admin-btn">به‌روزرسانی نام</button>
                        <button type="button" class="admin-btn secondary" id="cancel-edit-category">لغو</button>
                    </div>
                </form>
            </div>
        `;

        const container = modal.querySelector('#ingredients-management-container');
        container.innerHTML = formHtml;

        // ارسال فرم
        document.getElementById('edit-category-form').addEventListener('submit', (e) => {
            e.preventDefault();
            updateCategory(foodId, catIndex, modal);
        });

        // دکمه لغو
        document.getElementById('cancel-edit-category').addEventListener('click', () => {
            loadIngredientsForManagement(foodId, modal);
        });
    };

    const updateCategory = (foodId, catIndex, modal) => {
        const ingredientsData = DataModule.getIngredientsData()[foodId];
        const category = ingredientsData.categories[catIndex];
        
        if (!category) {
            showToast('دسته‌بندی یافت نشد', 'error');
            return;
        }

        const newName = document.getElementById('edit-category-name').value.trim();

        if (!newName) {
            showToast('لطفاً نام جدید را وارد کنید', 'error');
            return;
        }

        // بررسی وجود دسته‌بندی دیگر با همین نام
        const existingCategory = ingredientsData.categories.find((cat, index) => 
            index !== catIndex && cat.name.toLowerCase() === newName.toLowerCase()
        );

        if (existingCategory) {
            showToast('دسته‌بندی دیگری با این نام وجود دارد', 'error');
            return;
        }

        // به‌روزرسانی نام
        category.name = newName;

        // ذخیره در localStorage
        DataModule.saveIngredientsData(foodId, ingredientsData);
        
        showToast('نام دسته‌بندی با موفقیت به‌روزرسانی شد', 'success');
        loadIngredientsForManagement(foodId, modal);
    };

    const deleteCategory = (foodId, catIndex, modal) => {
        const ingredientsData = DataModule.getIngredientsData()[foodId];
        const category = ingredientsData.categories[catIndex];
        
        if (!category) {
            showToast('دسته‌بندی یافت نشد', 'error');
            return;
        }

        if (category.ingredients && category.ingredients.length > 0) {
            if (!confirm(`این دسته‌بندی دارای ${category.ingredients.length} ماده تشکیل‌دهنده است. آیا مطمئن هستید که می‌خواهید آن را حذف کنید؟`)) {
                return;
            }
        } else {
            if (!confirm('آیا مطمئن هستید که می‌خواهید این دسته‌بندی را حذف کنید؟')) {
                return;
            }
        }

        // حذف دسته‌بندی
        ingredientsData.categories.splice(catIndex, 1);

        // ذخیره در localStorage
        DataModule.saveIngredientsData(foodId, ingredientsData);
        
        showToast('دسته‌بندی با موفقیت حذف شد', 'success');
        loadIngredientsForManagement(foodId, modal);
    };

    const saveIngredients = (foodId, modal) => {
        showToast('تغییرات با موفقیت ذخیره شدند', 'success');
        setTimeout(() => {
            document.body.removeChild(modal);
        }, 1000);
    };

    // توابع پنل ادمین
    const showAdminPanel = () => {
        closeOffCanvasMenu();
        
        const adminPanel = document.createElement('div');
        adminPanel.className = 'modal-overlay';
        adminPanel.innerHTML = `
            <div class="cart-modal admin-panel">
                <div class="cart-header">
                    <h2>👑 پنل مدیریت</h2>
                    <div class="admin-header-actions">
                        <button class="admin-btn small" id="admin-logout-btn">خروج</button>
                        <button class="close-modal">&times;</button>
                    </div>
                </div>
                <div class="admin-tabs">
                    <button class="admin-tab active" data-tab="users">کاربران</button>
                    <button class="admin-tab" data-tab="menu">مدیریت منو</button>
                    <button class="admin-tab" data-tab="orders">همه سفارشات</button>
                </div>
                <div class="admin-content">
                    <div id="admin-users-tab" class="admin-tab-content active">
                        <div class="admin-section">
                            <h3>کاربران ثبت‌نام کرده</h3>
                            <div class="admin-actions">
                                <button class="admin-btn" id="refresh-users">بروزرسانی کاربران</button>
                            </div>
                            <div id="users-list" class="users-list">
                                <!-- کاربران از MongoDB لود می‌شوند -->
                            </div>
                        </div>
                    </div>
                    <div id="admin-menu-tab" class="admin-tab-content">
                        <div class="admin-section">
                            <h3>مدیریت منو</h3>
                            <div class="admin-actions">
                                <button class="admin-btn" id="add-menu-item">افزودن آیتم منو</button>
                                <button class="admin-btn" id="refresh-menu">بروزرسانی منو</button>
                            </div>
                            <div class="menu-management">
                                <div class="menu-category">
                                    <h4>منوی عادی</h4>
                                    <div id="normal-menu-items" class="menu-items-list">
                                        <!-- آیتم‌های منوی عادی اینجا لود می‌شوند -->
                                    </div>
                                </div>
                                <div class="menu-category">
                                    <h4>منوی ساخت سفارشی</h4>
                                    <div id="custom-menu-items" class="menu-items-list">
                                        <!-- آیتم‌های منوی سفارشی اینجا لود می‌شوند -->
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div id="admin-orders-tab" class="admin-tab-content">
                        <div class="admin-section">
                            <h3>همه سفارشات</h3>
                            <div class="admin-actions">
                                <button class="admin-btn" id="refresh-orders">بروزرسانی سفارشات</button>
                            </div>
                            <div id="all-orders-list" class="orders-list">
                                <!-- همه سفارشات از MongoDB لود می‌شوند -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(adminPanel);
        
        // بارگذاری داده‌های اولیه
        loadUsersList();
        loadMenuItems();
        loadAllOrders();
        
        // اضافه کردن شنودگرهای رویداد
        adminPanel.querySelector('.close-modal').addEventListener('click', () => {
            document.body.removeChild(adminPanel);
        });
        
        adminPanel.addEventListener('click', (e) => {
            if (e.target === adminPanel) {
                document.body.removeChild(adminPanel);
            }
        });
        
        // تغییر تب‌ها
        adminPanel.querySelectorAll('.admin-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                switchAdminTab(tabName, adminPanel);
            });
        });
        
        // اقدامات ادمین
        adminPanel.querySelector('#add-menu-item').addEventListener('click', showAddMenuItemForm);
        adminPanel.querySelector('#refresh-menu').addEventListener('click', loadMenuItems);
        adminPanel.querySelector('#refresh-users').addEventListener('click', loadUsersList);
        adminPanel.querySelector('#refresh-orders').addEventListener('click', loadAllOrders);
        
        // دکمه خروج ادمین
        adminPanel.querySelector('#admin-logout-btn').addEventListener('click', () => {
            document.body.removeChild(adminPanel);
            handleLogout();
        });
    };

    const switchAdminTab = (tabName, adminPanel) => {
        // به‌روزرسانی تب فعال
        adminPanel.querySelectorAll('.admin-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });
        
        // به‌روزرسانی محتوای فعال
        adminPanel.querySelectorAll('.admin-tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `admin-${tabName}-tab`);
        });
        
        // بارگذاری داده برای تب اگر لازم باشد
        if (tabName === 'users') {
            loadUsersList();
        } else if (tabName === 'menu') {
            loadMenuItems();
        } else if (tabName === 'orders') {
            loadAllOrders();
        }
    };

    const loadUsersList = async () => {
        const usersList = document.getElementById('users-list');
        if (!usersList) return;
        
        try {
            const response = await fetch(`${window.location.origin}/api/users`);
            const result = await response.json();
            
            if (!result.success) {
                usersList.innerHTML = '<div class="empty-state">خطا در بارگذاری کاربران</div>';
                return;
            }
            
            const users = result.users || [];
            
            if (users.length === 0) {
                usersList.innerHTML = '<div class="empty-state">کاربری یافت نشد</div>';
                return;
            }
            
            usersList.innerHTML = users.map(user => `
                <div class="user-item">
                    <div class="user-info">
                        <div class="user-name">${user.name} <span class="user-role ${user.role}">${user.role === 'admin' ? 'مدیر' : (user.role === 'staff' ? 'کارمند' : 'کاربر')}</span></div>
                        <div class="user-email">${user.email}</div>
                        <div class="user-join-date">عضویت: ${new Date(user.joinDate).toLocaleDateString('fa-IR')}</div>
                    </div>
                    <div class="user-actions">
                        ${user.role !== 'admin' ? `
                            <button class="admin-btn small toggle-staff" data-id="${user._id}" data-current-role="${user.role}">
                                ${user.role === 'staff' ? 'تنزل به کاربر' : 'ارتقا به کارمند'}
                            </button>
                        ` : ''}
                        <button class="admin-btn small delete-user" data-id="${user._id}" ${user.role === 'admin' ? 'disabled' : ''}>
                            حذف
                        </button>
                    </div>
                </div>
            `).join('');
            
            // اضافه کردن شنودگرهای رویداد حذف
            usersList.querySelectorAll('.delete-user').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const userId = e.target.dataset.id;
                    await deleteUser(userId);
                });
            });
            
            // اضافه کردن شنودگرهای رویداد تغییر نقش کارمند
            usersList.querySelectorAll('.toggle-staff').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const userId = e.target.dataset.id;
                    const currentRole = e.target.dataset.currentRole;
                    const newRole = currentRole === 'staff' ? 'user' : 'staff';
                    await toggleUserRole(userId, currentRole, newRole);
                });
            });
        } catch (error) {
            console.error('خطای بارگذاری کاربران:', error);
            usersList.innerHTML = '<div class="empty-state">خطا در بارگذاری کاربران</div>';
        }
    };

    const toggleUserRole = async (userId, currentRole, newRole) => {
        const action = newRole === 'staff' ? 'ارتقا به کارمند' : 'تنزل به کاربر';
        
        if (!confirm(`آیا مطمئن هستید که می‌خواهید این کاربر را ${action} کنید؟`)) {
            return;
        }
        
        try {
            const response = await fetch(`${window.location.origin}/api/users/${userId}/role`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: newRole })
            });
            
            const result = await response.json();
            
            if (result.success) {
                showToast(`کاربر با موفقیت ${action} شد`, 'success');
                loadUsersList(); // بروزرسانی لیست
            } else {
                showToast(result.message || `خطا در ${action} کاربر`, 'error');
            }
        } catch (error) {
            console.error('خطای تغییر نقش:', error);
            showToast('خطای شبکه. لطفاً دوباره تلاش کنید.', 'error');
        }
    };

    const deleteUser = async (userId) => {
        if (!confirm('آیا مطمئن هستید که می‌خواهید این کاربر را حذف کنید؟ این عمل قابل برگشت نیست.')) {
            return;
        }
        
        try {
            const response = await fetch(`${window.location.origin}/api/users/${userId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            
            if (result.success) {
                showToast('کاربر با موفقیت حذف شد', 'success');
                loadUsersList();
            } else {
                showToast(result.message || 'خطا در حذف کاربر', 'error');
            }
        } catch (error) {
            console.error('خطای حذف کاربر:', error);
            showToast('خطای شبکه. لطفاً دوباره تلاش کنید.', 'error');
        }
    };

    const loadMenuItems = () => {
        // این تابع همچنان از localStorage برای آیتم‌های منو استفاده می‌کند
        const normalMenuContainer = document.getElementById('normal-menu-items');
        const customMenuContainer = document.getElementById('custom-menu-items');
        
        if (!normalMenuContainer || !customMenuContainer) return;
        
        const menuData = DataModule.getMenuData();
        
        // بارگذاری آیتم‌های منوی عادی
        normalMenuContainer.innerHTML = menuData.normal.map(item => `
            <div class="menu-item-admin">
                <div class="menu-item-info">
                    <span class="item-emoji">${item.emoji}</span>
                    <div class="item-details">
                        <div class="item-name">${item.name}</div>
                        <div class="item-price">${item.price.toLocaleString()} ریال</div>
                        <div class="item-description">${item.description}</div>
                    </div>
                </div>
                <div class="menu-item-actions">
                    <button class="admin-btn small edit-item" data-id="${item.id}" data-category="normal">ویرایش</button>
                    <button class="admin-btn small delete-item" data-id="${item.id}" data-category="normal">حذف</button>
                </div>
            </div>
        `).join('');
        
        // بارگذاری آیتم‌های منوی سفارشی
        customMenuContainer.innerHTML = menuData.custom.map(item => `
            <div class="menu-item-admin">
                <div class="menu-item-info">
                    <span class="item-emoji">${item.emoji}</span>
                    <div class="item-details">
                        <div class="item-name">${item.name}</div>
                        <div class="item-price">پایه: ${item.basePrice.toLocaleString()} ریال</div>
                        <div class="item-description">${item.description}</div>
                        <div style="margin-top: 5px; font-size: 0.8rem; color: #9ca3af;">
                            کد: ${item.id} | ایموجی پایه: ${DataModule.getIngredientsData()[item.id]?.base || '🍔'}
                        </div>
                    </div>
                </div>
                <div class="menu-item-actions">
                    <button class="admin-btn small manage-ingredients-btn" 
                            data-id="${item.id}">
                        مدیریت مواد
                    </button>
                    <button class="admin-btn small edit-item" 
                            data-id="${item.id}" 
                            data-category="custom">
                        ویرایش
                    </button>
                    <button class="admin-btn small delete-item" 
                            data-id="${item.id}" 
                            data-category="custom">
                        حذف
                    </button>
                </div>
            </div>
        `).join('');
        
        // اضافه کردن شنودگرهای رویداد برای دکمه‌های ویرایش/حذف
        normalMenuContainer.querySelectorAll('.edit-item, .delete-item').forEach(btn => {
            btn.addEventListener('click', handleMenuAction);
        });
        
        customMenuContainer.querySelectorAll('.edit-item, .delete-item, .manage-ingredients-btn').forEach(btn => {
            btn.addEventListener('click', handleMenuAction);
        });
    };

    const handleMenuAction = (e) => {
        const itemId = parseInt(e.target.dataset.id);
        const category = e.target.dataset.category;
        
        if (e.target.classList.contains('manage-ingredients-btn')) {
            showIngredientManagement(itemId);
            return;
        }
        
        const action = e.target.classList.contains('edit-item') ? 'edit' : 'delete';
        
        if (action === 'delete') {
            deleteMenuItem(itemId, category);
        } else {
            editMenuItem(itemId, category);
        }
    };

    const deleteMenuItem = (itemId, category) => {
        if (!confirm('آیا مطمئن هستید که می‌خواهید این آیتم منو را حذف کنید؟ این عمل قابل برگشت نیست.')) {
            return;
        }
        
        const deletedItem = DataModule.deleteMenuItem(category, itemId);
        if (deletedItem) {
            showToast(`"${deletedItem.name}" با موفقیت حذف شد`, 'success');
            loadMenuItems(); // بارگذاری مجدد آیتم‌های منو
        } else {
            showToast('خطا در حذف آیتم منو', 'error');
        }
    };

    const editMenuItem = (itemId, category) => {
        const menuItem = DataModule.findMenuItem(category, itemId);
        if (!menuItem) return;
        
        showEditMenuItemForm(category, menuItem);
    };

    const showEditMenuItemForm = (category, menuItem) => {
        const formHtml = `
            <div class="add-item-form">
                <h4>ویرایش آیتم منو</h4>
                <form id="edit-item-form">
                    <div class="form-group">
                        <label>دسته‌بندی:</label>
                        <select id="item-category" required disabled>
                            <option value="normal" ${category === 'normal' ? 'selected' : ''}>منوی عادی</option>
                            <option value="custom" ${category === 'custom' ? 'selected' : ''}>ساخت سفارشی</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>نام:</label>
                        <input type="text" id="item-name" value="${menuItem.name}" required>
                    </div>
                    <div class="form-group">
                        <label>ایموجی:</label>
                        <input type="text" id="item-emoji" value="${menuItem.emoji}" required>
                    </div>
                    <div class="form-group">
                        <label>توضیحات:</label>
                        <textarea id="item-description" required>${menuItem.description}</textarea>
                    </div>
                    <div class="form-group">
                        <label id="price-label">${category === 'custom' ? 'قیمت پایه:' : 'قیمت:'}</label>
                        <input type="number" id="item-price" step="1" value="${category === 'custom' ? menuItem.basePrice : menuItem.price}" required>
                    </div>
                    
                    ${category === 'custom' ? `
                        <div class="form-group">
                            <label>ایموجی پایه:</label>
                            <input type="text" id="item-base-emoji" value="${DataModule.getIngredientsData()[menuItem.id]?.base || '🍔'}" required>
                        </div>
                    ` : ''}
                    
                    <div class="form-actions">
                        <button type="submit" class="admin-btn">به‌روزرسانی آیتم</button>
                        <button type="button" class="admin-btn secondary" id="cancel-edit">لغو</button>
                    </div>
                </form>
            </div>
        `;
        
        // جایگزینی لیست آیتم‌های منوی مناسب با فرم
        const containerId = category === 'normal' ? 'normal-menu-items' : 'custom-menu-items';
        document.getElementById(containerId).innerHTML = formHtml;
        
        // اضافه کردن شنودگرهای رویداد
        document.getElementById('edit-item-form').addEventListener('submit', (e) => {
            e.preventDefault();
            updateMenuItem(category, menuItem.id);
        });
        
        document.getElementById('cancel-edit').addEventListener('click', () => {
            loadMenuItems(); // بارگذاری مجدد لیست آیتم‌های منو
        });
    };

    const updateMenuItem = (category, itemId) => {
        const name = document.getElementById('item-name').value;
        const emoji = document.getElementById('item-emoji').value;
        const description = document.getElementById('item-description').value;
        const price = parseFloat(document.getElementById('item-price').value); // Already in rials
        
        if (!name || !emoji || !description || isNaN(price)) {
            showToast('لطفاً تمام فیلدها را به درستی پر کنید', 'error');
            return;
        }
        
        const itemData = {
            name,
            emoji,
            description
        };
        
        // اضافه کردن فیلد قیمت صحیح بر اساس دسته‌بندی
        if (category === 'normal') {
            itemData.price = price;
        } else {
            itemData.basePrice = price;
            
            // به‌روزرسانی ایموجی پایه اگر تغییر کرده باشد
            const baseEmoji = document.getElementById('item-base-emoji').value;
            if (baseEmoji) {
                const ingredientsData = DataModule.getIngredientsData()[itemId];
                if (ingredientsData) {
                    ingredientsData.base = baseEmoji;
                    DataModule.saveIngredientsData(itemId, ingredientsData);
                }
            }
        }
        
        const updatedItem = DataModule.updateMenuItem(category, itemId, itemData);
        if (updatedItem) {
            showToast(`"${updatedItem.name}" با موفقیت به‌روزرسانی شد`, 'success');
            loadMenuItems(); // بارگذاری مجدد آیتم‌های منو
        } else {
            showToast('خطا در به‌روزرسانی آیتم منو', 'error');
        }
    };

    const showAddMenuItemForm = () => {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="cart-modal admin-panel">
                <div class="add-item-form">
                    <h4>افزودن آیتم منوی جدید</h4>
                    <form id="add-item-form">
                        <div class="form-group">
                            <label>دسته‌بندی:</label>
                            <select id="item-category" required>
                                <option value="normal">منوی عادی</option>
                                <option value="custom">ساخت سفارشی</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>نام:</label>
                            <input type="text" id="item-name" required placeholder="نام آیتم">
                        </div>
                        <div class="form-group">
                            <label>ایموجی:</label>
                            <input type="text" id="item-emoji" required placeholder="🍔">
                        </div>
                        <div class="form-group">
                            <label>توضیحات:</label>
                            <textarea id="item-description" required placeholder="توضیحات آیتم"></textarea>
                        </div>
                        <div class="form-group">
                            <label id="price-label">قیمت:</label>
                            <input type="number" id="item-price" step="1" required placeholder="0">
                        </div>
                        
                        <!-- بخش پیکربندی مواد تشکیل‌دهنده برای آیتم‌های سفارشی -->
                        <div id="ingredient-config-section" style="display: none;">
                            <div class="form-group">
                                <label>ایموجی پایه:</label>
                                <input type="text" id="item-base-emoji" placeholder="🍔">
                            </div>
                        </div>
                        
                        <div class="form-actions">
                            <button type="submit" class="admin-btn">افزودن آیتم</button>
                            <button type="button" class="admin-btn secondary" id="cancel-add">لغو</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // نمایش/مخفی کردن بخش پیکربندی مواد بر اساس دسته‌بندی
        const categorySelect = modal.querySelector('#item-category');
        const ingredientConfigSection = modal.querySelector('#ingredient-config-section');
        const priceLabel = modal.querySelector('#price-label');
        
        categorySelect.addEventListener('change', (e) => {
            const isCustom = e.target.value === 'custom';
            ingredientConfigSection.style.display = isCustom ? 'block' : 'none';
            priceLabel.textContent = isCustom ? 'قیمت پایه:' : 'قیمت:';
            
            // تنظیم ایموجی پایه پیش‌فرض برای آیتم‌های سفارشی
            if (isCustom) {
                const baseEmojiInput = modal.querySelector('#item-base-emoji');
                if (!baseEmojiInput.value) {
                    const defaultEmojis = ['🍔', '🍕', '🥗', '🥪'];
                    baseEmojiInput.value = defaultEmojis[Math.floor(Math.random() * defaultEmojis.length)];
                }
            }
        });
        
        // ارسال فرم
        modal.querySelector('#add-item-form').addEventListener('submit', (e) => {
            e.preventDefault();
            addMenuItem(modal);
        });
        
        // دکمه لغو
        modal.querySelector('#cancel-add').addEventListener('click', () => {
            document.body.removeChild(modal);
            loadMenuItems();
        });
        
        // بستن مدال روی کلیک overlay
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    };

    const addMenuItem = (modal) => {
        const category = modal.querySelector('#item-category').value;
        const name = modal.querySelector('#item-name').value;
        const emoji = modal.querySelector('#item-emoji').value;
        const description = modal.querySelector('#item-description').value;
        const price = parseInt(modal.querySelector('#item-price').value);
        
        if (!name || !emoji || !description || isNaN(price)) {
            showToast('لطفاً تمام فیلدها را به درستی پر کنید', 'error');
            return;
        }
        
        const itemData = {
            name,
            emoji,
            description
        };
        
        // اضافه کردن فیلد قیمت صحیح بر اساس دسته‌بندی
        if (category === 'normal') {
            itemData.price = price;
            const newItem = DataModule.addMenuItem('normal', itemData);
            if (newItem) {
                showToast(`"${newItem.name}" با موفقیت اضافه شد`, 'success');
                document.body.removeChild(modal);
                loadMenuItems();
            }
        } else {
            itemData.basePrice = price;
            const baseEmoji = modal.querySelector('#item-base-emoji').value || '🍔';
            
            const newItem = DataModule.addMenuItem('custom', itemData);
            if (newItem) {
                // ایجاد ساختار اولیه برای مواد تشکیل‌دهنده این آیتم سفارشی
                const ingredientsData = DataModule.getIngredientsData();
                ingredientsData[newItem.id] = {
                    base: baseEmoji,
                    categories: [
                        {
                            name: "مواد اصلی",
                            ingredients: []
                        }
                    ]
                };
                
                // ذخیره در localStorage
                localStorage.setItem('fastfood_ingredients', JSON.stringify(ingredientsData));
                
                showToast(`"${newItem.name}" با موفقیت اضافه شد. اکنون می‌توانید مواد تشکیل‌دهنده را تنظیم کنید.`, 'success');
                
                // بستن مدال و بارگذاری مجدد منو
                document.body.removeChild(modal);
                loadMenuItems();
                
                // نمایش خودکار مدیریت مواد تشکیل‌دهنده برای آیتم جدید
                setTimeout(() => {
                    showIngredientManagement(newItem.id);
                }, 500);
            }
        }
    };

    const loadAllOrders = async () => {
        const ordersList = document.getElementById('all-orders-list');
        if (!ordersList) return;
        
        try {
            const response = await fetch(`${window.location.origin}/api/orders`);
            const result = await response.json();
            
            if (!result.success) {
                ordersList.innerHTML = '<div class="empty-state">خطا در بارگذاری سفارشات</div>';
                return;
            }
            
            const orders = result.orders || [];
            
            if (orders.length === 0) {
                ordersList.innerHTML = '<div class="empty-state">سفارشی یافت نشد</div>';
                return;
            }
            
            ordersList.innerHTML = orders.map(order => {
                const userName = order.userId ? order.userId.name : 'کاربر مهمان';
                const userEmail = order.userId ? order.userId.email : '';
                
                return `
                    <div class="order-item-admin">
                        <div class="order-header">
                            <span class="order-id">سفارش شماره ${order._id.slice(-6)}</span>
                            <span class="order-user">مشتری: ${userName}</span>
                            <span class="order-date">${new Date(order.date).toLocaleString('fa-IR')}</span>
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
                            <span style="margin-left: 1rem; font-size: 0.8rem; color: #f59e0b;">
                                (${order.status === 'pending' ? 'در انتظار' : order.status === 'processing' ? 'در حال پردازش' : order.status === 'completed' ? 'تکمیل شده' : 'لغو شده'})
                            </span>
                        </div>
                        <div class="admin-actions" style="margin-top: 1rem;">
                            <button class="admin-btn small update-order" data-id="${order._id}" data-status="processing">
                                علامت‌گذاری به عنوان در حال پردازش
                            </button>
                            <button class="admin-btn small update-order" data-id="${order._id}" data-status="completed">
                                علامت‌گذاری به عنوان تکمیل شده
                            </button>
                            <button class="admin-btn small delete-order" data-id="${order._id}">
                                حذف
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
            
            // اضافه کردن شنودگرهای رویداد
            ordersList.querySelectorAll('.update-order').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const orderId = e.target.dataset.id;
                    const status = e.target.dataset.status;
                    await updateOrderStatus(orderId, status);
                });
            });
            
            ordersList.querySelectorAll('.delete-order').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const orderId = e.target.dataset.id;
                    await deleteOrder(orderId);
                });
            });
        } catch (error) {
            console.error('خطای بارگذاری سفارشات:', error);
            ordersList.innerHTML = '<div class="empty-state">خطا در بارگذاری سفارشات</div>';
        }
    };

    const updateOrderStatus = async (orderId, status) => {
        try {
            const response = await fetch(`${window.location.origin}/api/orders/${orderId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            
            const result = await response.json();
            
            if (result.success) {
                showToast(`سفارش به عنوان ${status === 'processing' ? 'در حال پردازش' : 'تکمیل شده'} علامت‌گذاری شد`, 'success');
                loadAllOrders(); // بروزرسانی لیست
            } else {
                showToast(result.message || 'خطا در به‌روزرسانی سفارش', 'error');
            }
        } catch (error) {
            console.error('خطای به‌روزرسانی سفارش:', error);
            showToast('خطای شبکه. لطفاً دوباره تلاش کنید.', 'error');
        }
    };

    const deleteOrder = async (orderId) => {
        if (!confirm('آیا مطمئن هستید که می‌خواهید این سفارش را حذف کنید؟')) {
            return;
        }
        
        try {
            const response = await fetch(`${window.location.origin}/api/orders/${orderId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            
            if (result.success) {
                showToast('سفارش با موفقیت حذف شد', 'success');
                loadAllOrders(); // بروزرسانی لیست
            } else {
                showToast(result.message || 'خطا در حذف سفارش', 'error');
            }
        } catch (error) {
            console.error('خطای حذف سفارش:', error);
            showToast('خطای شبکه. لطفاً دوباره تلاش کنید.', 'error');
        }
    };

    // تابع کمکی برای بستن منوی کشویی
    const closeOffCanvasMenu = () => {
        const offCanvasOverlay = document.getElementById('off-canvas-overlay');
        const offCanvasMenu = document.getElementById('off-canvas-menu');
        
        if (offCanvasOverlay && offCanvasMenu) {
            offCanvasOverlay.classList.remove('active');
            offCanvasMenu.classList.remove('active');
        }
    };

    return {
        init,
        showAuthModal,
        showProfileModal,
        updateAuthUI
    };
})();