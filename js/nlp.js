/**
 * KasFlow Local NLP Engine (Voice-to-Expense id-ID)
 */

(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.KasFlowNLP = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  const CATEGORY_KEYWORDS = {
    'Makan': [
      'makan', 'minum', 'soto', 'bakso', 'nasi', 'warteg', 'kopi', 'cafe', 
      'jajan', 'beras', 'sarapan', 'siang', 'malam', 'ayam', 'mie', 'snack', 'roti'
    ],
    'Belanja Harian': [
      'belanja', 'sabun', 'odol', 'minyak', 'deterjen', 'indomaret', 'alfamart', 
      'pasar', 'popok', 'supermarket', 'shampoo', 'sampo', 'tisu'
    ],
    'Transportasi': [
      'bensin', 'pertalite', 'pertamax', 'gojek', 'grab', 'ojol', 'angkot', 
      'parkir', 'tol', 'solar', 'kereta', 'krl', 'mrt', 'busway', 'taksi'
    ],
    'Tagihan & Kuota': [
      'pulsa', 'kuota', 'paket data', 'pln', 'listrik', 'token', 'pdam', 
      'wifi', 'indihome', 'bpjs', 'air', 'telkom', 'internet'
    ],
    'Pendidikan/Anak': [
      'spp', 'buku', 'sekolah', 'les', 'kuliah', 'seragam', 'pendidikan', 'kursus', 'anak'
    ],
    'Hiburan': [
      'bioskop', 'tiket', 'main', 'game', 'topup', 'netflix', 'spotify', 'nonton'
    ]
  };

  const INCOME_KEYWORDS = [
    'gaji', 'dapat uang', 'pemasukan', 'transfer masuk', 'transferan', 'bonus', 
    'terima transfer', 'terima uang', 'penjualan', 'dapat'
  ];

  const STOPWORDS = [
    'beli', 'membeli', 'bayar', 'membayar', 'buat', 'untuk', 'sebesar', 
    'seharga', 'senilai', 'rp', 'rupiah', 'kategori'
  ];

  /**
   * Parse Indonesian voice input text into structured transaction data
   * @param {string} rawText
   * @returns {Object} { title, amount, category, type, rawText }
   */
  function parseExpenseVoice(rawText) {
    if (!rawText || typeof rawText !== 'string') {
      return {
        title: 'Transaksi Baru',
        amount: 0,
        category: 'Lainnya',
        type: 'expense',
        rawText: ''
      };
    }

    const cleanInput = rawText.trim();
    let lower = cleanInput.toLowerCase();

    // 1. Detect Transaction Type
    let type = 'expense';
    for (const kw of INCOME_KEYWORDS) {
      if (lower.includes(kw)) {
        type = 'income';
        break;
      }
    }

    // 2. Extract Nominal Amount
    let amount = 0;
    let matchedNominalStr = '';

    // Regex patterns in priority order
    // a. "X ratus ribu" e.g. "2 ratus ribu" = 200000
    const ratusRibuMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*ratus\s*ribu/i);
    if (ratusRibuMatch) {
      const val = parseFloat(ratusRibuMatch[1].replace(',', '.'));
      amount = Math.round(val * 100000);
      matchedNominalStr = ratusRibuMatch[0];
    }

    // b. "X jt" or "X juta" e.g. "1.5 juta" = 1500000, "5 juta" = 5000000
    if (!amount) {
      const jutaMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:jt|juta)\b/i);
      if (jutaMatch) {
        const val = parseFloat(jutaMatch[1].replace(',', '.'));
        amount = Math.round(val * 1000000);
        matchedNominalStr = jutaMatch[0];
      }
    }

    // c. "X rb" or "X ribu" e.g. "15 ribu" = 15000, "65 rb" = 65000
    if (!amount) {
      const ribuMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:rb|ribu)\b/i);
      if (ribuMatch) {
        const val = parseFloat(ribuMatch[1].replace(',', '.'));
        amount = Math.round(val * 1000);
        matchedNominalStr = ribuMatch[0];
      }
    }

    // d. "Xk" e.g. "25k", "15k"
    if (!amount) {
      const kMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*k\b/i);
      if (kMatch) {
        const val = parseFloat(kMatch[1].replace(',', '.'));
        amount = Math.round(val * 1000);
        matchedNominalStr = kMatch[0];
      }
    }

    // e. Thousand-separated number e.g. "22.500" or "100.000" or "Rp 25.000"
    if (!amount) {
      const dotSeparatedMatch = lower.match(/(?:rp\.?\s*)?(\d{1,3}(?:\.\d{3})+)/i);
      if (dotSeparatedMatch) {
        amount = parseInt(dotSeparatedMatch[1].replace(/\./g, ''), 10);
        matchedNominalStr = dotSeparatedMatch[0];
      }
    }

    // f. Plain standalone number e.g. "75000"
    if (!amount) {
      const plainNumMatch = lower.match(/(?:rp\.?\s*)?(\d{4,10})\b/i);
      if (plainNumMatch) {
        amount = parseInt(plainNumMatch[1], 10);
        matchedNominalStr = plainNumMatch[0];
      }
    }

    // 3. Category Detection
    let category = 'Lainnya';
    if (type === 'income') {
      category = lower.includes('gaji') ? 'Gaji' : 'Pemasukan';
    } else {
      // Check for explicit "kategori <nama>" pattern first
      const explicitCatMatch = lower.match(/kategori\s+([a-z\s&/]+)/i);
      if (explicitCatMatch) {
        const requestedCat = explicitCatMatch[1].trim();
        for (const catName of Object.keys(CATEGORY_KEYWORDS)) {
          if (requestedCat.includes(catName.toLowerCase()) || catName.toLowerCase().includes(requestedCat)) {
            category = catName;
            break;
          }
        }
      }

      // Keyword matching if not explicitly resolved
      if (category === 'Lainnya') {
        for (const [catName, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
          let found = false;
          for (const kw of keywords) {
            // Regex word boundary matching or substring matching
            const kwRegex = new RegExp(`\\b${kw}\\b`, 'i');
            if (kwRegex.test(lower)) {
              category = catName;
              found = true;
              break;
            }
          }
          if (found) break;
        }
      }
    }

    // 4. Clean and Extract Item Title / Note
    let titleWork = lower;

    // Remove matched nominal
    if (matchedNominalStr) {
      titleWork = titleWork.replace(matchedNominalStr, ' ');
    }

    // Remove explicit category phrases e.g. "kategori makan", "kategori belanja"
    titleWork = titleWork.replace(/kategori\s+[a-z\s&/]+/gi, ' ');

    // Remove stopwords from the phrase
    const words = titleWork
      .replace(/[^\w\s-]/g, ' ')
      .split(/\s+/)
      .filter(w => w && !STOPWORDS.includes(w));

    let title = words.join(' ').trim();

    // Format title as Title Case
    if (title.length > 0) {
      title = title.split(' ')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
    } else {
      // Fallback title to category or general term
      title = type === 'income' ? (category === 'Gaji' ? 'Gaji Bulanan' : 'Pemasukan') : category;
    }

    return {
      title,
      amount,
      category,
      type,
      rawText: cleanInput
    };
  }

  return {
    CATEGORY_KEYWORDS,
    INCOME_KEYWORDS,
    parseExpenseVoice
  };
});
