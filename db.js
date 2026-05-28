// db.js - Veritabanı ve Backend Simülasyonu (localStorage)
// Try-Catch ile Hata Yönetimi Destekli

const DEFAULT_PRODUCTS = [
    // Sıcak İçecekler
    { id: 1, name: 'Çay', price: 15, icon: '☕', category: 'Sıcak İçecek' },
    { id: 2, name: 'Filtre Kahve', price: 45, icon: '☕', category: 'Sıcak İçecek' },
    { id: 3, name: 'Türk Kahvesi', price: 35, icon: '☕', category: 'Sıcak İçecek' },
    { id: 4, name: 'Sütlü Türk Kahvesi', price: 40, icon: '☕', category: 'Sıcak İçecek' },
    { id: 5, name: 'Sahlep', price: 45, icon: '🥛', category: 'Sıcak İçecek' },
    { id: 6, name: 'Sıcak Çikolata', price: 50, icon: '🍫', category: 'Sıcak İçecek' },
    { id: 7, name: 'Bitki Çayı', price: 25, icon: '🍵', category: 'Sıcak İçecek' },
    // Soğuk İçecekler
    { id: 8, name: 'Su', price: 10, icon: '💧', category: 'Soğuk İçecek' },
    { id: 9, name: 'Soda', price: 20, icon: '🍾', category: 'Soğuk İçecek' },
    { id: 10, name: 'Limonata', price: 40, icon: '🍋', category: 'Soğuk İçecek' },
    { id: 11, name: 'Soğuk Kahve', price: 55, icon: '🧊', category: 'Soğuk İçecek' },
    { id: 12, name: 'Ayran', price: 15, icon: '🥛', category: 'Soğuk İçecek' },
    { id: 13, name: 'Portakal Suyu', price: 35, icon: '🍊', category: 'Soğuk İçecek' },
    { id: 14, name: 'Meyve Suyu', price: 30, icon: '🧃', category: 'Soğuk İçecek' },
    { id: 15, name: 'Kola', price: 30, icon: '🥤', category: 'Soğuk İçecek' },
    // Yiyecekler
    { id: 16, name: 'Kaşarlı Tost', price: 60, icon: '🥪', category: 'Yiyecek' },
    { id: 17, name: 'Karışık Tost', price: 75, icon: '🥪', category: 'Yiyecek' },
    { id: 18, name: 'Simit', price: 15, icon: '🥯', category: 'Yiyecek' },
    { id: 19, name: 'Poğaça', price: 20, icon: '🥐', category: 'Yiyecek' },
    { id: 20, name: 'Kek Dilimi', price: 30, icon: '🧁', category: 'Yiyecek' },
    { id: 21, name: 'Sandviç', price: 65, icon: '🥖', category: 'Yiyecek' },
    { id: 22, name: 'Kurabiye', price: 20, icon: '🍪', category: 'Yiyecek' },
    { id: 23, name: 'Gözleme', price: 50, icon: '🫓', category: 'Yiyecek' },
    { id: 24, name: 'Nargile', price: 150, icon: '💨', category: 'Diğer' },
];

const DEFAULT_USERS = [
    { id: 1, cardNo: '1111', balance: 150, points: 25, name: 'Ahmet Yılmaz' },
    { id: 2, cardNo: '2222', balance: 50, points: 5, name: 'Ayşe Kaya' },
    { id: 3, cardNo: '3333', balance: 500, points: 100, name: 'Mehmet Demir' },
    { id: 4, cardNo: '4444', balance: 0, points: 0, name: 'Elif Çelik' },
    { id: 5, cardNo: '5555', balance: 1250, points: 300, name: 'Can Özkan' },
    { id: 6, cardNo: '6666', balance: 75, points: 10, name: 'Zeynep Arslan' },
    { id: 7, cardNo: '7777', balance: 320, points: 55, name: 'Burak Şahin' },
    { id: 8, cardNo: '8888', balance: 10, points: 2, name: 'Selin Koç' },
];

const DEFAULT_TRANSACTIONS = [
    { id: 101, cardNo: '3333', type: 'LOAD', amount: 500, details: 'Kasa Yüklemesi', timestamp: new Date(Date.now() - 86400000).toISOString(), status: 'COMPLETED' },
    { id: 102, cardNo: '1111', type: 'SPEND', amount: 30, details: '2x Çay (Kazanılan Puan: +1.5 ₺)', timestamp: new Date(Date.now() - 7200000).toISOString(), status: 'COMPLETED' },
    { id: 103, cardNo: '2222', type: 'SPEND', amount: 60, details: '1x Kaşarlı Tost (Kazanılan Puan: +3 ₺)', timestamp: new Date(Date.now() - 3600000).toISOString(), status: 'COMPLETED' },
    { id: 104, cardNo: '5555', type: 'LOAD', amount: 1500, details: 'Kasa Yüklemesi', timestamp: new Date(Date.now() - 2700000).toISOString(), status: 'COMPLETED' },
    { id: 105, cardNo: '5555', type: 'SPEND', amount: 250, details: '2x Karışık Tost, 2x Filtre Kahve, 1x Su (Kazanılan Puan: +12.5 ₺)', timestamp: new Date(Date.now() - 1800000).toISOString(), status: 'COMPLETED' },
    { id: 106, cardNo: '6666', type: 'SPEND', amount: 45, details: '3x Çay (Kazanılan Puan: +2.25 ₺)', timestamp: new Date(Date.now() - 1200000).toISOString(), status: 'COMPLETED' },
    { id: 107, cardNo: '7777', type: 'SPEND', amount: 150, details: '1x Nargile (Kazanılan Puan: +7.5 ₺)', timestamp: new Date(Date.now() - 600000).toISOString(), status: 'COMPLETED' },
];

class DB {
    // --- Güvenli localStorage Yardımcıları (Try-Catch ile) ---
    static _getItem(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch (error) {
            console.error('[DB] ' + key + ' okunurken hata:', error);
            return [];
        }
    }
    static _setItem(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('[DB] ' + key + ' yazılırken hata:', error);
            if (typeof Swal !== 'undefined') {
                Swal.fire('Depolama Hatası!', 'Veri kaydedilemedi. Cihaz hafızası dolu olabilir.', 'error');
            }
            return false;
        }
    }

    static init() {
        try {
            if (!localStorage.getItem('products')) {
                this._setItem('products', DEFAULT_PRODUCTS);
            }
            if (!localStorage.getItem('users')) {
                this._setItem('users', DEFAULT_USERS);
            } else {
                // Mevcut kullanıcılar için points alanı yoksa ekle (Migration)
                var users = this._getItem('users');
                var updated = false;
                users = users.map(function(u) {
                    if (u.points === undefined) { u.points = 0; updated = true; }
                    return u;
                });
                if (updated) this._setItem('users', users);
            }
            if (!localStorage.getItem('transactions')) {
                this._setItem('transactions', DEFAULT_TRANSACTIONS);
            }
        } catch (error) {
            console.error('[DB] Veritabanı başlatılırken hata:', error);
            if (typeof Swal !== 'undefined') {
                Swal.fire('Sistem Hatası!', 'Tarayıcı depolama alanına erişilemiyor. Gizli sekmede veya farklı tarayıcıda açmayı deneyin.', 'error');
            }
        }
    }

    // --- Ürün Metotları ---
    static getProducts() { return this._getItem('products'); }
    static addProduct(name, price, icon) {
        var products = this.getProducts();
        var newId = products.length > 0 ? Math.max.apply(null, products.map(function(p){ return p.id; })) + 1 : 1;
        products.push({ id: newId, name: name, price: price, icon: icon, category: 'Diğer' });
        return this._setItem('products', products);
    }
    static deleteProduct(id) {
        var products = this.getProducts().filter(function(p) { return p.id !== id; });
        return this._setItem('products', products);
    }

    // --- Kullanıcı Metotları ---
    static getUserByCard(cardNo) {
        var users = this._getItem('users');
        return users.find(function(u) { return u.cardNo === cardNo; });
    }
    static updateUser(cardNo, newBalance, newPoints) {
        var users = this._getItem('users');
        var userIndex = users.findIndex(function(u) { return u.cardNo === cardNo; });
        if (userIndex !== -1) {
            users[userIndex].balance = parseFloat(newBalance.toFixed(2));
            users[userIndex].points = parseFloat(newPoints.toFixed(2));
            return this._setItem('users', users);
        }
        return false;
    }

    // --- İşlem (Transaction) Metotları ---
    static addTransaction(cardNo, type, amount, details) {
        var txs = this._getItem('transactions');
        txs.push({
            id: Date.now(),
            cardNo: cardNo,
            type: type,       // 'SPEND', 'LOAD', 'DEDUCT', 'REFUND'
            amount: amount,
            details: details,
            timestamp: new Date().toISOString(),
            status: 'COMPLETED'
        });
        return this._setItem('transactions', txs);
    }
    static getTransactions() {
        return this._getItem('transactions').sort(function(a, b) {
            return b.timestamp.localeCompare(a.timestamp);
        });
    }

    // --- İş Mantığı (Business Logic) ---
    static processPayment(cardNo, cartTotal, cartDetails, usePoints) {
        var user = this.getUserByCard(cardNo);
        if (!user) return { success: false, message: 'Kart bulunamadı!' };

        var deductedPoints = 0;
        var remainingAmount = cartTotal;
        var detailsString = cartDetails;

        if (usePoints && user.points > 0) {
            deductedPoints = Math.min(cartTotal, user.points);
            remainingAmount = cartTotal - deductedPoints;
        }

        if (user.balance < remainingAmount) {
            return { success: false, message: 'Yetersiz Bakiye! Ödenecek: ' + remainingAmount + ' ₺, Güncel Bakiye: ' + user.balance + ' ₺' };
        }

        var earnedPoints = parseFloat((remainingAmount * 0.05).toFixed(2));
        var newBalance = user.balance - remainingAmount;
        var newPoints = user.points - deductedPoints + earnedPoints;

        var updateOk = this.updateUser(cardNo, newBalance, newPoints);
        if (!updateOk) return { success: false, message: 'Sistemsel bir hata oluştu (Storage Error).' };

        if (deductedPoints > 0) detailsString += ' (-' + deductedPoints + ' ₺ Puan kullanıldı)';
        detailsString += ' (Kazanılan Puan: +' + earnedPoints + ' ₺)';

        this.addTransaction(cardNo, 'SPEND', remainingAmount, detailsString);
        return { success: true, message: 'Ödeme başarılı! Kazanılan Puan: ' + earnedPoints + '. Kalan Bakiye: ' + newBalance + ' ₺' };
    }

    static loadBalance(cardNo, amount, customerName) {
        var user = this.getUserByCard(cardNo);
        var message = '';
        if (!user) {
            var users = this._getItem('users');
            user = { id: Date.now(), cardNo: cardNo, balance: amount, points: 0, name: customerName || 'İsimsiz Müşteri' };
            users.push(user);
            var ok = this._setItem('users', users);
            if (!ok) return { success: false, message: 'Veritabanı hatası!' };
            message = 'Yeni kart (' + user.name + ') oluşturuldu ve bakiye yüklendi!';
        } else {
            var ok2 = this.updateUser(cardNo, user.balance + amount, user.points);
            if (!ok2) return { success: false, message: 'Veritabanı hatası!' };
            message = (user.name || 'Müşteri') + ' hesabına bakiye başarıyla yüklendi!';
        }
        this.addTransaction(cardNo, 'LOAD', amount, 'Kasa Yüklemesi');
        return { success: true, message: message };
    }

    static deductBalance(cardNo, amount) {
        var user = this.getUserByCard(cardNo);
        if (!user) return { success: false, message: 'Kart bulunamadı!' };
        if (user.balance < amount) return { success: false, message: 'Yetersiz bakiye! Mevcut: ' + user.balance + ' ₺' };
        this.updateUser(cardNo, user.balance - amount, user.points);
        this.addTransaction(cardNo, 'DEDUCT', amount, 'Kasa İadesi / Düşümü');
        return { success: true, message: (user.name || 'Müşteri') + ' hesabından bakiye başarıyla düşüldü!' };
    }

    // İptal / İade Protokolü
    static refundTransaction(txId) {
        var txs = this._getItem('transactions');
        var txIndex = txs.findIndex(function(t) { return t.id === txId; });
        if (txIndex === -1) return { success: false, message: 'İşlem bulunamadı!' };
        var tx = txs[txIndex];
        if (tx.status === 'REFUNDED') return { success: false, message: 'Bu işlem zaten iade edilmiş!' };
        if (tx.type !== 'SPEND') return { success: false, message: 'Sadece satış işlemleri iade edilebilir!' };

        var user = this.getUserByCard(tx.cardNo);
        if (user) this.updateUser(tx.cardNo, user.balance + tx.amount, user.points);

        txs[txIndex].status = 'REFUNDED';
        txs[txIndex].details = '[İPTAL EDİLDİ] ' + tx.details;
        this._setItem('transactions', txs);
        this.addTransaction(tx.cardNo, 'REFUND', tx.amount, 'İşlem İadesi (Log ID: ' + tx.id + ')');
        return { success: true, message: 'İşlem iade edildi ve ' + tx.amount + ' ₺ karta geri yüklendi!' };
    }
}

// Veritabanını başlat
DB.init();
