// admin.js - Yönetim Paneli Mantığı
// SweetAlert2 ile şık onay/uyarı pencereleri, Chart.js ile grafikler

var productsChartInstance = null;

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

document.addEventListener('DOMContentLoaded', function() {
    renderDashboard();
    renderLogs();
    renderProductsList();
});

function showToast(message, type) {
    Toast.fire({ icon: type || 'info', title: message });
}

// --- Bakiye Yükleme / Çıkarma ---
function handleBalance(action) {
    var cardNo = document.getElementById('load-card-input').value.trim();
    var amount = parseFloat(document.getElementById('load-amount-input').value);
    var customerName = document.getElementById('load-name-input').value.trim();

    if (!cardNo) return showToast('Kart numarasını giriniz!', 'error');
    if (isNaN(amount) || amount <= 0) return showToast('Geçerli bir tutar giriniz!', 'error');

    var result = (action === 'load') ? DB.loadBalance(cardNo, amount, customerName) : DB.deductBalance(cardNo, amount);

    if (result.success) {
        showToast(result.message, 'success');
        document.getElementById('load-card-input').value = '';
        document.getElementById('load-amount-input').value = '';
        document.getElementById('load-name-input').value = '';
        renderDashboard();
        renderLogs();
    } else {
        showToast(result.message, 'error');
    }
}

// --- İade Protokolü (SweetAlert2 Onay Penceresi ile) ---
function handleRefund(txId) {
    Swal.fire({
        title: 'Emin misiniz?',
        text: 'Bu işlemi iptal edip ücreti müşteriye iade etmek istediğinize emin misiniz?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#ef4444',
        confirmButtonText: 'Evet, İade Et',
        cancelButtonText: 'İptal',
        background: '#1e293b',
        color: '#f8fafc'
    }).then(function(result) {
        if (result.isConfirmed) {
            var dbResult = DB.refundTransaction(txId);
            if (dbResult.success) {
                Swal.fire({ title: 'İade Edildi!', text: dbResult.message, icon: 'success', background: '#1e293b', color: '#f8fafc' });
                renderDashboard();
                renderLogs();
            } else {
                Swal.fire({ title: 'Hata!', text: dbResult.message, icon: 'error', background: '#1e293b', color: '#f8fafc' });
            }
        }
    });
}

// --- Ürün Yönetimi ---
function addNewProduct() {
    var name = document.getElementById('new-product-name').value.trim();
    var price = parseFloat(document.getElementById('new-product-price').value);
    var icon = document.getElementById('new-product-icon').value.trim() || '☕';

    if (!name || isNaN(price) || price <= 0) return showToast('Geçerli bir ürün adı ve fiyat girin!', 'error');

    DB.addProduct(name, price, icon);
    showToast('Ürün başarıyla eklendi!', 'success');
    document.getElementById('new-product-name').value = '';
    document.getElementById('new-product-price').value = '';
    document.getElementById('new-product-icon').value = '';
    renderProductsList();
}

function deleteProduct(id) {
    Swal.fire({
        title: 'Emin misiniz?',
        text: 'Ürünü silmek istediğinize emin misiniz?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#ef4444',
        confirmButtonText: 'Evet, Sil',
        cancelButtonText: 'Vazgeç',
        background: '#1e293b',
        color: '#f8fafc'
    }).then(function(result) {
        if (result.isConfirmed) {
            DB.deleteProduct(id);
            showToast('Ürün silindi!', 'success');
            renderProductsList();
        }
    });
}

function renderProductsList() {
    var products = DB.getProducts();
    var tbody = document.getElementById('admin-products-list');
    tbody.innerHTML = products.map(function(p) {
        return '<tr style="border-bottom: 1px solid rgba(255,255,255,0.1);">' +
            '<td style="padding: 0.5rem; width: 30px; text-align: center;">' + p.icon + '</td>' +
            '<td style="padding: 0.5rem;">' + p.name + '</td>' +
            '<td style="padding: 0.5rem; color: var(--success); font-weight: bold;">' + p.price + ' ₺</td>' +
            '<td style="padding: 0.5rem; text-align: right;"><button onclick="deleteProduct(' + p.id + ')" style="background: var(--danger); border: none; color: white; padding: 0.2rem 0.5rem; border-radius: 4px; cursor: pointer;">Sil</button></td>' +
        '</tr>';
    }).join('');
}

// --- Dashboard ve Grafik ---
function renderDashboard() {
    var txs = DB.getTransactions();
    var totalSales = 0, totalLoaded = 0, totalItems = 0;
    var productCounts = {};

    txs.forEach(function(tx) {
        if (tx.status === 'COMPLETED') {
            if (tx.type === 'SPEND') {
                totalSales += tx.amount;
                if (tx.details) {
                    var parts = tx.details.split(', ');
                    parts.forEach(function(part) {
                        var match = part.match(/(\d+)x\s+([^()]+)/);
                        if (match && match[1] && match[2]) {
                            var count = parseInt(match[1], 10);
                            var pName = match[2].trim();
                            totalItems += count;
                            productCounts[pName] = (productCounts[pName] || 0) + count;
                        }
                    });
                }
            } else if (tx.type === 'LOAD') {
                totalLoaded += tx.amount;
            }
        }
    });

    document.getElementById('total-sales').textContent = totalSales + ' ₺';
    document.getElementById('total-loaded').textContent = totalLoaded + ' ₺';
    document.getElementById('total-items').textContent = totalItems;
    drawChart(productCounts);
}

function drawChart(productCounts) {
    var ctx = document.getElementById('productsChart').getContext('2d');
    var labels = Object.keys(productCounts);
    var data = Object.values(productCounts);
    var colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16'];

    if (productsChartInstance) productsChartInstance.destroy();

    if (labels.length === 0) {
        productsChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: { labels: ['Veri Yok'], datasets: [{ data: [1], backgroundColor: ['#334155'] }] },
            options: { plugins: { legend: { position: 'right', labels: { color: '#94a3b8' } } } }
        });
        return;
    }

    Chart.defaults.color = '#94a3b8';
    productsChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{ data: data, backgroundColor: colors.slice(0, labels.length), borderWidth: 0, hoverOffset: 4 }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'right', labels: { color: '#f8fafc', font: { family: 'Outfit' } } } }
        }
    });
}

// --- İşlem Logları ---
function renderLogs() {
    var txs = DB.getTransactions();
    var tbody = document.getElementById('logs-table-body');

    if (txs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color: var(--text-secondary);">Henüz işlem bulunmuyor.</td></tr>';
        return;
    }

    tbody.innerHTML = txs.map(function(tx) {
        var date = new Date(tx.timestamp).toLocaleString('tr-TR');
        var user = DB.getUserByCard(tx.cardNo);
        var customerName = user ? user.name : 'Silinmiş Kart';
        var isRefunded = tx.status === 'REFUNDED';

        var badgeClass, typeText, amountPrefix, amountColor;

        if (tx.type === 'SPEND') {
            badgeClass = 'badge-spend'; typeText = 'Satış'; amountPrefix = '-'; amountColor = 'var(--danger)';
        } else if (tx.type === 'LOAD') {
            badgeClass = 'badge-load'; typeText = 'Yükleme'; amountPrefix = '+'; amountColor = 'var(--success)';
        } else if (tx.type === 'DEDUCT') {
            badgeClass = 'badge-spend'; typeText = 'Bakiye İptali'; amountPrefix = '-'; amountColor = 'var(--warning)';
        } else if (tx.type === 'REFUND') {
            badgeClass = 'badge-refund'; typeText = 'İade Gerçekleşti'; amountPrefix = '+'; amountColor = 'var(--text-secondary)';
        }

        if (isRefunded) {
            badgeClass = 'badge-refund'; typeText = 'İPTAL EDİLDİ'; amountColor = 'var(--text-secondary)';
        }

        var rowClass = isRefunded ? 'refunded-row' : '';
        var refundButton = (tx.type === 'SPEND' && !isRefunded)
            ? '<button class="btn-refund" onclick="handleRefund(' + tx.id + ')">İade Et</button>'
            : '-';

        return '<tr class="' + rowClass + '">' +
            '<td>' + date + '</td>' +
            '<td style="font-family: monospace; font-size: 1.1rem;">' + tx.cardNo + '</td>' +
            '<td style="font-weight: 500;">' + customerName + '</td>' +
            '<td><span class="badge ' + badgeClass + '">' + typeText + '</span></td>' +
            '<td style="color: ' + amountColor + '; font-weight: 600;">' + amountPrefix + tx.amount + ' ₺</td>' +
            '<td style="font-size: 0.9rem;">' + tx.details + '</td>' +
            '<td>' + refundButton + '</td>' +
        '</tr>';
    }).join('');
}
