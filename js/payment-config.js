/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Manual Payment Configuration (QRIS Statis, Bank Transfer, 3-Digit Unique Code,
   & WhatsApp Confirmation)

   PANDUAN PENGATURAN:
   1. Ganti `whatsappNumber` dengan nomor WhatsApp Admin ZAELZO (format 628xxx,
      tanpa tanda + atau spasi, contoh: '6281234567890').
   2. Upload gambar QRIS resmi Anda ke `/assets/payment/qris-zaelzo.png` lalu
      ubah `qris.image` di bawah menjadi '/assets/payment/qris-zaelzo.png'.
   3. Isi nomor rekening & nama pemilik asli pada `banks`.
   ========================================================================== */

window.ZAELZO_PAYMENT_CONFIG = (function () {
  const CONFIG = {
    // TODO: Isi nomor WhatsApp admin Anda (format 628xxxxxxxxxx tanpa +/spasi)
    whatsappNumber: '',
    merchantName: 'ZAELZO — House of Perfume',
    paymentExpiryHours: 24,

    // Kode unik 3 digit otomatis (101 - 999) untuk memudahkan verifikasi mutasi
    uniqueCode: {
      enabled: true,
      min: 101,
      max: 999
    },

    // QRIS Statis Toko
    qris: {
      id: 'qris',
      label: 'QRIS Statis (Semua Bank & E-Wallet)',
      shortLabel: 'QRIS Statis',
      merchantName: 'ZAELZO HOUSE OF PERFUME',
      nmid: 'ID102026ZAELZO000',
      image: '/assets/payment/qris-zaelzo.svg',
      note: 'Scan melalui BCA Mobile, Livin Mandiri, BRImo, BNI Mobile, GoPay, OVO, DANA, atau ShopeePay lalu masukkan nominal persis hingga 3 digit terakhir.'
    },

    // Rekening Transfer Bank Manual
    banks: [
      {
        id: 'bank-bca',
        bankName: 'Bank BCA',
        label: 'Transfer Bank BCA',
        shortLabel: 'Transfer BCA',
        accountNumber: '0000 0000 00',
        accountHolder: 'ZAELZO HOUSE OF PERFUME',
        branch: 'KCU Jakarta'
      },
      {
        id: 'bank-mandiri',
        bankName: 'Bank Mandiri',
        label: 'Transfer Bank Mandiri',
        shortLabel: 'Transfer Mandiri',
        accountNumber: '000 00 0000000 0',
        accountHolder: 'ZAELZO HOUSE OF PERFUME',
        branch: 'KC Jakarta'
      }
    ]
  };

  function generateUniqueCode() {
    if (!CONFIG.uniqueCode.enabled) return 0;
    const { min, max } = CONFIG.uniqueCode;
    return Math.floor(min + Math.random() * (max - min + 1));
  }

  function getBankById(channelId) {
    return CONFIG.banks.find((b) => b.id === channelId) || null;
  }

  function formatTransferAmountParts(amount) {
    const num = Math.max(0, Math.round(Number(amount) || 0));
    const formatted = 'Rp ' + num.toLocaleString('id-ID');
    // Highlight last 3 digits (unique code)
    if (formatted.length > 3) {
      return {
        prefix: formatted.slice(0, -3),
        lastThree: formatted.slice(-3),
        full: formatted,
        raw: String(num)
      };
    }
    return { prefix: '', lastThree: formatted, full: formatted, raw: String(num) };
  }

  function buildWhatsAppMessage(order) {
    const fmt = window.ZAELZO_CATALOG.formatIDR;
    const itemLines = (order.items || [])
      .map((i) => `  • ${i.name} (${i.size}) × ${i.qty} — ${fmt(i.price * i.qty)}`)
      .join('\n');

    const cust = order.customer || {};
    const hasStructuredRegion = Boolean(cust.province || cust.district || cust.village);
    const fullRegion = hasStructuredRegion
      ? [
          cust.village ? `Kel. ${cust.village}` : null,
          cust.district ? `Kec. ${cust.district}` : null,
          cust.city || null,
          cust.province || null,
          cust.postalCode ? `Kode Pos ${cust.postalCode}` : null
        ]
          .filter(Boolean)
          .join(', ')
      : '';

    const lines = [
      'Halo Admin ZAELZO,',
      'Saya ingin mengonfirmasi pembayaran pesanan berikut:',
      '',
      `No. Pesanan: #${order.id}`,
      `Nama: ${cust.name || '-'}`,
      `WhatsApp: ${cust.phone || '-'}`,
      `Metode Bayar: ${order.payment}`,
      '',
      'Detail Produk:',
      itemLines,
      order.vial ? `  • Free 2ML Vial: ${order.vial}` : null,
      order.giftNote ? `  • Gift Note: "${order.giftNote}"` : null,
      '',
      `Pengiriman: ${order.shippingMethod || 'Express Insured'} (${cust.city || '-'})`,
      `Alamat: ${hasStructuredRegion && cust.streetAddress ? cust.streetAddress : cust.address || '-'}`,
      fullRegion ? `Wilayah: ${fullRegion}` : null,
      order.uniqueCode ? `Kode Unik 3 Digit: +Rp ${order.uniqueCode}` : null,
      `Total Transfer Persis: ${fmt(order.total)}`,
      '',
      'Saya lampirkan bukti transfer bersama pesan ini. Terima kasih.'
    ].filter((line) => line !== null);

    return lines.join('\n');
  }

  function buildWhatsAppConfirmUrl(order) {
    const cleanPhone = String(CONFIG.whatsappNumber || '').replace(/[^0-9]/g, '');
    const text = encodeURIComponent(buildWhatsAppMessage(order));
    return cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${text}`
      : `https://wa.me/?text=${text}`;
  }

  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(String(text));
      } else {
        const ta = document.createElement('textarea');
        ta.value = String(text);
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      window.ZAELZO_UI?.toast(successMsg || 'Berhasil disalin ke clipboard.');
      return true;
    } catch {
      window.ZAELZO_UI?.toast('Gagal menyalin otomatis. Silakan salin manual.');
      return false;
    }
  }

  return {
    CONFIG,
    generateUniqueCode,
    getBankById,
    formatTransferAmountParts,
    buildWhatsAppMessage,
    buildWhatsAppConfirmUrl,
    copyToClipboard
  };
})();
