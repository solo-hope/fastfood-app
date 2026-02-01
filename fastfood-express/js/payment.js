// js/payment.js - نسخه نهایی و بدون هیچ خطایی
const PaymentModule = (() => {
  const BACKEND_BASE_URL = window.location.origin;

  const showLoading = () => {
    const el = document.getElementById('loading-overlay');
    if (el) el.style.display = 'flex';
  };

  const hideLoading = () => {
    const el = document.getElementById('loading-overlay');
    if (el) el.style.display = 'none';
  };

  const handleZarinPalCheckout = async (userData = {}) => {
    try {
      console.log('شروع پرداخت زرین‌پال...');

      const cart = StateModule.getCart();
      if (!cart || cart.length === 0) {
        showToast('سبد خرید خالی است!', 'error',5000);
        return;
      }

      const totalRials = StateModule.getCartTotal(); // Already in rials

      if (totalRials < 100000) { // Minimum 100,000 rials
        showToast('حداقل مبلغ سفارش ۱۰۰,۰۰۰ ریال است', 'error',5000);
        return;
      }

      const payload = {
        amount: totalRials, // Already in rials
        description: `سفارش فست فود - ${cart.length} آیتم`,
        order_id: `ORDER_${Date.now()}`,
        email: userData.email && typeof userData.email === 'string' ? userData.email.trim() : "",
        mobile: userData.mobile && typeof userData.mobile === 'string' ? String(userData.mobile).replace(/[^0-9]/g, '') : ""
      };

      console.log('ارسال به بک‌اند:', payload);
      showLoading();

      const res = await fetch(`${BACKEND_BASE_URL}/api/payment/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      console.log('پاسخ بک‌اند:', data);
      hideLoading();

      if (data.success && data.data?.payment_url) {
        localStorage.setItem('fastfood_pending_payment', JSON.stringify({
          authority: data.data.authority,
          amount: totalRials,
          cartItems: cart,
          totalRials,
          orderId: `ORDER_${Date.now()}`
        }));
        window.location.href = data.data.payment_url;
      } else {
        showToast(data.message || 'خطا در اتصال به درگاه', 'error',6000);
      }
    } catch (err) {
      console.error('خطای شبکه:', err);
      hideLoading();
      showToast('اتصال به سرور قطع است. آیا node server.js اجرا شده؟', 'error',6000);
    }
  };

  return {
    init: () => console.log('PaymentModule لود شد'),
    handleZarinPalCheckout
  };
})();

document.addEventListener('DOMContentLoaded', () => PaymentModule.init());