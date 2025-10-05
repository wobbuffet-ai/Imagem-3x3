// Photo to PDF Resizer – Static Version
const CM_SIZE = 3;
const MM_SIZE = CM_SIZE * 10; // 30 mm
const TARGET_PX = 113.39; // at ~96 DPI

let srcDataUrl = null;
let resizedDataUrl = null;
let pdfBlob = null;
let busy = false;

const q = (sel) => document.querySelector(sel);
const statusBadge = q('#statusBadge');
const statusText = q('#statusText');

const setStatus = (txt) => {
  statusBadge.textContent = txt;
  statusText.textContent = txt;
};

const fileInput = q('#fileInput');
const btnClear = q('#btnClear');
const btnGenSingle = q('#btnGenSingle');
const btnGenA4 = q('#btnGenA4');
const btnDownload = q('#btnDownload');
const btnShare = q('#btnShare');

const copiesInput = q('#copies');
const marginInput = q('#marginMm');
const gapInput = q('#gapMm');
const orientationSelect = q('#orientation');

const previewSrc = q('#previewSrc');
const placeholderSrc = q('#placeholderSrc');
const previewResized = q('#previewResized');
const placeholderResized = q('#placeholderResized');

function enableDownloadShare(enabled) {
  btnDownload.disabled = !enabled;
  btnShare.disabled = !enabled;
}

function resetAll() {
  srcDataUrl = null;
  resizedDataUrl = null;
  pdfBlob = null;
  previewSrc.src = '';
  previewResized.src = '';
  previewSrc.classList.add('hidden');
  previewResized.classList.add('hidden');
  placeholderSrc.classList.remove('hidden');
  placeholderResized.classList.remove('hidden');
  setStatus('Pronto para iniciar');
  enableDownloadShare(false);
}

async function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

async function drawSquareCover(imageURL, sizePx) {
  const img = await loadImage(imageURL);
  const canvas = document.createElement('canvas');
  canvas.width = sizePx;
  canvas.height = sizePx;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  const scale = Math.max(sizePx / img.width, sizePx / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const dx = (sizePx - drawW) / 2;
  const dy = (sizePx - drawH) / 2;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, sizePx, sizePx);
  ctx.drawImage(img, dx, dy, drawW, drawH);

  return canvas.toDataURL('image/jpeg', 0.95);
}

fileInput.addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  try {
    setStatus('Imagem carregada');
    const dataUrl = await readFileAsDataURL(f);
    srcDataUrl = dataUrl;
    previewSrc.src = dataUrl;
    previewSrc.classList.remove('hidden');
    placeholderSrc.classList.add('hidden');

    // Auto resize
    const resized = await drawSquareCover(srcDataUrl, Math.round(TARGET_PX));
    resizedDataUrl = resized;
    previewResized.src = resizedDataUrl;
    previewResized.classList.remove('hidden');
    placeholderResized.classList.add('hidden');
    setStatus('Imagem redimensionada 3×3 cm');
  } catch (err) {
    console.error(err);
    setStatus('Ocorreu um erro');
  }
});

btnClear.addEventListener('click', () => resetAll());

btnGenSingle.addEventListener('click', async () => {
  if (!resizedDataUrl || busy) return;
  busy = true;
  setStatus('Gerando PDF...');
  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: [MM_SIZE, MM_SIZE] });
    doc.addImage(resizedDataUrl, 'JPEG', 0, 0, MM_SIZE, MM_SIZE, undefined, 'FAST');
    pdfBlob = doc.output('blob');
    setStatus('PDF gerado');
    enableDownloadShare(true);
  } catch (e) {
    console.error(e);
    setStatus('Ocorreu um erro');
  } finally {
    busy = false;
  }
});

btnGenA4.addEventListener('click', async () => {
  if (!resizedDataUrl || busy) return;
  busy = true;
  setStatus('Gerando PDF A4...');
  try {
    const { jsPDF } = window.jspdf;
    const orientation = orientationSelect.value; // 'portrait' | 'landscape'
    const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation });

    const pageW = orientation === 'portrait' ? 210 : 297;
    const pageH = orientation === 'portrait' ? 297 : 210;

    const tile = MM_SIZE; // 30 mm
    const gap = Math.max(0, Number(gapInput.value) || 0);
    const margin = Math.max(0, Number(marginInput.value) || 0);
    const usableW = pageW - 2 * margin;
    const usableH = pageH - 2 * margin;

    const cols = Math.max(1, Math.floor((usableW + gap) / (tile + gap)));
    const rows = Math.max(1, Math.floor((usableH + gap) / (tile + gap)));
    const perPage = cols * rows;

    const copiesDesired = Math.max(0, Number(copiesInput.value) || 0);
    const totalNeeded = copiesDesired > 0 ? copiesDesired : perPage;

    let remaining = totalNeeded;
    let first = true;
    while (remaining > 0) {
      if (!first) doc.addPage('a4', orientation);
      first = false;

      let placedThisPage = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (remaining <= 0) break;
          const x = margin + c * (tile + gap);
          const y = margin + r * (tile + gap);
          if (x + tile <= pageW + 0.01 && y + tile <= pageH + 0.01) {
            doc.addImage(resizedDataUrl, 'JPEG', x, y, tile, tile, undefined, 'FAST');
            placedThisPage++;
            remaining--;
          }
        }
      }
      if (copiesDesired === 0) break;
      if (placedThisPage === 0) break;
    }

    pdfBlob = doc.output('blob');
    setStatus('PDF gerado');
    enableDownloadShare(true);
  } catch (e) {
    console.error(e);
    setStatus('Ocorreu um erro');
  } finally {
    busy = false;
  }
});

btnDownload.addEventListener('click', () => {
  if (!pdfBlob) return;
  const url = URL.createObjectURL(pdfBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'photo_3x3cm.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

btnShare.addEventListener('click', async () => {
  if (!pdfBlob) return;
  const file = new File([pdfBlob], 'photo_3x3cm.pdf', { type: 'application/pdf' });
  const navAny = navigator;
  if (navAny.canShare && navAny.canShare({ files: [file] })) {
    try {
      await navAny.share({
        files: [file],
        title: '3×3 cm Photo',
        text: 'PDF gerado (3×3 cm).'
      });
    } catch {}
  } else {
    // Reverte para download
    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photo_3x3cm.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
});
