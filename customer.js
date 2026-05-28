// customer.js - Müşteri Bakiye Sorgulama
// SweetAlert2 ile şık uyarılar, AudioContext ile sesli geri bildirim

var audioCtx;
document.body.addEventListener('click', function() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}, { once: true });

function playBuzzer() {
    if (!audioCtx) return;
    try {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        var oscillator = audioCtx.createOscillator();
        var gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
        console.warn('Ses çalma hatası:', e);
    }
}

document.getElementById('query-card-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') queryBalance();
});

function queryBalance() {
    var cardInput = document.getElementById('query-card-input');
    var cardNo = cardInput.value.trim();
    var resultArea = document.getElementById('result-area');
    var balanceDisplay = document.getElementById('balance-display');
    var pointsDisplay = document.getElementById('points-display');

    document.body.classList.remove('low-balance-glow');
    balanceDisplay.classList.remove('balance-low');

    if (!cardNo) {
        Swal.fire({ title: 'Eksik Bilgi', text: 'Lütfen kart numaranızı giriniz!', icon: 'warning', background: '#1e293b', color: '#f8fafc' });
        return;
    }

    var user = DB.getUserByCard(cardNo);

    if (!user) {
        Swal.fire({ title: 'Hata', text: 'Bu numaraya ait kart bulunamadı!', icon: 'error', background: '#1e293b', color: '#f8fafc' });
        resultArea.style.display = 'none';
        return;
    }

    document.getElementById('customer-welcome').textContent = 'Hoş Geldin, ' + (user.name || 'İsimsiz Müşteri') + '!';
    balanceDisplay.textContent = user.balance + ' ₺';
    pointsDisplay.textContent = user.points + ' Puan';

    if (user.balance < 20) {
        document.body.classList.add('low-balance-glow');
        balanceDisplay.classList.add('balance-low');
        playBuzzer();
    }

    var txs = DB.getTransactions();
    var userTxs = txs.filter(function(tx) { return tx.cardNo === cardNo && tx.status === 'COMPLETED'; });

    var lastTxEl = document.getElementById('last-transaction');
    if (userTxs.length > 0) {
        var last = userTxs[0];
        var date = new Date(last.timestamp).toLocaleString('tr-TR');
        var typeStr = '';
        if (last.type === 'SPEND') typeStr = '<span style="color:var(--danger)">Harcama</span>';
        else if (last.type === 'LOAD') typeStr = '<span style="color:var(--success)">Yükleme</span>';
        else if (last.type === 'DEDUCT') typeStr = '<span style="color:var(--warning)">Bakiye İptali</span>';

        lastTxEl.innerHTML =
            '<div style="display:flex; justify-content: space-between; margin-bottom: 0.25rem;"><strong>Tür:</strong> ' + typeStr + '</div>' +
            '<div style="display:flex; justify-content: space-between; margin-bottom: 0.25rem;"><strong>Tutar:</strong> <span>' + last.amount + ' ₺</span></div>' +
            '<div style="display:flex; justify-content: space-between; margin-bottom: 0.25rem;"><strong>Detay:</strong> <span>' + last.details + '</span></div>' +
            '<div style="display:flex; justify-content: space-between; font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.5rem;"><span>' + date + '</span></div>';
    } else {
        lastTxEl.innerHTML = 'Henüz işlem bulunmuyor.';
    }

    resultArea.style.display = 'block';
}
