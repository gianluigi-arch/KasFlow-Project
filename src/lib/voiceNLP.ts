// Voice-to-Expense NLP Parser Indonesia (id-ID)

export interface ParsedVoiceResult {
  rawText: string;
  amount: number;
  description: string;
  category: string;
  type: "income" | "expense";
}

// Indonesian words to numbers map
const INDO_WORD_MAP: Record<string, number> = {
  satu: 1,
  dua: 2,
  tiga: 3,
  empat: 4,
  lima: 5,
  enam: 6,
  tujuh: 7,
  delapan: 8,
  sembilan: 9,
  sepuluh: 10,
  sebelas: 11,
};

export function parseVoiceInput(text: string): ParsedVoiceResult {
  const clean = text.toLowerCase().trim();
  let amount = 0;
  let type: "income" | "expense" = "expense";
  let category = "Lainnya";

  // 1. Detect Income vs Expense
  const incomeKeywords = [
    "gaji", "terima", "dapat", "dapet", "pemasukan", "bonus", "transfer masuk",
    "hasil jual", "cair", "jual", "piutang"
  ];
  if (incomeKeywords.some((w) => clean.includes(w))) {
    type = "income";
    category = "Gaji & Pendapatan";
  }

  // 2. Extract Amount
  // Pattern A: "1.5 juta", "2,5 jt", "2 juta"
  const jutaMatch = clean.match(/(\d+(?:[.,]\d+)?)\s*(?:juta|jt)/i);
  if (jutaMatch) {
    const val = parseFloat(jutaMatch[1].replace(",", "."));
    amount = Math.round(val * 1000000);
  }

  // Pattern B: "50 ribu", "50rb", "50 k", "50k", "seratus ribu"
  if (!amount) {
    if (clean.includes("seratus ribu")) {
      amount = 100000;
    } else if (clean.includes("setengah juta")) {
      amount = 500000;
    } else if (clean.includes("seperempat juta")) {
      amount = 250000;
    } else if (clean.includes("sepuluh ribu")) {
      amount = 10000;
    } else if (clean.includes("dua puluh ribu")) {
      amount = 20000;
    } else if (clean.includes("lima puluh ribu")) {
      amount = 50000;
    } else {
      const ribuMatch = clean.match(/(\d+(?:[.,]\d+)?)\s*(?:ribu|rb|k)/i);
      if (ribuMatch) {
        const val = parseFloat(ribuMatch[1].replace(",", "."));
        amount = Math.round(val * 1000);
      }
    }
  }

  // Pattern C: Plain digits (e.g. "Rp 25.000", "25000")
  if (!amount) {
    const plainMatch = clean.match(/(?:rp\.?\s*)?(\d{1,3}(?:\.\d{3})+|\d{4,9})/i);
    if (plainMatch) {
      amount = parseInt(plainMatch[1].replace(/\./g, ""), 10);
    }
  }

  // 3. Category Categorization (if not income)
  if (type === "expense") {
    if (/(makan|minum|kopi|coffee|cafe|resto|bakso|nasi|sate|warmindo|pizza|burger|mcd|gofood|shopeefood|grabfood)/.test(clean)) {
      category = "Makan & Minum";
    } else if (/(ojek|gojek|grab|bensin|pertalite|pertamax|solar|parkir|tol|krl|kereta|busway|transjakarta|mrt|angkot|taksi)/.test(clean)) {
      category = "Transportasi";
    } else if (/(belanja|indomaret|alfamart|supermarket|minimarket|pasar|sabun|shampo|beras|minyak|sayur|daging|telur|galon)/.test(clean)) {
      category = "Belanja Harian";
    } else if (/(pulsa|kuota|paket data|internet|wifi|indihome|listrik|pln|token|air|pdam|bpjs|netflix|spotify|youtube)/.test(clean)) {
      category = "Tagihan & Hiburan";
    } else if (/(sekolah|spp|buku|kursus|les|kuliah|pampers|susu formula|mainan)/.test(clean)) {
      category = "Pendidikan & Anak";
    }
  }

  // 4. Clean Description: remove numbers, units, trigger words
  let description = clean
    .replace(/(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(?:juta|jt|ribu|rb|k)?/gi, "")
    .replace(/(?:seratus|sepuluh|dua puluh|lima puluh)\s*ribu/gi, "")
    .replace(/\b(beli|bayar|buat|untuk|tadi|kemarin|seharga|sebesar)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!description) {
    description = category !== "Lainnya" ? category : type === "income" ? "Pemasukan" : "Pengeluaran";
  } else {
    // Capitalize first letter
    description = description.charAt(0).toUpperCase() + description.slice(1);
  }

  return {
    rawText: text,
    amount,
    description,
    category,
    type,
  };
}

