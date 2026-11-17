/**
 * KasFlow Voice Recognition Controller (id-ID)
 * Powered by Web Speech API
 */

(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.KasFlowVoice = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  let recognition = null;
  let isListening = false;

  function isSupported() {
    return typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  }

  function initRecognition() {
    if (!isSupported()) return null;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const instance = new SpeechRecognition();
    instance.lang = 'id-ID';
    instance.continuous = false;
    instance.interimResults = false;
    instance.maxAlternatives = 1;

    instance.onstart = () => {
      isListening = true;
      updateListeningUI(true);
    };

    instance.onresult = (event) => {
      isListening = false;
      updateListeningUI(false);

      if (event.results && event.results[0] && event.results[0][0]) {
        const transcript = event.results[0][0].transcript;
        console.log('[KasFlow Voice] Transcript received:', transcript);
        handleTranscriptSuccess(transcript);
      }
    };

    instance.onerror = (event) => {
      console.warn('[KasFlow Voice] Error:', event.error);
      isListening = false;
      updateListeningUI(false);

      if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        showToast('Akses mikrofon ditolak. Izinkan izin mikrofon di browser Anda.', 'error');
      } else if (event.error === 'no-speech') {
        showToast('Tidak ada suara terdeteksi. Silakan coba lagi dan bicara lebih jelas.', 'info');
      } else if (event.error !== 'aborted') {
        showToast('Gagal memproses suara: ' + event.error, 'error');
      }
    };

    instance.onend = () => {
      isListening = false;
      updateListeningUI(false);
    };

    return instance;
  }

  function startListening() {
    if (!isSupported()) {
      showToast('Browser Anda belum mendukung Web Speech API. Rekomendasi gunakan Google Chrome.', 'error');
      return;
    }

    try {
      if (!recognition) {
        recognition = initRecognition();
      }
      recognition.start();
    } catch (err) {
      console.error('[KasFlow Voice] Start error:', err);
      // If already started, try aborting first then start
      try {
        recognition.abort();
        setTimeout(() => recognition.start(), 200);
      } catch (e) {
        showToast('Mikrofon sedang aktif atau sibuk. Coba lagi.', 'error');
      }
    }
  }

  function stopListening() {
    if (recognition && isListening) {
      try {
        recognition.abort();
      } catch (err) {
        console.warn('[KasFlow Voice] Stop error:', err);
      }
    }
    isListening = false;
    updateListeningUI(false);
  }

  function updateListeningUI(listening) {
    const overlay = document.getElementById('voice-overlay') || document.getElementById('voice-modal') || document.getElementById('modal-voice');
    if (!overlay) return;

    if (listening) {
      if (typeof window.openModal === 'function') {
        window.openModal(overlay.id || 'voice-overlay');
      } else {
        overlay.classList.remove('hidden', 'pointer-events-none');
        overlay.classList.add('flex', 'pointer-events-auto');
      }
    } else {
      if (typeof window.closeModal === 'function') {
        window.closeModal(overlay.id || 'voice-overlay');
      } else {
        overlay.classList.add('hidden', 'pointer-events-none');
        overlay.classList.remove('flex', 'pointer-events-auto');
      }
    }
  }

  function handleTranscriptSuccess(transcript) {
    if (typeof window.KasFlowNLP !== 'undefined' && typeof window.openTxModal === 'function') {
      const parsed = window.KasFlowNLP.parseExpenseVoice(transcript);
      console.log('[KasFlow Voice] Parsed Result:', parsed);

      // Open review modal with parsed data
      window.openTxModal({
        type: parsed.type,
        amount: parsed.amount,
        category: parsed.category,
        note: parsed.title,
        voiceText: parsed.rawText
      });

      showToast('Suara berhasil diproses! Periksa & simpan transaksi.', 'success');
    }
  }

  function showToast(message, type = 'info') {
    if (typeof window.showNotificationToast === 'function') {
      window.showNotificationToast(message, type);
    } else {
      alert(message);
    }
  }

  return {
    isSupported,
    startListening,
    stopListening
  };
});
