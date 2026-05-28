// app.js - Kasiyer ve Sepet Mantığı
// SweetAlert2 Toast ile bildirimler, AudioContext ile sesli geri bildirim

var cart = [];
var audioCtx;

// SweetAlert2 Toast Yapılandırması
var Toast = Swal.mixin({
    toast: true,
    position: 'bottom-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    background: '#1e293b',
    color: '#f8fafc'
});

function initApp() {
    renderProducts();
    renderCart();

    document.body.addEventListener('click', function() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }, { once: true });

    document.getElementById('card-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') processPayment();
    });
}

// --- Sesli Geri Bildirim (AudioContext API) ---
function playSound(type) {
    if (!audioCtx) return;
    try {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        var oscillator = audioCtx.createOscillator();
        var gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        if (type === 'success') {
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(1760, audioCtx.currentTime + 0.1);
            gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.3);
        } else {
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
            gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.4);
        }
    } catch (e) {
        console.warn('Ses çalma hatası:', e);
    }
}

// --- Ürün Render ---
function renderProducts() {
    var grid = document.getElementById('products-grid');
    var products = DB.getProducts();
    grid.innerHTML = products.map(function(p) {
        return '<div class="product-card glass" onclick="addToCart(' + p.id + ')">' +
            '<div class="product-icon">' + p.icon + '</div>' +
            '<div class="product-name">' + p.name + '</div>' +
            '<div class="product-price">' + p.price + ' ₺</div>' +
        '</div>';
    }).join('');
}

// --- Sepet İşlemleri ---
function addToCart(productId) {
    var product = DB.getProducts().find(function(p) { return p.id === productId; });
    var existing = cart.find(function(item) { return item.id === productId; });
    if (existing) { existing.quantity += 1; }
    else { cart.push({ id: product.id, name: product.name, price: product.price, icon: product.icon, quantity: 1 }); }
    renderCart();
}

function removeFromCart(productId) {
    cart = cart.filter(function(item) { return item.id !== productId; });
    renderCart();
}

function changeQuantity(productId, delta) {
    var item = cart.find(function(i) { return i.id === productId; });
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) removeFromCart(productId);
        else renderCart();
    }
}

function clearCart() {
    cart = [];
    renderCart();
    document.getElementById('card-input').value = '';
    document.getElementById('use-points-checkbox').checked = false;
    document.body.classList.remove('low-balance-glow');
}

function renderCart() {
    var container = document.getElementById('cart-items');
    var totalEl = document.getElementById('cart-total-price');

    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart">Sepet boş, ürün seçiniz.</div>';
        totalEl.textContent = '0 ₺';
        return;
    }

    container.innerHTML = cart.map(function(item) {
        return '<div class="cart-item">' +
            '<div class="cart-item-info">' +
                '<span class="cart-item-title">' + item.name + '</span>' +
                '<span class="cart-item-price">' + item.price + ' ₺</span>' +
            '</div>' +
            '<div class="cart-item-qty">' +
                '<button class="qty-btn" onclick="changeQuantity(' + item.id + ', -1)">-</button>' +
                '<span>' + item.quantity + '</span>' +
                '<button class="qty-btn" onclick="changeQuantity(' + item.id + ', 1)">+</button>' +
            '</div>' +
        '</div>';
    }).join('');

    var total = cart.reduce(function(sum, item) { return sum + (item.price * item.quantity); }, 0);
    totalEl.textContent = total + ' ₺';
}

// --- SweetAlert2 Toast Bildirimi ---
function showToast(message, type) {
    Toast.fire({ icon: type || 'info', title: message });
}

// --- Ödeme İşlemi ---
function processPayment() {
    if (cart.length === 0) {
        showToast('Sepet boş!', 'error');
        playSound('error');
        return;
    }

    var cardInput = document.getElementById('card-input');
    var usePoints = document.getElementById('use-points-checkbox').checked;
    var cardNo = cardInput.value.trim();

    if (!cardNo) {
        showToast('Lütfen kart numarasını girin!', 'error');
        playSound('error');
        cardInput.focus();
        return;
    }

    var total = cart.reduce(function(sum, item) { return sum + (item.price * item.quantity); }, 0);
    var details = cart.map(function(item) { return item.quantity + 'x ' + item.name; }).join(', ');

    var result = DB.processPayment(cardNo, total, details, usePoints);

    if (result.success) {
        showToast(result.message, 'success');
        playSound('success');
        clearCart();

        // Düşük bakiye kontrolü
        var user = DB.getUserByCard(cardNo);
        if (user && user.balance < 20) {
            setTimeout(function() {
                showToast('DİKKAT: Bakiyeniz çok düşük (' + user.balance + ' ₺)', 'warning');
                document.body.classList.add('low-balance-glow');
                playSound('error');
            }, 1000);
        }
    } else {
        showToast(result.message, 'error');
        playSound('error');
    }
}

document.addEventListener('DOMContentLoaded', initApp);
