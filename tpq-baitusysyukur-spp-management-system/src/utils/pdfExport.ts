import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/**
 * Canvas context helper to convert any CSS color string into standard #rrggbb or rgba(...)
 */
const canvasCtx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;

/**
 * Replaces a CSS function call (e.g. oklch(...), oklab(...), color-mix(...)) with a fallback string,
 * correctly handling nested parentheses and complex syntax without leaving syntax artifacts.
 */
export function replaceCssFunction(cssText: string, funcName: string, replacement: string = 'transparent'): string {
  if (!cssText) return '';
  let result = '';
  let i = 0;
  const lowerCss = cssText.toLowerCase();
  const searchStr = funcName.toLowerCase() + '(';

  while (i < cssText.length) {
    const idx = lowerCss.indexOf(searchStr, i);
    if (idx === -1) {
      result += cssText.slice(i);
      break;
    }
    result += cssText.slice(i, idx);
    let depth = 1;
    let j = idx + searchStr.length;
    while (j < cssText.length && depth > 0) {
      if (cssText[j] === '(') depth++;
      else if (cssText[j] === ')') depth--;
      j++;
    }
    result += replacement;
    i = j;
  }
  return result;
}

/**
 * Resolves any CSS color string into a valid, standard RGB/RGBA/Hex color.
 * If canvas or conversion fails, returns the fallback color.
 */
export function resolveCssColor(colorStr: string, fallback: string = 'transparent'): string {
  if (!colorStr || colorStr === 'transparent' || colorStr === 'rgba(0, 0, 0, 0)') {
    return 'transparent';
  }

  // If colorStr contains unsupported functions, try resolving via canvas 2D
  if (
    colorStr.includes('oklch') ||
    colorStr.includes('oklab') ||
    colorStr.includes('color-mix') ||
    colorStr.includes('light-dark') ||
    colorStr.includes('lab(') ||
    colorStr.includes('lch(')
  ) {
    if (canvasCtx) {
      try {
        canvasCtx.fillStyle = '#00000000';
        canvasCtx.fillStyle = colorStr;
        const res = canvasCtx.fillStyle;
        if (res && res !== '#00000000') {
          return res;
        }
      } catch (e) {
        // ignore
      }
    }
    return fallback;
  }

  return colorStr;
}

/**
 * Temporarily sanitizes all <style> elements in document.head so html2canvas's CSS parser
 * doesn't crash on modern color functions like oklab(), oklch(), color-mix(), etc.,
 * then restores them immediately afterwards.
 */
async function withSanitizedStylesheets<T>(action: () => Promise<T>): Promise<T> {
  const stylesToRestore: { el: HTMLStyleElement; original: string }[] = [];

  try {
    const styleEls = Array.from(document.querySelectorAll('style'));
    for (const styleEl of styleEls) {
      const text = styleEl.textContent || '';
      if (
        text.includes('oklch') ||
        text.includes('oklab') ||
        text.includes('color-mix') ||
        text.includes('light-dark') ||
        text.includes('lab(') ||
        text.includes('lch(')
      ) {
        stylesToRestore.push({ el: styleEl, original: text });
        let cleanText = text;
        const funcs = ['oklch', 'oklab', 'color-mix', 'light-dark', 'lab', 'lch'];
        for (const fn of funcs) {
          cleanText = replaceCssFunction(cleanText, fn, 'transparent');
        }
        styleEl.textContent = cleanText;
      }
    }
    return await action();
  } finally {
    for (const item of stylesToRestore) {
      item.el.textContent = item.original;
    }
  }
}

/**
 * Prepares isolated cloned document for html2canvas rendering.
 * Copies live computed styles (RGB format) directly onto cloned elements' inline style attributes,
 * ensuring vibrant theme colors, crisp text contrast, sharp borders, and zero black blocks.
 */
function sanitizeClonedDoc(clonedDoc: Document, elementId: string, originalElement: HTMLElement) {
  // Clean unsupported CSS functions from <style> and <link> elements in clonedDoc
  clonedDoc.querySelectorAll('style, link[rel="stylesheet"]').forEach((styleEl) => {
    try {
      let text = styleEl.textContent || '';
      if (
        text.includes('oklch') ||
        text.includes('oklab') ||
        text.includes('color-mix') ||
        text.includes('light-dark') ||
        text.includes('lab(') ||
        text.includes('lch(')
      ) {
        const funcs = ['oklch', 'oklab', 'color-mix', 'light-dark', 'lab', 'lch'];
        for (const fn of funcs) {
          text = replaceCssFunction(text, fn, 'transparent');
        }
        styleEl.textContent = text;
      }
    } catch (e) {
      // Ignore
    }
  });

  const clonedElement = clonedDoc.getElementById(elementId);
  if (!clonedElement) return;

  clonedElement.style.backgroundColor = '#ffffff';
  clonedElement.style.color = '#111827';
  clonedElement.style.display = 'block';
  clonedElement.style.visibility = 'visible';
  clonedElement.style.opacity = '1';

  const originalElements = [originalElement, ...Array.from(originalElement.querySelectorAll('*'))];
  const clonedElements = [clonedElement, ...Array.from(clonedElement.querySelectorAll('*'))];

  originalElements.forEach((origEl, idx) => {
    const targetEl = clonedElements[idx] as HTMLElement;
    if (!targetEl || !(origEl instanceof HTMLElement)) return;

    try {
      const computed = window.getComputedStyle(origEl);

      const color = resolveCssColor(computed.color, '#111827');
      const bg = resolveCssColor(computed.backgroundColor, 'transparent');
      const border = resolveCssColor(computed.borderColor, 'transparent');

      if (color && color !== 'transparent') {
        targetEl.style.color = color;
      } else {
        targetEl.style.color = '#111827';
      }

      if (bg && bg !== 'transparent') {
        targetEl.style.backgroundColor = bg;
      } else if (targetEl.id === elementId) {
        targetEl.style.backgroundColor = '#ffffff';
      } else {
        targetEl.style.backgroundColor = 'transparent';
      }

      if (border && border !== 'transparent' && computed.borderWidth !== '0px') {
        targetEl.style.borderColor = border;
        targetEl.style.borderWidth = computed.borderWidth;
        targetEl.style.borderStyle = computed.borderStyle || 'solid';
      }

      if (computed.borderRadius) targetEl.style.borderRadius = computed.borderRadius;
      if (computed.padding) targetEl.style.padding = computed.padding;
      if (computed.fontSize) targetEl.style.fontSize = computed.fontSize;
      if (computed.fontWeight) targetEl.style.fontWeight = computed.fontWeight;
      if (computed.fontFamily) targetEl.style.fontFamily = computed.fontFamily;
      if (computed.textAlign) targetEl.style.textAlign = computed.textAlign;

      if (computed.fill && computed.fill !== 'none') {
        targetEl.style.fill = resolveCssColor(computed.fill, '#2AB7CA');
      }
      if (computed.stroke && computed.stroke !== 'none') {
        targetEl.style.stroke = resolveCssColor(computed.stroke, '#2AB7CA');
      }

      targetEl.style.opacity = '1';
      targetEl.style.visibility = 'visible';

      // Clean inline style attribute if present
      const inlineStyle = targetEl.getAttribute('style');
      if (inlineStyle && (inlineStyle.includes('oklch') || inlineStyle.includes('oklab') || inlineStyle.includes('color-mix'))) {
        let cleanInline = inlineStyle;
        const funcs = ['oklch', 'oklab', 'color-mix', 'light-dark', 'lab', 'lch'];
        for (const fn of funcs) {
          cleanInline = replaceCssFunction(cleanInline, fn, 'transparent');
        }
        targetEl.setAttribute('style', cleanInline);
      }
    } catch (e) {
      console.warn('Style copy warning:', e);
    }
  });
}

/**
 * Downloads a DOM element as a high-quality PDF document
 */
export async function downloadElementAsPDF(elementId: string, filename: string): Promise<boolean> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with ID '${elementId}' not found.`);
    alert(`Elemen dengan ID '${elementId}' tidak ditemukan.`);
    return false;
  }

  return await withSanitizedStylesheets(async () => {
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 800,
        onclone: (clonedDoc) => sanitizeClonedDoc(clonedDoc, elementId, element),
      });

      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const maxImgWidth = pdfWidth - margin * 2;
      const maxImgHeight = pdfHeight - margin * 2;

      let imgWidth = maxImgWidth;
      let imgHeight = (canvas.height * imgWidth) / canvas.width;

      if (imgHeight > maxImgHeight) {
        imgHeight = maxImgHeight;
        imgWidth = (canvas.width * imgHeight) / canvas.height;
      }

      const xPos = margin + (maxImgWidth - imgWidth) / 2;
      const yPos = margin;

      pdf.addImage(imgData, 'PNG', xPos, yPos, imgWidth, imgHeight);
      pdf.save(`${filename}.pdf`);
      return true;
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Gagal mengunduh PDF. Silakan coba kembali.');
      return false;
    }
  });
}

/**
 * Downloads a DOM element as a high-quality PNG or JPG image
 */
export async function downloadElementAsImage(
  elementId: string,
  filename: string,
  format: 'png' | 'jpg' = 'png'
): Promise<boolean> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with ID '${elementId}' not found.`);
    alert(`Elemen dengan ID '${elementId}' tidak ditemukan.`);
    return false;
  }

  return await withSanitizedStylesheets(async () => {
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 800,
        onclone: (clonedDoc) => sanitizeClonedDoc(clonedDoc, elementId, element),
      });

      const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
      const dataUrl = canvas.toDataURL(mimeType, format === 'jpg' ? 0.95 : 1.0);

      const link = document.createElement('a');
      link.download = `${filename}.${format}`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    } catch (error) {
      console.error(`Error generating ${format.toUpperCase()} image:`, error);
      alert(`Gagal mengunduh gambar ${format.toUpperCase()}. Silakan coba kembali.`);
      return false;
    }
  });
}

/**
 * Prints a specific DOM element cleanly.
 * Renders high-resolution canvas image into an offscreen iframe or fallback mount.
 */
export async function printElement(elementId: string, fallbackFilename: string = 'Dokumen'): Promise<boolean> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with ID '${elementId}' not found for printing.`);
    alert(`Elemen dengan ID '${elementId}' tidak ditemukan.`);
    return false;
  }

  return await withSanitizedStylesheets(async () => {
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 800,
        onclone: (clonedDoc) => sanitizeClonedDoc(clonedDoc, elementId, element),
      });

      const imgData = canvas.toDataURL('image/png');

      // Method A: Print via offscreen iframe
      const printViaIframe = (): Promise<boolean> => {
        return new Promise((resolve) => {
          try {
            const iframe = document.createElement('iframe');
            iframe.style.position = 'fixed';
            iframe.style.left = '-9999px';
            iframe.style.top = '0px';
            iframe.style.width = '800px';
            iframe.style.height = '1100px';
            iframe.style.border = '0';
            iframe.style.zIndex = '-9999';
            document.body.appendChild(iframe);

            const doc = iframe.contentWindow?.document;
            if (!doc) {
              if (document.body.contains(iframe)) document.body.removeChild(iframe);
              resolve(false);
              return;
            }

            doc.open();
            doc.write(`
              <!DOCTYPE html>
              <html lang="id">
                <head>
                  <title>Cetak Dokumen - TPQ BaitusySyukur</title>
                  <meta charset="utf-8" />
                  <style>
                    @page {
                      size: A4 portrait;
                      margin: 10mm;
                    }
                    html, body {
                      margin: 0;
                      padding: 0;
                      background: #ffffff;
                      text-align: center;
                    }
                    img {
                      max-width: 100%;
                      height: auto;
                      display: block;
                      margin: 0 auto;
                    }
                  </style>
                </head>
                <body>
                  <img id="print-img" src="${imgData}" alt="Cetak Dokumen" />
                </body>
              </html>
            `);
            doc.close();

            const triggerPrint = () => {
              setTimeout(() => {
                try {
                  iframe.contentWindow?.focus();
                  iframe.contentWindow?.print();
                  setTimeout(() => {
                    if (document.body.contains(iframe)) document.body.removeChild(iframe);
                    resolve(true);
                  }, 1000);
                } catch (e) {
                  console.warn('Iframe print error:', e);
                  if (document.body.contains(iframe)) document.body.removeChild(iframe);
                  resolve(false);
                }
              }, 300);
            };

            const imgEl = doc.getElementById('print-img') as HTMLImageElement;
            if (imgEl) {
              if (imgEl.complete) {
                triggerPrint();
              } else {
                imgEl.onload = triggerPrint;
                imgEl.onerror = () => {
                  if (document.body.contains(iframe)) document.body.removeChild(iframe);
                  resolve(false);
                };
              }
            } else {
              triggerPrint();
            }
          } catch (err) {
            console.warn('Iframe print setup error:', err);
            resolve(false);
          }
        });
      };

      const iframeSuccess = await printViaIframe();
      if (iframeSuccess) return true;

      // Method B: Direct Body Mount Fallback
      let printMount = document.getElementById('print-mount-point');
      if (!printMount) {
        printMount = document.createElement('div');
        printMount.id = 'print-mount-point';
        document.body.appendChild(printMount);
      }

      const printImg = document.createElement('img');
      printImg.src = imgData;
      printImg.style.maxWidth = '100%';
      printImg.style.height = 'auto';
      printImg.style.display = 'block';
      printImg.style.margin = '0 auto';

      printMount.innerHTML = '';
      printMount.appendChild(printImg);

      document.body.classList.add('is-printing-active');
      window.print();

      setTimeout(() => {
        document.body.classList.remove('is-printing-active');
        if (printMount && printMount.parentNode) {
          printMount.innerHTML = '';
        }
      }, 1000);

      return true;
    } catch (err) {
      console.warn('Print generation failed, falling back to PDF download:', err);
      return await downloadElementAsPDF(elementId, fallbackFilename);
    }
  });
}
