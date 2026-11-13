/**
 * KasFlow Receipt OCR Engine (Client-Side Tesseract.js)
 */

(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.KasFlowOCR = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  const MERCHANT_CATEGORIES = {
    'Belanja Harian': [
      'indomaret', 'alfamart', 'alfamidi', 'superindo', 'hypermart', 
      'transmart', 'hero', 'naga', 'toko', 'pasar', 'minimarket', 
      'apotek', 'kimia farma', 'guardian', 'watsons', 'mart'
    ],
    'Makan': [
      'resto', 'restaurant', 'cafe', 'kafe', 'kopi', 'coffee', 
      'warung', 'bakso', 'mie', 'nasi', 'padang', 'sate', 'mcdonald', 
      'kfc', 'hokben', 'burger', 'pizza', 'dapur', 'kitchen', 'eatery'
    ],
    'Transportasi': [
      'spbu', 'pertamina', 'shell', 'bp', 'vivo', 'parkir', 'parking', 'bensin'
    ],
    'Tagihan & Kuota': [
      'pln', 'pdam', 'telkom', 'indihome', 'pulsa', 'listrik'
    ]
  };

  /**
   * Parse OCR text into structured receipt data
   * @param {string} rawText 
   * @returns {Object} { merchant, date, amount, category, rawText }
   */
  function parseReceiptText(rawText) {
    if (!rawText || typeof rawText !== 'string') {
      return {
        merchant: 'Struk Belanja',
        date: new Date().toISOString().split('T')[0],
        amount: 0,
        category: 'Belanja Harian',
        rawText: ''
      };
    }

    const lines = rawText.split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 0);

    // 1. Extract Merchant Name (top lines, skipping junk)
    let merchant = '';
    for (let i = 0; i < Math.min(5, lines.length); i++) {
      const line = lines[i];
      // Skip pure numeric, barcode, date lines, or very short noise
      if (line.length >= 3 && !/^\d+$/.test(line) && !line.includes('===') && !line.includes('---')) {
        // Strip common unwanted receipt prefixes
        const cleanLine = line.replace(/^(pt|cv|toko|cabang|pos|nota|struk|receipt)\s+/i, '').trim();
        merchant = cleanLine || line;
        break;
      }
    }
    if (!merchant) merchant = 'Struk Belanja';

    // Format merchant as Title Case
    merchant = merchant.split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');

    // 2. Extract Date (DD/MM/YYYY or DD-MM-YYYY)
    let dateStr = new Date().toISOString().split('T')[0];
    const dateMatch = rawText.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})\b/);
    if (dateMatch) {
      let day = parseInt(dateMatch[1], 10);
      let month = parseInt(dateMatch[2], 10);
      let year = parseInt(dateMatch[3], 10);

      // Handle 2-digit year (e.g. 25 -> 2025)
      if (year < 100) year += 2000;

      // Validate date ranges
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        const mm = String(month).padStart(2, '0');
        const dd = String(day).padStart(2, '0');
        dateStr = `${year}-${mm}-${dd}`;
      }
    }

    // 3. Extract Total Amount
    let amount = 0;

    // Search lines containing keywords like TOTAL, TAGIHAN, JUMLAH, BAYAR, HARGA AKHIR
    const totalKeywords = [
      'total akhir', 'grand total', 'total harga', 'total belanja', 
      'total bayar', 'tagihan', 'total', 'jumlah', 'rp', 'bayar'
    ];

    for (const kw of totalKeywords) {
      for (let i = lines.length - 1; i >= 0; i--) { // receipts usually put totals near the bottom
        const line = lines[i].toLowerCase();
        if (line.includes(kw)) {
          // Extract numbers in that line: e.g. "62.500" or "Rp 62.500" or "62500"
          const numMatch = lines[i].match(/(?:rp\.?\s*)?(\d{1,3}(?:\.\d{3})+|\d{4,10})/gi);
          if (numMatch) {
            // Pick the last number on that line (usually the total)
            const rawNum = numMatch[numMatch.length - 1].replace(/[^\d]/g, '');
            const candidate = parseInt(rawNum, 10);
            if (candidate > 100 && candidate < 100000000) {
              amount = candidate;
              break;
            }
          }
        }
      }
      if (amount > 0) break;
    }

    // Fallback: If no keyword found, look for candidate numbers and find the largest reasonable total
    if (amount === 0) {
      const allNumbers = [];
      for (const line of lines) {
        const matches = line.match(/(?:rp\.?\s*)?(\d{1,3}(?:\.\d{3})+|\d{4,10})/gi);
        if (matches) {
          matches.forEach(m => {
            const val = parseInt(m.replace(/[^\d]/g, ''), 10);
            // Skip dates or year numbers or phone numbers
            if (val > 500 && val < 50000000 && val !== 2024 && val !== 2025 && val !== 2026) {
              allNumbers.push(val);
            }
          });
        }
      }
      if (allNumbers.length > 0) {
        amount = Math.max(...allNumbers);
      }
    }

    // 4. Predict Category based on merchant name first, then text content
    let category = '';
    const lowerMerchant = merchant.toLowerCase();

    for (const [catName, keywords] of Object.entries(MERCHANT_CATEGORIES)) {
      for (const kw of keywords) {
        if (lowerMerchant.includes(kw)) {
          category = catName;
          break;
        }
      }
      if (category) break;
    }

    // Fallback to checking full receipt content
    if (!category) {
      const lowerAll = rawText.toLowerCase();
      for (const [catName, keywords] of Object.entries(MERCHANT_CATEGORIES)) {
        for (const kw of keywords) {
          if (lowerAll.includes(kw)) {
            category = catName;
            break;
          }
        }
        if (category) break;
      }
    }

    if (!category) category = 'Belanja Harian';

    return {
      merchant,
      date: dateStr,
      amount,
      category,
      rawText: rawText.trim()
    };
  }

  /**
   * Preprocess image on HTML Canvas for high-accuracy OCR
   * @param {HTMLImageElement|ImageBitmap} img
   * @returns {HTMLCanvasElement}
   */
  function preprocessImageToCanvas(img) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // Constrain dimensions to max 1200px
    const MAX_DIM = 1200;
    let width = img.width || img.naturalWidth || 800;
    let height = img.height || img.naturalHeight || 1000;

    if (width > MAX_DIM || height > MAX_DIM) {
      if (width > height) {
        height = Math.round((height * MAX_DIM) / width);
        width = MAX_DIM;
      } else {
        width = Math.round((width * MAX_DIM) / height);
        height = MAX_DIM;
      }
    }

    canvas.width = width;
    canvas.height = height;

    // Draw original image
    ctx.drawImage(img, 0, 0, width, height);

    // Apply Grayscale and Contrast enhancement
    try {
      const imgData = ctx.getImageData(0, 0, width, height);
      const d = imgData.data;
      const contrast = 1.25; // Increase contrast slightly
      const intercept = 128 * (1 - contrast);

      for (let i = 0; i < d.length; i += 4) {
        // Luminance grayscale
        const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        // Contrast adjustment
        const adjusted = Math.min(255, Math.max(0, gray * contrast + intercept));
        d[i] = adjusted;     // R
        d[i + 1] = adjusted; // G
        d[i + 2] = adjusted; // B
      }
      ctx.putImageData(imgData, 0, 0);
    } catch (e) {
      console.warn('[KasFlow OCR] Canvas pixel processing fallback:', e);
    }

    return canvas;
  }

  /**
   * Process receipt image with Tesseract.js
   * @param {File|Blob} file 
   * @param {Function} onProgress 
   * @returns {Promise<Object>}
   */
  async function processReceiptImage(file, onProgress = () => {}) {
    if (!file) throw new Error('File gambar tidak ditemukan');

    // 1. Load image into Image Element
    const imgUrl = URL.createObjectURL(file);
    const img = new Image();

    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Gagal memuat file gambar struk.'));
      img.src = imgUrl;
    });

    onProgress({ status: 'preprocessing', progress: 0.1 });

    // 2. Preprocess on canvas
    const canvas = preprocessImageToCanvas(img);
    URL.revokeObjectURL(imgUrl);

    // 3. Tesseract OCR Recognition
    if (typeof Tesseract === 'undefined') {
      throw new Error('Library Tesseract.js belum terpasang atau gagal dimuat.');
    }

    onProgress({ status: 'recognizing', progress: 0.2 });

    const result = await Tesseract.recognize(
      canvas,
      'ind+eng',
      {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            const pct = 0.2 + (m.progress || 0) * 0.75;
            onProgress({ status: 'recognizing', progress: Math.min(0.95, pct) });
          }
        }
      }
    );

    onProgress({ status: 'parsing', progress: 0.98 });

    const recognizedText = (result && result.data && result.data.text) ? result.data.text : '';
    console.log('[KasFlow OCR] Recognized text:', recognizedText);

    // 4. Parse text with structured regex engine
    const parsed = parseReceiptText(recognizedText);
    onProgress({ status: 'completed', progress: 1.0 });

    return parsed;
  }

  return {
    MERCHANT_CATEGORIES,
    parseReceiptText,
    preprocessImageToCanvas,
    processReceiptImage
  };
});
