// Client-Side Receipt OCR with Tesseract.js & Smart Receipt Extraction

export interface OCRReceiptResult {
  merchantName: string;
  totalAmount: number;
  date: string;
  category: string;
  rawText: string;
}

export function parseReceiptText(text: string): OCRReceiptResult {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  let merchantName = "Struk Pembelian";
  let totalAmount = 0;
  let date = new Date().toISOString().split("T")[0];
  let category = "Belanja Harian";

  // 1. Detect Merchant Name (Look at first 4 non-header lines)
  const ignorePatterns = [
    /selamat datang/i,
    /terima kasih/i,
    /struk/i,
    /nota/i,
    /receipt/i,
    /cashier/i,
    /kasir/i,
    /pos\s*#/i,
    /jl\./i,
    /jalan/i,
    /no\./i,
    /telp/i,
    /npwp/i,
    /^\d+$/,
  ];

  for (let i = 0; i < Math.min(lines.length, 5); i++) {
    const line = lines[i];
    if (line.length >= 3 && !ignorePatterns.some((p) => p.test(line))) {
      merchantName = line.replace(/[^a-zA-Z0-9\s&.-]/g, "").trim();
      break;
    }
  }

  // 2. Detect Date (DD/MM/YYYY or YYYY-MM-DD)
  for (const line of lines) {
    const dMatch = line.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
    if (dMatch) {
      const day = dMatch[1].padStart(2, "0");
      const month = dMatch[2].padStart(2, "0");
      let year = dMatch[3];
      if (year.length === 2) year = `20${year}`;
      date = `${year}-${month}-${day}`;
      break;
    }
  }

  // 3. Detect Total Amount
  // Strategy A: Explicit Total Line
  const totalKeywords = [
    /total\s*(?:bayar|belanja|harga|transaksi|tagihan)?/i,
    /grand\s*total/i,
    /jumlah\s*(?:akhir|bayar)?/i,
    /net\s*total/i,
    /cash/i,
    /tunai/i,
  ];

  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    const isTotalKeyword = totalKeywords.some((p) => p.test(line));
    if (isTotalKeyword) {
      // Find numbers in this line or the immediate next line
      const numMatch = line.match(/(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+|\d{4,9})/i);
      if (numMatch) {
        const val = parseInt(numMatch[1].replace(/[.,]/g, ""), 10);
        if (val > totalAmount && val < 100000000) {
          totalAmount = val;
          break;
        }
      }
    }
  }

  // Strategy B: If still 0, look for the largest reasonable amount in bottom half
  if (totalAmount === 0) {
    const allNumbers: number[] = [];
    lines.forEach((line) => {
      const matches = line.match(/(?:rp\.?\s*)?(\d{1,3}(?:\.\d{3})+|\d{4,9})/gi);
      if (matches) {
        matches.forEach((m) => {
          const val = parseInt(m.replace(/[^0-9]/g, ""), 10);
          if (val >= 1000 && val <= 50000000) {
            allNumbers.push(val);
          }
        });
      }
    });

    if (allNumbers.length > 0) {
      totalAmount = Math.max(...allNumbers);
    }
  }

  // 4. Infer Category from Merchant Name
  const lowerMerchant = merchantName.toLowerCase();
  if (/(kopi|coffee|cafe|resto|bakso|ayam|nasi|kitchen|warung|mcd|kfc|pizza|burger)/i.test(lowerMerchant)) {
    category = "Makan & Minum";
  } else if (/(spbu|pertamina|shell|bp|parking|parkir|toll|bengkel)/i.test(lowerMerchant)) {
    category = "Transportasi";
  } else if (/(indomaret|alfamart|superindo|hypermart|lotte|transmart|alfamidi|pasar)/i.test(lowerMerchant)) {
    category = "Belanja Harian";
  } else if (/(gramedia|toko buku|stationery|sekolah)/i.test(lowerMerchant)) {
    category = "Pendidikan & Anak";
  }

  return {
    merchantName,
    totalAmount,
    date,
    category,
    rawText: text,
  };
}

export async function processReceiptImage(
  imageSource: string | File | Blob,
  onProgress?: (progress: number) => void
): Promise<OCRReceiptResult> {
  const Tesseract = await import("tesseract.js");

  const worker = await Tesseract.createWorker("eng+ind");

  if (onProgress) {
    // Tesseract worker progress logging
  }

  const ret = await worker.recognize(imageSource);
  await worker.terminate();

  return parseReceiptText(ret.data.text);
}

