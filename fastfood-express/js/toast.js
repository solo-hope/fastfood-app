// toast.js - Global toast helper for all HTML files
window.showToast = (message, type = 'info', duration = null) => {
    // Smart duration based on type if not specified
    if (duration === null) {
        switch(type) {
            case 'success':
                duration = 7000; // 7 seconds for success
                break;
            case 'error':
                duration = 8000; // 8 seconds for errors
                break;
            case 'warning':
                duration = 6000; // 6 seconds for warnings
                break;
            case 'info':
            default:
                duration = 5000; // 5 seconds for info
        }
    }
    
    // Auto-extend for Persian messages
    const hasPersian = /[\u0600-\u06FF]/.test(message);
    if (hasPersian) {
        duration = Math.max(duration, 8000); // Minimum 8 seconds for Persian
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
    if (hasPersian) {
        toast.lang = 'fa';
        toast.dir = 'rtl';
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

    // Pause on hover for better readability
    toast.addEventListener('mouseenter', () => {
        clearTimeout(timer);
    });
    
    toast.addEventListener('mouseleave', () => {
        setTimeout(() => {
            toast.style.animation = 'toastOut 0.6s ease forwards';
            setTimeout(() => toast.remove(), 600);
        }, 2000);
    });

    toast.querySelector('.toast-close').onclick = () => {
        clearTimeout(timer);
        toast.style.animation = 'toastOut 0.6s ease forwards';
        setTimeout(() => toast.remove(), 600);
    };
};