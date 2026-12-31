(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BannerWaveSVGRenderer = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const FONT_FAMILY = "'Inter', 'Plus Jakarta Sans', 'Segoe UI', Roboto, Arial, sans-serif";

  function fmt(n) {
    return Number(n).toFixed(1).replace(/\.0$/, '');
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==================== SHARED VARIED SILHOUETTE PATH HELPERS ====================
  function rectD(x, y, w, h, r) {
    const rr = Math.min(r || 0, w / 2, h / 2);
    return `M ${fmt(x + rr)} ${fmt(y)} L ${fmt(x + w - rr)} ${fmt(y)} Q ${fmt(x + w)} ${fmt(y)} ${fmt(x + w)} ${fmt(y + rr)} L ${fmt(x + w)} ${fmt(y + h - rr)} Q ${fmt(x + w)} ${fmt(y + h)} ${fmt(x + w - rr)} ${fmt(y + h)} L ${fmt(x + rr)} ${fmt(y + h)} Q ${fmt(x)} ${fmt(y + h)} ${fmt(x)} ${fmt(y + h - rr)} L ${fmt(x)} ${fmt(y + rr)} Q ${fmt(x)} ${fmt(y)} ${fmt(x + rr)} ${fmt(y)} Z`;
  }

  function asymRectD(x, y, w, h, rTL, rTR, rBR, rBL) {
    const maxR = Math.min(w, h) / 2;
    const tl = Math.min(rTL || 0, maxR), tr = Math.min(rTR || 0, maxR);
    const br = Math.min(rBR || 0, maxR), bl = Math.min(rBL || 0, maxR);
    return `M ${fmt(x + tl)} ${fmt(y)} L ${fmt(x + w - tr)} ${fmt(y)} Q ${fmt(x + w)} ${fmt(y)} ${fmt(x + w)} ${fmt(y + tr)} L ${fmt(x + w)} ${fmt(y + h - br)} Q ${fmt(x + w)} ${fmt(y + h)} ${fmt(x + w - br)} ${fmt(y + h)} L ${fmt(x + bl)} ${fmt(y + h)} Q ${fmt(x)} ${fmt(y + h)} ${fmt(x)} ${fmt(y + h - bl)} L ${fmt(x)} ${fmt(y + tl)} Q ${fmt(x)} ${fmt(y)} ${fmt(x + tl)} ${fmt(y)} Z`;
  }

  function chamferRectD(x, y, w, h, cTL, cTR, cBR, cBL, r) {
    const rr = r || 0;
    const p = [];
    if (cTL > 0) p.push(`M ${fmt(x)} ${fmt(y + cTL)} L ${fmt(x + cTL)} ${fmt(y)}`);
    else p.push(`M ${fmt(x)} ${fmt(y + rr)} Q ${fmt(x)} ${fmt(y)} ${fmt(x + rr)} ${fmt(y)}`);
    if (cTR > 0) p.push(`L ${fmt(x + w - cTR)} ${fmt(y)} L ${fmt(x + w)} ${fmt(y + cTR)}`);
    else p.push(`L ${fmt(x + w - rr)} ${fmt(y)} Q ${fmt(x + w)} ${fmt(y)} ${fmt(x + w)} ${fmt(y + rr)}`);
    if (cBR > 0) p.push(`L ${fmt(x + w)} ${fmt(y + h - cBR)} L ${fmt(x + w - cBR)} ${fmt(y + h)}`);
    else p.push(`L ${fmt(x + w)} ${fmt(y + h - rr)} Q ${fmt(x + w)} ${fmt(y + h)} ${fmt(x + w - rr)} ${fmt(y + h)}`);
    if (cBL > 0) p.push(`L ${fmt(x + cBL)} ${fmt(y + h)} L ${fmt(x)} ${fmt(y + h - cBL)}`);
    else p.push(`L ${fmt(x + rr)} ${fmt(y + h)} Q ${fmt(x)} ${fmt(y + h)} ${fmt(x)} ${fmt(y + h - rr)}`);
    p.push('Z');
    return p.join(' ');
  }

  function ticketD(x, y, w, h, notch) {
    const n = Math.min(notch || 12, w / 4, h / 4);
    return `M ${fmt(x + n)} ${fmt(y)} L ${fmt(x + w - n)} ${fmt(y)} A ${fmt(n)} ${fmt(n)} 0 0 0 ${fmt(x + w)} ${fmt(y + n)} L ${fmt(x + w)} ${fmt(y + h - n)} A ${fmt(n)} ${fmt(n)} 0 0 0 ${fmt(x + w - n)} ${fmt(y + h)} L ${fmt(x + n)} ${fmt(y + h)} A ${fmt(n)} ${fmt(n)} 0 0 0 ${fmt(x)} ${fmt(y + h - n)} L ${fmt(x)} ${fmt(y + n)} A ${fmt(n)} ${fmt(n)} 0 0 0 ${fmt(x + n)} ${fmt(y)} Z`;
  }

  function folderTabD(x, y, w, h, tabW, tabH, r) {
    const rr = Math.min(r || 16, w / 4, (h - tabH) / 3);
    const tx0 = x + (w - tabW) / 2, tx1 = tx0 + tabW;
    return [
      `M ${fmt(x + rr)} ${fmt(y + tabH)}`,
      `L ${fmt(tx0 - 18)} ${fmt(y + tabH)}`,
      `Q ${fmt(tx0 - 4)} ${fmt(y + tabH)} ${fmt(tx0 + 2)} ${fmt(y + tabH - 12)}`,
      `L ${fmt(tx0 + 8)} ${fmt(y + 10)}`,
      `Q ${fmt(tx0 + 12)} ${fmt(y)} ${fmt(tx0 + 24)} ${fmt(y)}`,
      `L ${fmt(tx1 - 24)} ${fmt(y)}`,
      `Q ${fmt(tx1 - 12)} ${fmt(y)} ${fmt(tx1 - 8)} ${fmt(y + 10)}`,
      `L ${fmt(tx1 - 2)} ${fmt(y + tabH - 12)}`,
      `Q ${fmt(tx1 + 4)} ${fmt(y + tabH)} ${fmt(tx1 + 18)} ${fmt(y + tabH)}`,
      `L ${fmt(x + w - rr)} ${fmt(y + tabH)}`,
      `Q ${fmt(x + w)} ${fmt(y + tabH)} ${fmt(x + w)} ${fmt(y + tabH + rr)}`,
      `L ${fmt(x + w)} ${fmt(y + h - rr)}`,
      `Q ${fmt(x + w)} ${fmt(y + h)} ${fmt(x + w - rr)} ${fmt(y + h)}`,
      `L ${fmt(x + rr)} ${fmt(y + h)}`,
      `Q ${fmt(x)} ${fmt(y + h)} ${fmt(x)} ${fmt(y + h - rr)}`,
      `L ${fmt(x)} ${fmt(y + tabH + rr)}`,
      `Q ${fmt(x)} ${fmt(y + tabH)} ${fmt(x + rr)} ${fmt(y + tabH)} Z`,
    ].join(' ');
  }

  function scallopedSealD(cx, cy, rOuter, rInner, lobes) {
    const steps = lobes * 2;
    const parts = [];
    for (let i = 0; i <= steps; i++) {
      const ang = (i * Math.PI) / lobes - Math.PI / 2;
      const rr = i % 2 === 0 ? rOuter : rInner;
      const px = cx + Math.cos(ang) * rr, py = cy + Math.sin(ang) * rr;
      if (i === 0) parts.push(`M ${fmt(px)} ${fmt(py)}`);
      else {
        const prevAng = ((i - 0.5) * Math.PI) / lobes - Math.PI / 2;
        const cpR = rr * 1.03;
        parts.push(`Q ${fmt(cx + Math.cos(prevAng) * cpR)} ${fmt(cy + Math.sin(prevAng) * cpR)} ${fmt(px)} ${fmt(py)}`);
      }
    }
    parts.push('Z');
    return parts.join(' ');
  }

  function waveRibbonD(x, y, w, h, amp) {
    const a = amp || 8;
    return [
      `M ${fmt(x + 22)} ${fmt(y)}`,
      `C ${fmt(x + w * 0.35)} ${fmt(y - a)}, ${fmt(x + w * 0.65)} ${fmt(y + a)}, ${fmt(x + w - 22)} ${fmt(y)}`,
      `Q ${fmt(x + w)} ${fmt(y)} ${fmt(x + w)} ${fmt(y + h / 2)}`,
      `Q ${fmt(x + w)} ${fmt(y + h)} ${fmt(x + w - 22)} ${fmt(y + h)}`,
      `C ${fmt(x + w * 0.65)} ${fmt(y + h + a)}, ${fmt(x + w * 0.35)} ${fmt(y + h - a)}, ${fmt(x + 22)} ${fmt(y + h)}`,
      `Q ${fmt(x)} ${fmt(y + h)} ${fmt(x)} ${fmt(y + h / 2)}`,
      `Q ${fmt(x)} ${fmt(y)} ${fmt(x + 22)} ${fmt(y)} Z`,
    ].join(' ');
  }

  function rect(x, y, w, h, r, attrs) {
    return `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}"${r ? ` rx="${fmt(r)}" ry="${fmt(r)}"` : ''} ${attrs || ''} />`;
  }

  function shapeCardSVG(d, fill, stroke, strokeW) {
    return `<g filter="url(#wave-card-shadow)"><path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${fmt(strokeW || 3)}"` : ''} /></g>`;
  }

  function textEl(text, x, y, opts) {
    if (!text) return '';
    const o = opts || {};
    const anchor = o.align === 'center' ? 'middle' : o.align === 'right' ? 'end' : 'start';
    const styleAttr = o.italic ? ' font-style="italic"' : '';
    const strokeAttr = o.stroke
      ? ` stroke="${o.stroke}" stroke-width="${fmt(o.lineWidth || 6)}" stroke-linejoin="round" paint-order="stroke fill"`
      : '';
    return `<text x="${fmt(x)}" y="${fmt(y)}" font-family="${FONT_FAMILY}" font-size="${fmt(o.size || 18)}" font-weight="${o.weight || 700}"${styleAttr} text-anchor="${anchor}" fill="${o.fill || o.color || '#064E28'}"${strokeAttr}>${esc(text)}</text>`;
  }

  function checkSVG(cx, cy, r, bg, tickColor) {
    return `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="${bg}" />` +
      `<path d="M ${fmt(cx - r * 0.42)} ${fmt(cy + r * 0.02)} L ${fmt(cx - r * 0.1)} ${fmt(cy + r * 0.36)} L ${fmt(cx + r * 0.44)} ${fmt(cy - r * 0.3)}" fill="none" stroke="${tickColor}" stroke-width="${fmt(Math.max(1.8, r * 0.28))}" stroke-linecap="round" stroke-linejoin="round" />`;
  }

  function coverInPathSVG(href, d, x, y, w, h, clipDefs, id) {
    if (!href) return '';
    clipDefs.push(`<clipPath id="${id}"><path d="${d}" /></clipPath>`);
    return `<g clip-path="url(#${id})"><image href="${href}" x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" preserveAspectRatio="xMidYMid slice" /></g>`;
  }

  function circularLogoSVG(href, cx, cy, clipR, logoSize, clipDefs, id) {
    if (!href) return '';
    clipDefs.push(`<clipPath id="${id}"><circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(clipR)}" /></clipPath>`);
    return `<g clip-path="url(#${id})"><image href="${href}" x="${fmt(cx - logoSize / 2)}" y="${fmt(cy - logoSize / 2)}" width="${fmt(logoSize)}" height="${fmt(logoSize)}" preserveAspectRatio="xMidYMid meet" /></g>`;
  }

  function wrapLines(text, maxChars) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    const out = [];
    let cur = '';
    words.forEach((w) => {
      const cand = cur ? cur + ' ' + w : w;
      if (cand.length > maxChars && cur) { out.push(cur); cur = w; }
      else cur = cand;
    });
    if (cur) out.push(cur);
    return out;
  }

  // ==================== VECTOR ICONS ====================
  function gradCapScrollSVG(cx, cy, s) {
    return `<g transform="translate(${fmt(cx)},${fmt(cy)}) rotate(-8) scale(${fmt(s)})">
      <g transform="translate(10,28) rotate(-4.5)">${rect(-34, -8, 66, 16, 8, 'fill="#FFFDF5" stroke="#063B14" stroke-width="3.5"')}${rect(-6, -8, 12, 16, 0, 'fill="#EAB308"')}${rect(-3, -10, 6, 20, 0, 'fill="#DC2626"')}</g>
      <path d="M -26 0 L 26 0 L 22 19 Q 0 28 -22 19 Z" fill="#1E293B" stroke="#052E10" stroke-width="3.5" />
      <polygon points="0,-28 50,-6 0,14 -50,-6" fill="#0F172A" stroke="#052E10" stroke-width="3.5" stroke-linejoin="round" />
      <path d="M 0 -6 L -34 4 L -36 28" fill="none" stroke="#FACC15" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="-36" cy="30" r="5.5" fill="#FACC15" />
    </g>`;
  }

  function openBookSVG(cx, cy, s) {
    return `<g transform="translate(${fmt(cx)},${fmt(cy)}) rotate(8) scale(${fmt(s)})">
      <polygon points="0,22 -48,12 -40,-24 0,-14 40,-24 48,12" fill="#1E293B" stroke="#052E10" stroke-width="3.5" stroke-linejoin="round" />
      <path d="M 0 16 Q -22 4 -40 8 L -34 -22 Q -16 -24 0 -14 Z" fill="#FFFFFF" stroke="#052E10" stroke-width="3.2" stroke-linejoin="round" />
      <path d="M 0 16 Q 22 4 40 8 L 34 -22 Q 16 -24 0 -14 Z" fill="#FFFFFF" stroke="#052E10" stroke-width="3.2" stroke-linejoin="round" />
      <path d="M -28 -12 L -8 -8 M 8 -8 L 28 -12 M -28 -5 L -8 -1 M 8 -1 L 28 -5 M -28 2 L -8 6 M 8 6 L 28 2" fill="none" stroke="#94A3B8" stroke-width="2.2" stroke-linecap="round" />
    </g>`;
  }

  function laptopIconSVG(cx, cy, s, showText) {
    return `<g transform="translate(${fmt(cx)},${fmt(cy)}) scale(${fmt(s)})">
      ${rect(-32, -22, 64, 40, 5, 'fill="#1E293B" stroke="#064E28" stroke-width="2.8"')}
      ${rect(-26, -16, 52, 28, 3, 'fill="#38BDF8" stroke="#064E28" stroke-width="1.6"')}
      ${showText ? textEl('</>', 0, 4, { size: 17, weight: 900, color: '#063B14', align: 'center' }) : '<path d="M -10 -4 L -16 0 L -10 4 M 10 -4 L 16 0 L 10 4 M 3 -6 L -3 6" fill="none" stroke="#063B14" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />'}
      ${rect(-39, 18, 78, 8, 4, 'fill="#CBD5E1" stroke="#064E28" stroke-width="2.8"')}
    </g>`;
  }

  function motoIconSVG(cx, cy, s) {
    return `<g transform="translate(${fmt(cx)},${fmt(cy)}) scale(${fmt(s)})">
      <circle cx="-24" cy="12" r="13" fill="none" stroke="#0F172A" stroke-width="6" />
      <circle cx="24" cy="12" r="13" fill="none" stroke="#0F172A" stroke-width="6" />
      <circle cx="-24" cy="12" r="4" fill="#FACC15" />
      <circle cx="24" cy="12" r="4" fill="#FACC15" />
      <polygon points="-24,10 -10,-8 14,-8 26,8 4,12" fill="#16A34A" stroke="#052E10" stroke-width="2.8" stroke-linejoin="round" />
      <path d="M 12 -8 L 18 -18 L 26 -16" fill="none" stroke="#0F172A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="20" cy="-4" r="4" fill="#FEF08A" />
    </g>`;
  }

  function megaphoneIconSVG(cx, cy, s) {
    return `<g transform="translate(${fmt(cx)},${fmt(cy)}) rotate(-12.6) scale(${fmt(s)})">
      <polygon points="-16,-6 12,-16 12,16 -16,6" fill="#064E28" stroke="#052E10" stroke-width="2" stroke-linejoin="round" />
      ${rect(-14, 5, 7, 14, 0, 'fill="#064E28" stroke="#052E10" stroke-width="2"')}
      ${rect(-20, -5, 5, 10, 0, 'fill="#FEF08A" stroke="#052E10" stroke-width="1.5"')}
      <path d="M 18 -6 L 24 -10 M 19 0 L 27 0 M 18 6 L 24 10" fill="none" stroke="#064E28" stroke-width="2.6" stroke-linecap="round" />
    </g>`;
  }

  function trophyIconSVG(cx, cy, s) {
    return `<g transform="translate(${fmt(cx)},${fmt(cy)}) scale(${fmt(s)})">
      <path d="M -22 5 A 11 11 0 0 1 -22 -17" fill="none" stroke="#78350F" stroke-width="4.5" />
      <path d="M 22 -17 A 11 11 0 0 1 22 5" fill="none" stroke="#78350F" stroke-width="4.5" />
      <path d="M -22 -24 L 22 -24 L 16 4 Q 0 18 -16 4 Z" fill="url(#wave-gold-icon)" stroke="#78350F" stroke-width="2.8" />
      ${rect(-5, 10, 10, 12, 0, 'fill="url(#wave-gold-icon)" stroke="#78350F" stroke-width="2.6"')}
      ${rect(-18, 22, 36, 10, 3, 'fill="#064E28" stroke="#78350F" stroke-width="2.6"')}
    </g>`;
  }

  function medalIconSVG(cx, cy, s) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? 9 : 4;
      pts.push(`${fmt(Math.cos(ang) * rr)},${fmt(-4 + Math.sin(ang) * rr)}`);
    }
    return `<g transform="translate(${fmt(cx)},${fmt(cy)}) scale(${fmt(s)})">
      <polygon points="-12,8 -22,36 -6,30 0,36 0,8" fill="#DC2626" stroke="#7F1D1D" stroke-width="2.4" stroke-linejoin="round" />
      <polygon points="12,8 22,36 6,30 0,36 0,8" fill="#DC2626" stroke="#7F1D1D" stroke-width="2.4" stroke-linejoin="round" />
      <circle cx="0" cy="-4" r="22" fill="url(#wave-gold-icon)" stroke="#78350F" stroke-width="2.8" />
      <circle cx="0" cy="-4" r="15" fill="none" stroke="#FEF08A" stroke-width="2" />
      <polygon points="${pts.join(' ')}" fill="#FFFFFF" />
    </g>`;
  }

  function paperPlaneIconSVG(cx, cy, s) {
    return `<g transform="translate(${fmt(cx)},${fmt(cy)}) rotate(-10) scale(${fmt(s)})">
      <polygon points="-26,0 28,-18 6,22 -4,6" fill="#FEF08A" stroke="#064E28" stroke-width="3" stroke-linejoin="round" />
      <polygon points="-4,6 28,-18 -10,14" fill="#EAB308" stroke="#064E28" stroke-width="2" stroke-linejoin="round" />
    </g>`;
  }

  function cameraIconSVG(cx, cy, s) {
    return `<g transform="translate(${fmt(cx)},${fmt(cy)}) rotate(7) scale(${fmt(s)})">
      ${rect(-30, -18, 60, 40, 8, 'fill="#1E293B" stroke="#0F172A" stroke-width="3"')}
      ${rect(-12, -26, 24, 10, 3, 'fill="#334155" stroke="#0F172A" stroke-width="3"')}
      <circle cx="0" cy="2" r="15" fill="#E2E8F0" />
      <circle cx="0" cy="2" r="10.5" fill="#0F172A" />
      <circle cx="-3" cy="-1" r="3.5" fill="#38BDF8" />
      <circle cx="19" cy="-9" r="3.5" fill="#FEF08A" />
    </g>`;
  }

  function contactBadgeSVG(kind, x, y, size) {
    const cx = x + size / 2, cy = y + size / 2, r = size * 0.28;
    if (kind === 'wa') {
      const a0 = 0.72 * Math.PI, a1 = 2.38 * Math.PI;
      return `${rect(x, y, size, size, r, 'fill="url(#wave-wa-grad)"')}` +
        `<path d="M ${fmt(cx + r * Math.cos(a0))} ${fmt(cy - 0.5 + r * Math.sin(a0))} A ${fmt(r)} ${fmt(r)} 0 1 1 ${fmt(cx + r * Math.cos(a1))} ${fmt(cy - 0.5 + r * Math.sin(a1))} L ${fmt(cx - size * 0.26)} ${fmt(cy + size * 0.26)} Z" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round" />` +
        `<circle cx="${fmt(cx)}" cy="${fmt(cy - 0.5)}" r="${fmt(size * 0.10)}" fill="#FFFFFF" />`;
    }
    if (kind === 'ig') {
      return `${rect(x, y, size, size, r, 'fill="url(#wave-ig-grad)"')}` +
        `${rect(cx - size * 0.27, cy - size * 0.27, size * 0.54, size * 0.54, size * 0.14, 'fill="none" stroke="#FFFFFF" stroke-width="2.2"')}` +
        `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(size * 0.13)}" fill="none" stroke="#FFFFFF" stroke-width="2.2" />` +
        `<circle cx="${fmt(cx + size * 0.15)}" cy="${fmt(cy - size * 0.15)}" r="${fmt(size * 0.04)}" fill="#FFFFFF" />`;
    }
    return `${rect(x, y, size, size, r, 'fill="#2563EB"')}` +
      `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="none" stroke="#FFFFFF" stroke-width="2.2" />` +
      `<ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(size * 0.13)}" ry="${fmt(r)}" fill="none" stroke="#FFFFFF" stroke-width="2.2" />` +
      `<line x1="${fmt(cx - size * 0.27)}" y1="${fmt(cy)}" x2="${fmt(cx + size * 0.27)}" y2="${fmt(cy)}" stroke="#FFFFFF" stroke-width="2.2" />`;
  }

  function generateBannerSVG(spec, options) {
    const opts = options || {};
    const showText = opts.showText !== false;
    const copy = opts.copy || spec.defaultCopy;
    const logoDataUri = opts.logoDataUri || null;
    const photoDataUris = opts.photoDataUris || {};
    const clipDefs = [];
    const body = [];

    if (logoDataUri) {
      clipDefs.push(`<symbol id="school-logo-sym" viewBox="0 0 100 100"><image href="${logoDataUri}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet" /></symbol>`);
    }

    // ==================== 0. DISCIPLINED 60-30-10 EMERALD-JADE WAVE BACKDROP ====================
    body.push(rect(0, 0, 5000, 1000, 0, 'fill="url(#wave-base)"'));
    body.push(`<path d="M 0 290 C 920 140, 1980 390, 3120 210 C 3880 90, 4440 240, 5000 130 L 5000 1000 L 0 1000 Z" fill="url(#wave-mid)" fill-opacity="0.68" />`);
    body.push(`<path d="M 2120 0 C 2860 260, 3480 80, 4420 0 L 5000 0 L 5000 680 C 4160 740, 3140 460, 2080 620 Z" fill="#107A46" fill-opacity="0.28" />`);
    body.push(`<path d="M 0 620 C 860 500, 1680 700, 2640 600 C 3480 515, 4240 690, 5000 580 L 5000 1000 L 0 1000 Z" fill="url(#wave-low)" fill-opacity="0.85" />`);
    body.push(rect(1840, 0, 1620, 420, 0, 'fill="url(#wave-center-bloom)"'));
    body.push(rect(3600, 0, 1400, 760, 0, 'fill="url(#wave-awards-bloom)"'));
    body.push(`<path d="M 0 290 C 920 140, 1980 390, 3120 210" fill="none" stroke="#FEF08A" stroke-opacity="0.26" stroke-width="2.5" stroke-linecap="round" />`);
    body.push(`<path d="M 3120 210 C 3880 90, 4440 240, 5000 130" fill="none" stroke="#FACC15" stroke-opacity="0.24" stroke-width="2.5" stroke-linecap="round" />`);
    body.push(`<path d="M 0 620 C 860 500, 1680 700, 2640 600" fill="none" stroke="#FACC15" stroke-opacity="0.22" stroke-width="2.2" stroke-linecap="round" />`);
    body.push(`<path d="M 2640 600 C 3480 515, 4240 690, 5000 580" fill="none" stroke="#FEF08A" stroke-opacity="0.24" stroke-width="2.2" stroke-linecap="round" />`);
    body.push(`<path d="M 1780 304 C 2660 194, 3540 364, 5000 224" fill="none" stroke="#86EFAC" stroke-opacity="0.18" stroke-width="1.3" stroke-linecap="round" />`);
    body.push(`<path d="M 1760 646 C 2680 540, 3680 708, 5000 606" fill="none" stroke="#86EFAC" stroke-opacity="0.18" stroke-width="1.3" stroke-linecap="round" />`);
    const dotGrid = (sx, sy) => {
      const ds = [];
      for (let ry = 0; ry < 3; ry++) for (let cx = 0; cx < 4; cx++) {
        ds.push(`<circle cx="${sx + cx * 18}" cy="${sy + ry * 18}" r="2.6" fill="#FEF08A" fill-opacity="0.20" />`);
      }
      return ds.join('');
    };
    body.push(dotGrid(26, 28) + dotGrid(4914, 28) + dotGrid(4914, 932));

    // ==================== 1. ZONE 1: ATMOSPHERIC HERO SPMB + FUTSAL + 2x2 REELS ====================
    clipDefs.push(`<clipPath id="w-z1"><polygon points="0,0 1110,0 1062,1000 0,1000" /></clipPath>`);
    const z1 = [];
    if (photoDataUris.p4Lapangan) {
      z1.push(`<image href="${photoDataUris.p4Lapangan}" x="0" y="0" width="1130" height="680" preserveAspectRatio="xMidYMid slice" />`);
    }
    z1.push(rect(0, 0, 1130, 1000, 0, 'fill="url(#wave-z1-mist)"'));
    z1.push(rect(0, 200, 1120, 460, 0, 'fill="url(#wave-z1-glow)"'));
    body.push(`<g clip-path="url(#w-z1)">${z1.join('')}</g>`);

    body.push(`<g transform="translate(546,52) rotate(-1.43)">` +
      shapeCardSVG(asymRectD(-280, -28, 560, 56, 28, 8, 28, 8), 'url(#wave-dark-pill)', '#FEF08A', 3.5) +
      (showText ? textEl(copy.p1Kicker || 'Telah Dibuka', 0, 13, { size: 36, weight: 900, italic: true, color: '#FFFFFF', align: 'center' }) : '') +
      `</g>`);

    if (showText) {
      body.push(`<g filter="url(#wave-soft-shadow)">${textEl(copy.p1MainTitle || 'SPMB', 546, 178, { size: 128, weight: 900, italic: true, fill: '#FFFFFF', stroke: '#065E1C', lineWidth: 20, align: 'center' })}</g>`);
      body.push(textEl(`${copy.p1MainSub1 || 'SISTEM PENERIMAAN'} ${copy.p1MainSub2 || 'MURID BARU'}`, 546, 210, { size: 23.5, weight: 900, italic: true, fill: '#FEF08A', stroke: '#04341F', lineWidth: 5, align: 'center' }));
    }

    body.push(shapeCardSVG(waveRibbonD(96, 218, 898, 38, 6), '#064E28', '#FACC15', 2.6));
    if (showText) body.push(textEl(copy.p1SchoolTag || 'SMK MUTHIA HARAPAN CICALENGKA', 546, 245, { size: 21, weight: 900, italic: true, color: '#FEF08A', align: 'center' }));

    const leafPolSVG = (cx, cy, ang, href, cap, pid) => {
      if (!href) return '';
      return `<g transform="translate(${fmt(cx)},${fmt(cy)}) rotate(${fmt(ang)})">` +
        shapeCardSVG(asymRectD(-86, -104, 172, 208, 28, 6, 28, 6), '#FFFFFF', '#FACC15', 3.2) +
        coverInPathSVG(href, asymRectD(-78, -96, 156, 160, 22, 4, 16, 4), -78, -96, 156, 160, clipDefs, pid) +
        (showText && cap ? textEl(cap, 0, 87, { size: 11.4, weight: 900, color: '#064E28', align: 'center' }) : '') +
        `</g>`;
    };
    body.push(leafPolSVG(118, 428, -5, photoDataUris.p1StudentLeft, 'UJIKOM RPL & TBSM', 'w2-pol-l'));
    body.push(leafPolSVG(968, 428, 5, photoDataUris.p1StudentRight, 'LULUS PTN • UIN SGD', 'w2-pol-r'));

    if (photoDataUris.p1Team) {
      body.push(`<g filter="url(#wave-team-glow)"><image href="${photoDataUris.p1Team}" x="204" y="264" width="678" height="336" preserveAspectRatio="xMidYMid meet" /></g>`);
    }

    body.push(shapeCardSVG(waveRibbonD(112, 588, 862, 46, 7), 'url(#wave-champ-grad)', '#04341F', 3.5));
    if (showText) body.push(textEl(copy.p1ChampionsLabel || 'CAMPUS OF CHAMPIONS', 543, 621, { size: 30, weight: 900, italic: true, fill: '#FFFFFF', stroke: '#064E28', lineWidth: 9, align: 'center' }));

    for (let i = 0; i < 4; i++) {
      const col = i % 2, row = Math.floor(i / 2);
      const rx = 32 + col * 510, ry = 652 + row * 162, rw = 492, rh = 148;
      const oD = (i === 0 || i === 3) ? asymRectD(rx, ry, rw, rh, 28, 8, 28, 8) : chamferRectD(rx, ry, rw, rh, 0, 22, 0, 22, 10);
      const iD = (i === 0 || i === 3) ? asymRectD(rx + 5, ry + 5, rw - 10, rh - 10, 24, 5, 24, 5) : chamferRectD(rx + 5, ry + 5, rw - 10, rh - 10, 0, 18, 0, 18, 8);
      body.push(shapeCardSVG(oD, '#FFFFFF', i % 2 === 0 ? '#065E1C' : '#FACC15', 3.5));
      const rUri = photoDataUris['p1Reel' + (i + 1)];
      if (rUri) {
        const rid = `w2-reel-${i}`;
        clipDefs.push(`<clipPath id="${rid}"><path d="${iD}" /></clipPath>`);
        body.push(`<g clip-path="url(#${rid})">` +
          rect(rx + 5, ry + 5, rw - 10, rh - 10, 0, 'fill="url(#wave-gel1)"') +
          `<image href="${rUri}" x="${fmt(rx + 5)}" y="${fmt(ry + 5)}" width="${fmt(rw - 10)}" height="${fmt(rh - 10)}" preserveAspectRatio="xMidYMid slice" opacity="0.28" />` +
          `<image href="${rUri}" x="${fmt(rx + 8)}" y="${fmt(ry + 7)}" width="${fmt(rw - 16)}" height="${fmt(rh - 14)}" preserveAspectRatio="xMidYMid meet" />` +
          `</g>`);
      }
    }

    // ==================== 2. ZONE 2: ANGLED EMERALD-GOLD PROGRAM, SYARAT & GELOMBANG ====================
    body.push(`<g filter="url(#wave-card-shadow)"><polygon points="1108,0 1776,0 1736,1000 1068,1000" fill="url(#wave-z2-bg)" /></g>`);
    body.push(`<line x1="1108" y1="0" x2="1068" y2="1000" stroke="url(#wave-card-border-v)" stroke-width="4" />`);
    body.push(`<line x1="1776" y1="0" x2="1736" y2="1000" stroke="url(#wave-card-border-v)" stroke-width="4" />`);

    body.push(shapeCardSVG(asymRectD(1170, 26, 536, 48, 24, 6, 24, 6), 'url(#wave-c-wa)', '#052E10', 3));
    if (showText) body.push(textEl('PROGRAM KEAHLIAN', 1438, 60, { size: 28, weight: 900, italic: true, color: '#064E28', align: 'center' }));

    // RPL card (chamfered top-right)
    body.push(shapeCardSVG(chamferRectD(1138, 90, 588, 152, 0, 32, 0, 18, 14), 'url(#wave-rpl-bg)', '#86EFAC', 4));
    body.push(laptopIconSVG(1202, 166, 1.05, showText));
    if (photoDataUris.p2MajorRpl) {
      const d = chamferRectD(1526, 104, 180, 124, 0, 22, 0, 12, 10);
      body.push(coverInPathSVG(photoDataUris.p2MajorRpl, d, 1526, 104, 180, 124, clipDefs, 'w2-maj-rpl'));
      body.push(`<path d="${d}" fill="none" stroke="#065E1C" stroke-width="2.5" />`);
    }
    if (showText) {
      body.push(textEl(copy.p2RplCode || 'RPL', 1264, 142, { size: 36, weight: 900, color: '#064E28' }));
      body.push(textEl(copy.p2RplName || 'Rekayasa Perangkat Lunak', 1264, 172, { size: 17.5, weight: 800, color: '#0F5132' }));
      body.push(textEl(copy.p2RplDesc || 'Pemrograman, Web & Aplikasi', 1264, 198, { size: 13.4, weight: 600, color: '#334155' }));
    }

    // TBSM card (leaf-cut + racing stripes)
    const tbsmD = asymRectD(1128, 258, 588, 152, 34, 8, 34, 8);
    clipDefs.push(`<clipPath id="w2-tbsm-clip"><path d="${tbsmD}" /></clipPath>`);
    body.push(shapeCardSVG(tbsmD, 'url(#wave-tbsm-bg)', '#FACC15', 4));
    body.push(`<g clip-path="url(#w2-tbsm-clip)"><polygon points="1480,258 1502,258 1462,410 1440,410" fill="#EAB308" fill-opacity="0.22" /><polygon points="1510,258 1522,258 1482,410 1470,410" fill="#EAB308" fill-opacity="0.22" /></g>`);
    body.push(motoIconSVG(1192, 336, 1.06));
    if (photoDataUris.p2MajorTbsm) {
      const d = asymRectD(1516, 272, 180, 124, 24, 6, 24, 6);
      body.push(coverInPathSVG(photoDataUris.p2MajorTbsm, d, 1516, 272, 180, 124, clipDefs, 'w2-maj-tbsm'));
      body.push(`<path d="${d}" fill="none" stroke="#CA8A04" stroke-width="2.5" />`);
    }
    if (showText) {
      body.push(textEl(copy.p2TbsmCode || 'TBSM', 1254, 310, { size: 36, weight: 900, color: '#064E28' }));
      body.push(textEl(copy.p2TbsmName || 'Teknik & Bisnis Sepeda Motor', 1254, 340, { size: 16.5, weight: 800, color: '#854D0E' }));
      body.push(textEl(copy.p2TbsmDesc || 'Injeksi, Kelistrikan & Bengkel', 1254, 366, { size: 13.4, weight: 600, color: '#334155' }));
    }

    // SYARAT PENDAFTARAN (raised folder-tab card)
    const syarD = folderTabD(1118, 434, 592, 294, 360, 42, 20);
    clipDefs.push(`<clipPath id="w2-syar-clip"><path d="${syarD}" /></clipPath>`);
    body.push(shapeCardSVG(syarD, '#FFFFFF', '#FACC15', 4.5));
    body.push(`<g clip-path="url(#w2-syar-clip)">${rect(1210, 434, 408, 46, 0, 'fill="#065E1C"')}${rect(1118, 476, 592, 5, 0, 'fill="#FACC15"')}</g>`);
    if (showText) {
      body.push(textEl(copy.p2SyaratTitle || 'SYARAT PENDAFTARAN', 1414, 465, { size: 22, weight: 900, color: '#FEF08A', align: 'center' }));
      (copy.p2SyaratList || []).slice(0, 6).forEach((item, idx) => {
        const sy = 516 + idx * 35;
        body.push(checkSVG(1152, sy - 6, 10, '#FACC15', '#064E28'));
        body.push(textEl(item, 1172, sy, { size: 19, weight: 800, color: '#063B14' }));
      });
    }

    // GELOMBANG 1 & 2 (concave ticket-notched stubs)
    const ticketSVG = (tx, ty, tw, th, bg, stroke, dashCol, lbl, date, lblCol, dateCol) => {
      return shapeCardSVG(ticketD(tx, ty, tw, th, 16), bg, stroke, 3.5) +
        `<path d="${ticketD(tx + 10, ty + 10, tw - 20, th - 20, 10)}" fill="none" stroke="${dashCol}" stroke-width="2" stroke-dasharray="7 5" />` +
        (showText ? textEl(lbl, tx + tw / 2, ty + 35, { size: 18, weight: 900, color: lblCol, align: 'center' }) +
          textEl(date, tx + tw / 2, ty + 68, { size: 24, weight: 900, color: dateCol, align: 'center' }) : '');
    };
    body.push(ticketSVG(1110, 748, 594, 96, 'url(#wave-gel1)', '#FEF08A', 'rgba(254,240,138,0.65)', copy.p2Gelombang1Label || 'GELOMBANG 1', copy.p2Gelombang1Date || '12 Januari – 8 Mei 2027', '#FEF08A', '#FFFFFF'));
    body.push(ticketSVG(1106, 862, 594, 96, 'url(#wave-gel2)', '#065E1C', 'rgba(6,94,28,0.45)', copy.p2Gelombang2Label || 'GELOMBANG 2', copy.p2Gelombang2Date || '11 Mei – 9 Juli 2027', '#065E1C', '#052E10'));

    // ==================== 3. ZONE 3: GRAND HEADER, 3 VARIED CARDS, FOOTER ====================
    body.push(shapeCardSVG(scallopedSealD(1900, 114, 88, 76, 20), 'url(#wave-gold-icon)', '#78350F', 1.8));
    body.push(`<circle cx="1900" cy="114" r="71" fill="#FFFFFF" />`);
    if (logoDataUri) {
      clipDefs.push(`<clipPath id="w2-logo-clip"><circle cx="1900" cy="114" r="67" /></clipPath>`);
      body.push(`<g clip-path="url(#w2-logo-clip)"><use href="#school-logo-sym" x="1842" y="56" width="116" height="116" /></g>`);
    }

    if (showText) {
      body.push(`<g filter="url(#wave-soft-shadow)">` +
        textEl('SMK MUTHIA HARAPAN', 2650, 84, { size: 74, weight: 900, fill: '#FFFFFF', stroke: '#054415', lineWidth: 12, align: 'center' }) +
        textEl('CICALENGKA', 2650, 132, { size: 44, weight: 900, fill: '#FFFFFF', stroke: '#054415', lineWidth: 10, align: 'center' }) +
        textEl(copy.p3SchoolSub || 'MENERIMA PENDAFTARAN MURID BARU', 2650, 174, { size: 30, weight: 900, italic: true, fill: '#FFF028', stroke: '#054415', lineWidth: 8, align: 'center' }) +
        `</g>`);
    }
    body.push(shapeCardSVG(rectD(2320, 186, 660, 36, 18), '#054E1A', '#FEF08A', 2.4));
    if (showText) body.push(textEl(`—  ${copy.p3AcademicYear || 'TAHUN AJARAN 2027 / 2028'}  —`, 2650, 211, { size: 20, weight: 900, italic: true, color: '#FFFFFF', align: 'center' }));

    // Scalloped gold rosette medal TERAKREDITASI A w/ ribbons
    body.push(`<polygon points="3370,146 3354,224 3384,206 3404,224 3404,146" fill="#DC2626" stroke="#7F1D1D" stroke-width="2.5" stroke-linejoin="round" />`);
    body.push(`<polygon points="3438,146 3454,224 3424,206 3404,224 3404,146" fill="#DC2626" stroke="#7F1D1D" stroke-width="2.5" stroke-linejoin="round" />`);
    body.push(shapeCardSVG(scallopedSealD(3404, 108, 86, 74, 24), 'url(#wave-gold-icon)', '#78350F', 3));
    body.push(`<circle cx="3404" cy="108" r="63" fill="#FFFDF3" stroke="#065E1C" stroke-width="3.5" />`);
    if (showText) {
      body.push(textEl(copy.p3AccLabel || 'TERAKREDITASI', 3404, 80, { size: 11.2, weight: 900, color: '#064E28', align: 'center' }));
      body.push(textEl(copy.p3AccGrade || 'A', 3404, 150, { size: 78, weight: 900, fill: '#065E1C', stroke: '#FACC15', lineWidth: 4, align: 'center' }));
    }

    // Action Banner Row
    body.push(gradCapScrollSVG(1824, 274, 1.24));
    body.push(shapeCardSVG(waveRibbonD(1874, 240, 962, 70, 7), 'url(#wave-bisa-grad)', '#04341F', 4));
    if (showText) body.push(textEl('SMK Bisa !', 2355, 294, { size: 52, weight: 900, italic: true, fill: '#065E1C', stroke: '#FFFFFF', lineWidth: 9, align: 'center' }));
    body.push(openBookSVG(2894, 274, 1.22));

    // Prominent CTA pill
    {
      const cx0 = 2952, cy0 = 246, cw = 564, ch = 56, cr = 28;
      clipDefs.push(`<clipPath id="w2-cta-clip">${rect(cx0, cy0, cw, ch, cr, '')}</clipPath>`);
      body.push(shapeCardSVG(rectD(cx0, cy0, cw, ch, cr), 'url(#wave-acc-bg)', '#FACC15', 3.2));
      body.push(`<g clip-path="url(#w2-cta-clip)">` +
        `<polygon points="${cx0},${cy0} ${cx0 + 298},${cy0} ${cx0 + 280},${cy0 + ch} ${cx0},${cy0 + ch}" fill="url(#wave-cta-left)" />` +
        `<polygon points="${cx0 + 296},${cy0} ${cx0 + 302},${cy0} ${cx0 + 284},${cy0 + ch} ${cx0 + 278},${cy0 + ch}" fill="#FACC15" />` +
        `</g>`);
      body.push(`<circle cx="${cx0 + 30}" cy="${cy0 + 28}" r="13.5" fill="#FACC15" />`);
      body.push(`<path d="M ${cx0 + 27.5} ${cy0 + 22} L ${cx0 + 34} ${cy0 + 28} L ${cx0 + 27.5} ${cy0 + 34}" fill="none" stroke="#06281D" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />`);
      body.push(`<circle cx="${cx0 + 314}" cy="${cy0 + 28}" r="8.5" fill="#DC2626" fill-opacity="0.22" /><circle cx="${cx0 + 314}" cy="${cy0 + 28}" r="4.8" fill="#DC2626" />`);
      if (showText) {
        body.push(textEl(copy.p3CtaLeft || 'DAFTAR SEKARANG', cx0 + 162, cy0 + 35, { size: 17.5, weight: 900, color: '#FFFFFF', align: 'center' }));
        body.push(textEl(copy.p3CtaRight || 'KUOTA TERBATAS!', cx0 + 436, cy0 + 35, { size: 16.5, weight: 900, color: '#B91C1C', align: 'center' }));
      }
    }

    // ---- 3 DISTINCT ARCHITECTURAL INFO CARDS ----
    // 1. BEASISWA (chamfered shield)
    const beaD = chamferRectD(1784, 326, 518, 322, 0, 38, 0, 26, 16);
    clipDefs.push(`<clipPath id="w2-bea-clip"><path d="${beaD}" /></clipPath>`);
    body.push(shapeCardSVG(beaD, '#FFFFFF', 'url(#wave-card-border)', 3.5));
    body.push(`<g clip-path="url(#w2-bea-clip)">${rect(1784, 326, 518, 56, 0, 'fill="url(#wave-gel1)"')}${rect(1784, 382, 518, 6, 0, 'fill="#FACC15"')}</g>`);
    if (showText) {
      body.push(textEl(copy.p3BeasiswaTitle || 'BEASISWA', 2043, 364, { size: 26, weight: 900, color: '#FEF08A', align: 'center' }));
      (copy.p3BeasiswaList || []).slice(0, 3).forEach((item, idx) => {
        const ly = 415 + idx * 27;
        body.push(checkSVG(1824, ly - 6, 9.5, '#FACC15', '#064E28'));
        body.push(textEl(item, 1844, ly, { size: 19, weight: 800, color: '#063B14' }));
      });
    }
    body.push(shapeCardSVG(asymRectD(1806, 488, 474, 144, 26, 6, 26, 6), 'url(#wave-gel1)', '#FACC15', 2.5));
    body.push(`<path d="${scallopedSealD(1840, 516, 17, 13.5, 12)}" fill="#FACC15" />`);
    if (showText) {
      body.push(textEl('%', 1840, 523, { size: 20, weight: 900, color: '#052E10', align: 'center' }));
      body.push(textEl(copy.p3DiscountTitle || 'POTONGAN BIAYA', 1866, 523, { size: 19, weight: 900, color: '#FEF08A' }));
      (copy.p3DiscountList || []).slice(0, 5).forEach((item, idx) => {
        const ly = 547 + idx * 19;
        body.push(checkSVG(1826, ly - 5, 6.2, '#FEF08A', '#052E10'));
        body.push(textEl(item, 1840, ly, { size: 14, weight: 700, color: '#FFFFFF' }));
      });
    }

    // 2. FASILITAS (leaf-cut + raised dome pill)
    body.push(shapeCardSVG(asymRectD(2324, 344, 608, 304, 42, 10, 42, 10), '#FFFFFF', 'url(#wave-card-border)', 3.5));
    body.push(shapeCardSVG(rectD(2448, 322, 360, 48, 24), 'url(#wave-gel1)', '#FEF08A', 3));
    if (showText) body.push(textEl(copy.p3FasilitasTitle || 'FASILITAS', 2628, 355, { size: 25, weight: 900, color: '#FEF08A', align: 'center' }));
    for (let zi = 0; zi < 6; zi++) {
      body.push(`<path d="${asymRectD(2344, 390 + zi * 40, 568, 30, 12, 4, 12, 4)}" fill="${zi % 2 === 0 ? '#ECFDF5' : '#F8FAFC'}" />`);
    }
    body.push(rect(2628, 386, 1.5, 240, 0, 'fill="#CBD5E1"'));
    if (showText) {
      (copy.p3FasilitasCol1 || []).slice(0, 6).forEach((item, idx) => {
        const ly = 410 + idx * 40;
        body.push(checkSVG(2362, ly - 5, 7.5, '#16A34A', '#FFFFFF'));
        body.push(textEl(item, 2378, ly, { size: 14, weight: 700, color: '#063B14' }));
      });
      (copy.p3FasilitasCol2 || []).slice(0, 6).forEach((item, idx) => {
        const ly = 410 + idx * 40;
        body.push(checkSVG(2646, ly - 5, 7.5, '#16A34A', '#FFFFFF'));
        body.push(textEl(item, 2662, ly, { size: 14, weight: 700, color: '#063B14' }));
      });
    }

    // 3. KEGIATAN (raised folder-tab + chamfered ekskul tray)
    const kegD = folderTabD(2954, 326, 566, 322, 316, 44, 22);
    clipDefs.push(`<clipPath id="w2-keg-clip"><path d="${kegD}" /></clipPath>`);
    body.push(shapeCardSVG(kegD, '#FFFFFF', 'url(#wave-card-border)', 3.5));
    body.push(`<g clip-path="url(#w2-keg-clip)">${rect(3064, 326, 346, 46, 0, 'fill="#FDE047"')}${rect(2954, 370, 566, 4, 0, 'fill="#065E1C"')}</g>`);
    body.push(megaphoneIconSVG(3122, 349, 0.72));
    if (showText) {
      body.push(textEl(copy.p3KegiatanTitle || 'KEGIATAN', 3258, 357, { size: 24, weight: 900, color: '#064E28', align: 'center' }));
      (copy.p3KegiatanList || []).slice(0, 9).forEach((item, idx) => {
        const col = idx < 5 ? 0 : 1, row = idx < 5 ? idx : idx - 5;
        const kx = 2972 + col * 270, ky = 408 + row * 31;
        body.push(checkSVG(kx + 10, ky - 5, 7.2, '#066B1F', '#FEF08A'));
        body.push(textEl(item, kx + 25, ky, { size: 12.8, weight: 700, color: '#063B14' }));
      });
    }
    body.push(shapeCardSVG(chamferRectD(2974, 562, 526, 72, 16, 0, 16, 0, 8), '#064E28', '#FACC15', 2.2));
    for (let i = 0; i < 9; i++) {
      const lx = 3008 + i * 57.5, ly = 590;
      body.push(`<circle cx="${fmt(lx)}" cy="${ly}" r="19.5" fill="#FFFFFF" stroke="#FACC15" stroke-width="1.6" />`);
      body.push(circularLogoSVG(photoDataUris['p4EkskulLogo' + (i + 1)], lx, ly, 17.5, 31, clipDefs, `w2-ek-${i}`));
    }
    if (showText) {
      body.push(textEl(`${copy.p4EkskulSummaryLine1 || ''}  •  ${copy.p4EkskulSummaryLine2 || ''}`, 3237, 625, { size: 10, weight: 700, color: '#FEF08A', align: 'center' }));
    }

    // ---- LOWER ZONE 3 ----
    if (showText) body.push(textEl(copy.p4FacilitiesTitle || 'FASILITAS UNGGULAN', 1790, 686, { size: 25, weight: 900, italic: true, fill: '#FFFFFF', stroke: '#064E28', lineWidth: 7 }));
    const fuItems = [
      { uri: photoDataUris.p4Lapangan, cap: copy.p4LapanganCaption || 'LAPANGAN OLAHRAGA INDOOR' },
      { uri: photoDataUris.p4LabRpl, cap: copy.p4LabRplCaption || 'LAB PRAKTIK RPL' },
      { uri: photoDataUris.p4LabTbsm, cap: copy.p4LabTbsmCaption || 'LAB PRAKTIK TBSM' },
      { uri: photoDataUris.p4Ekskul1, cap: 'GALERI EKSTRAKURIKULER' },
    ];
    for (let i = 0; i < 4; i++) {
      const col = i % 2, row = Math.floor(i / 2);
      const fx = 1784 + col * 378, fy = 698 + row * 108, fw = 364, fh = 96;
      const oD = i % 2 === 0 ? asymRectD(fx, fy, fw, fh, 22, 6, 22, 6) : chamferRectD(fx, fy, fw, fh, 0, 18, 0, 18, 8);
      const iD = i % 2 === 0 ? asymRectD(fx + 4, fy + 4, fw - 8, fh - 8, 18, 4, 18, 4) : chamferRectD(fx + 4, fy + 4, fw - 8, fh - 8, 0, 15, 0, 15, 6);
      body.push(shapeCardSVG(oD, '#FFFFFF', '#065E1C', 2.8));
      body.push(coverInPathSVG(fuItems[i].uri, iD, fx + 4, fy + 4, fw - 8, fh - 8, clipDefs, `w2-fu-${i}`));
      body.push(`<path d="${asymRectD(fx + 10, fy + fh - 26, Math.min(242, fw - 20), 20, 10, 2, 10, 2)}" fill="#FACC15" fill-opacity="0.94" />`);
      if (showText) body.push(textEl(fuItems[i].cap, fx + 20, fy + fh - 12, { size: 10.6, weight: 900, color: '#052E10' }));
    }

    if (showText) body.push(textEl('KONTAK PERSON', 2554, 686, { size: 25, weight: 900, italic: true, fill: '#FEF08A', stroke: '#064E28', lineWidth: 7 }));
    const contacts = (copy.p3Contacts || []).slice(0, 6);
    for (let i = 0; i < contacts.length; i++) {
      const col = i % 2, row = Math.floor(i / 2);
      const bx = 2552 + col * 318, by = 698 + row * 71, bw = 306, bh = 58;
      const isIg = contacts[i].kind === 'ig';
      body.push(shapeCardSVG(asymRectD(bx, by, bw, bh, 22, 6, 22, 6), `url(#${isIg ? 'wave-c-ig' : 'wave-c-wa'})`, isIg ? '#D62976' : '#065E1C', 2.6));
      body.push(contactBadgeSVG(contacts[i].kind, bx + 10, by + 10, 38));
      if (showText) {
        body.push(textEl(contacts[i].name, bx + 56, by + 24, { size: 12.2, weight: 800, color: '#064E28' }));
        body.push(textEl(contacts[i].value, bx + 56, by + 45, { size: isIg ? 12.6 : 16.5, weight: 900, color: '#052E10' }));
      }
    }

    // QR + SMK Bisa-Hebat + wide chamfered VISI strip
    const qrD = chamferRectD(3194, 666, 154, 166, 0, 18, 0, 14, 10);
    clipDefs.push(`<clipPath id="w2-qr-clip"><path d="${qrD}" /></clipPath>`);
    body.push(shapeCardSVG(qrD, '#FFFFFF', '#FACC15', 3));
    body.push(`<g clip-path="url(#w2-qr-clip)">${rect(3194, 666, 154, 30, 0, 'fill="#065E1C"')}</g>`);
    if (showText) body.push(textEl(copy.p3ScanLabel || 'SCAN ME', 3271, 687, { size: 14, weight: 900, color: '#FEF08A', align: 'center' }));
    if (photoDataUris.p3Qr) {
      body.push(`<image href="${photoDataUris.p3Qr}" x="3210" y="702" width="122" height="122" preserveAspectRatio="xMidYMid meet" image-rendering="pixelated" />`);
    }

    body.push(shapeCardSVG(asymRectD(3358, 666, 162, 166, 22, 6, 22, 6), '#FFFFFF', '#FACC15', 3));
    if (photoDataUris.p3SmkBisa) body.push(`<image href="${photoDataUris.p3SmkBisa}" x="3368" y="684" width="142" height="100" preserveAspectRatio="xMidYMid meet" />`);
    body.push(shapeCardSVG(rectD(3376, 796, 126, 22, 11), '#065E1C', '#FACC15', 1.5));
    if (showText) body.push(textEl('RESMI • HD', 3439, 811, { size: 10.5, weight: 900, color: '#FEF08A', align: 'center' }));

    body.push(shapeCardSVG(chamferRectD(3194, 840, 326, 68, 12, 0, 12, 0, 8), '#064E28', '#FEF08A', 2.4));
    if (showText) {
      body.push(textEl(copy.p2VisiLabel || 'VISI SEKOLAH', 3210, 859, { size: 11.2, weight: 900, color: '#FEF08A' }));
      wrapLines((copy.p2VisiLines || []).join(' '), 54).slice(0, 3).forEach((ln, idx) => {
        body.push(textEl(ln, 3210, 875 + idx * 13.5, { size: 9.8, weight: 700, color: '#FFFFFF' }));
      });
    }

    // Floating social pill
    {
      const sx = 1806, sy = 920, sw = 1696, sh = 54, sr = 27;
      body.push(shapeCardSVG(rectD(sx, sy, sw, sh, sr), '#FFFFFF', '#FACC15', 3));
      body.push(`<path d="M ${sx + 50} ${sy + 40} L ${sx + 37} ${sy + 26} A 7.5 7.5 0 1 1 ${sx + 50} ${sy + 20} A 7.5 7.5 0 1 1 ${sx + 63} ${sy + 26} Z" fill="#EF4444" />`);
      body.push(`<circle cx="${sx + 94}" cy="${sy + 27}" r="11" fill="none" stroke="#334155" stroke-width="2.6" />`);
      body.push(`<polygon points="${sx + 126},${sy + 18} ${sx + 150},${sy + 27} ${sx + 126},${sy + 36} ${sx + 131},${sy + 27}" fill="none" stroke="#334155" stroke-width="2.6" stroke-linejoin="round" />`);
      body.push(contactBadgeSVG('ig', sx + 228, sy + 11, 32));
      if (showText) body.push(textEl(copy.p3Handle || '@smkmhc_clk', sx + 270, sy + 34, { size: 22, weight: 800, color: '#063B14' }));
      body.push(contactBadgeSVG('web', sx + 740, sy + 11, 32));
      if (showText) body.push(textEl('smkmuthiaharapan.sch.id', sx + 782, sy + 34, { size: 22, weight: 800, color: '#063B14' }));
      for (let i = 0; i < 4; i++) {
        body.push(`<circle cx="${sx + 1468 + i * 24}" cy="${sy + 27}" r="${i === 0 ? 7 : 5.5}" fill="${i === 0 ? '#FACC15' : '#CBD5E1'}" />`);
      }
      body.push(`<polygon points="${sx + 1620},${sy + 14} ${sx + 1646},${sy + 14} ${sx + 1646},${sy + 40} ${sx + 1633},${sy + 31} ${sx + 1620},${sy + 40}" fill="none" stroke="#334155" stroke-width="2.8" stroke-linejoin="round" />`);
    }

    // ==================== 4. ZONE 4: PARTNERS ARC, PRESTASI, TICKET ALUMNI & SCRAPBOOK ====================
    if (showText) body.push(textEl('Our Partners', 4265, 56, { size: 44, weight: 900, italic: true, fill: '#FFFFFF', stroke: '#04341F', lineWidth: 7, align: 'center' }));
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const px = 3690 + i * 230, py = 136 - Math.sin(t * Math.PI) * 14, pr = 59;
      if (i % 2 === 0) {
        body.push(shapeCardSVG(scallopedSealD(px, py, pr + 6, pr - 2, 16), '#066B1F', '#FEF08A', 2.4));
        body.push(`<circle cx="${fmt(px)}" cy="${fmt(py)}" r="${pr - 8}" fill="#FFFFFF" />`);
        body.push(circularLogoSVG(photoDataUris['p5Partner' + (i + 1)], px, py, pr - 10, (pr - 8) * 1.9, clipDefs, `w2-prt-${i}`));
      } else {
        body.push(shapeCardSVG(asymRectD(px - pr, py - pr * 0.88, pr * 2, pr * 1.76, 30, 8, 30, 8), '#FFFFFF', '#066B1F', 4.5));
        if (photoDataUris['p5Partner' + (i + 1)]) {
          body.push(`<image href="${photoDataUris['p5Partner' + (i + 1)]}" x="${fmt(px - pr + 10)}" y="${fmt(py - pr * 0.72)}" width="${fmt(pr * 2 - 20)}" height="${fmt(pr * 1.44)}" preserveAspectRatio="xMidYMid meet" />`);
        }
      }
    }

    body.push(shapeCardSVG(waveRibbonD(3926, 206, 678, 54, 6), 'url(#wave-pill-green)', '#FEF08A', 3.5));
    if (showText) body.push(textEl(copy.p5AwardsTitle || 'PRESTASI 2026', 4265, 243, { size: 31, weight: 900, italic: true, color: '#FFFFFF', align: 'center' }));
    body.push(trophyIconSVG(3838, 234, 1.05));
    body.push(medalIconSVG(4692, 234, 1.02));

    const awards = (copy.p5Awards || []).slice(0, 3);
    for (let i = 0; i < 3; i++) {
      const isCenter = i === 1;
      const ax = 3566 + i * 476, ay = isCenter ? 270 : 282, aw = 446, ah = isCenter ? 278 : 266;
      const cD = i === 0 ? chamferRectD(ax, ay, aw, ah, 30, 0, 14, 0, 14) : i === 1 ? asymRectD(ax, ay, aw, ah, 42, 42, 16, 16) : chamferRectD(ax, ay, aw, ah, 0, 30, 0, 14, 14);
      const pD = i === 0 ? chamferRectD(ax + 10, ay + 10, aw - 20, ah - 92, 22, 0, 8, 0, 10) : i === 1 ? asymRectD(ax + 10, ay + 10, aw - 20, ah - 92, 34, 34, 10, 10) : chamferRectD(ax + 10, ay + 10, aw - 20, ah - 92, 0, 22, 0, 8, 10);
      body.push(shapeCardSVG(cD, isCenter ? '#044E19' : '#064E28', isCenter ? '#FACC15' : '#FEF08A', isCenter ? 5 : 3.8));
      const aUri = photoDataUris['p5Award' + (i + 1)];
      if (aUri) {
        const cid = `w2-awd-${i}`;
        clipDefs.push(`<clipPath id="${cid}"><path d="${pD}" /></clipPath>`);
        body.push(`<g clip-path="url(#${cid})">` +
          rect(ax + 10, ay + 10, aw - 20, ah - 92, 0, 'fill="url(#wave-gel1)"') +
          `<image href="${aUri}" x="${fmt(ax + 10)}" y="${fmt(ay + 10)}" width="${fmt(aw - 20)}" height="${fmt(ah - 92)}" preserveAspectRatio="xMidYMid slice" opacity="0.28" />` +
          `<image href="${aUri}" x="${fmt(ax + 14)}" y="${fmt(ay + 12)}" width="${fmt(aw - 28)}" height="${fmt(ah - 96)}" preserveAspectRatio="xMidYMid meet" />` +
          `</g>`);
      }
      body.push(rect(ax + 10, ay + ah - 80, aw - 20, 68, 12, 'fill="#FFFFFF"'));
      if (showText && awards[i]) {
        body.push(rect(ax + aw / 2 - 84, ay + ah - 92, 168, 24, 12, `fill="${isCenter ? '#FACC15' : '#065E1C'}" stroke="${isCenter ? '#064E28' : '#FACC15'}" stroke-width="1.8"`));
        body.push(textEl(awards[i].rank, ax + aw / 2, ay + ah - 75, { size: 13.5, weight: 900, color: isCenter ? '#052E10' : '#FEF08A', align: 'center' }));
        body.push(textEl(awards[i].title, ax + aw / 2, ay + ah - 46, { size: 17.5, weight: 900, color: '#063B14', align: 'center' }));
        body.push(textEl(awards[i].level, ax + aw / 2, ay + ah - 23, { size: 14, weight: 700, color: '#475569', align: 'center' }));
      }
    }

    // Ticket-notched Alumni plaque w/ 4 frosted mini-plaques
    body.push(shapeCardSVG(ticketD(3566, 558, 1398, 102, 15), 'url(#wave-dark-pill)', '#FACC15', 3));
    if (showText) {
      body.push(textEl(copy.p5AlumniTitle || 'ALUMNI & ATLET BERPRESTASI', 3594, 579, { size: 13.8, weight: 900, color: '#FEF08A' }));
      body.push(textEl(copy.p5AlumniTag || 'PRO FUTSAL & LIGA INDONESIA', 4936, 579, { size: 12.6, weight: 800, color: '#BEF264', align: 'right' }));
    }
    (copy.p5AlumniList || []).slice(0, 4).forEach((al, idx) => {
      const col = idx % 2, row = Math.floor(idx / 2);
      const ax = 3590 + col * 684, ay = 586 + row * 34;
      body.push(`<path d="${asymRectD(ax, ay, 664, 30, 12, 4, 12, 4)}" fill="#FFFFFF" fill-opacity="0.14" stroke="#FEF08A" stroke-opacity="0.45" stroke-width="1.2" />`);
      body.push(`<circle cx="${ax + 14}" cy="${ay + 15}" r="4" fill="#FACC15" />`);
      if (showText) {
        body.push(textEl(al.name, ax + 26, ay + 13, { size: 11.4, weight: 900, color: '#FFFFFF' }));
        body.push(textEl(al.desc, ax + 26, ay + 25.5, { size: 10.4, weight: 600, color: '#DCFCE7' }));
      }
    });

    // Galeri Kegiatan curved pill + mixed scrapbook collage
    body.push(shapeCardSVG(waveRibbonD(3926, 670, 678, 50, 6), 'url(#wave-pill-green)', '#FEF08A', 3.5));
    if (showText) body.push(textEl(copy.p5KegiatanTitle || 'GALERI KEGIATAN', 4265, 705, { size: 29, weight: 900, italic: true, color: '#FFFFFF', align: 'center' }));
    body.push(paperPlaneIconSVG(3838, 695, 0.96));
    body.push(cameraIconSVG(4692, 695, 0.92));

    const tilts = [-2.4, 1.8, -1.6, 2.3, 1.7, -2.1, 2.1, -1.6];
    for (let i = 0; i < 8; i++) {
      const col = i % 4, row = Math.floor(i / 4);
      const gx = 3566 + col * 354, gy = 732 + row * 124, gw = 330, gh = 112;
      const oD = i % 2 === 0 ? asymRectD(-gw / 2, -gh / 2, gw, gh, 22, 6, 22, 6) : chamferRectD(-gw / 2, -gh / 2, gw, gh, 0, 18, 0, 18, 6);
      const iD = i % 2 === 0 ? asymRectD(-gw / 2 + 5, -gh / 2 + 5, gw - 10, gh - 10, 18, 4, 18, 4) : chamferRectD(-gw / 2 + 5, -gh / 2 + 5, gw - 10, gh - 10, 0, 14, 0, 14, 4);
      body.push(`<g transform="translate(${fmt(gx + gw / 2)},${fmt(gy + gh / 2)}) rotate(${fmt(tilts[i])})">` +
        shapeCardSVG(oD, '#FFFFFF', i % 3 === 0 ? '#FEF08A' : '#FFFFFF', 3) +
        coverInPathSVG(photoDataUris['p5Kegiatan' + (i + 1)], iD, -gw / 2 + 5, -gh / 2 + 5, gw - 10, gh - 10, clipDefs, `w2-keg-${i}`) +
        `</g>`);
    }

    body.push(rect(0, 0, 5000, 6, 0, 'fill="url(#wave-gold-rail)"'));
    body.push(rect(0, 994, 5000, 6, 0, 'fill="url(#wave-gold-rail)"'));

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${spec.printCm.width}cm" height="${spec.printCm.height}cm" viewBox="0 0 ${spec.width} ${spec.height}">
  <defs>
    <filter id="wave-card-shadow" x="-8%" y="-8%" width="116%" height="122%">
      <feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#032E0E" flood-opacity="0.28" />
    </filter>
    <filter id="wave-soft-shadow" x="-10%" y="-12%" width="120%" height="128%">
      <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#03260C" flood-opacity="0.28" />
    </filter>
    <filter id="wave-team-glow" x="-16%" y="-18%" width="132%" height="136%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="13" result="blurWide" />
      <feFlood flood-color="#FACC15" flood-opacity="0.85" result="colorWide" />
      <feComposite in="colorWide" in2="blurWide" operator="in" result="glowWide" />
      <feGaussianBlur in="SourceAlpha" stdDeviation="5.5" result="blurTight" />
      <feFlood flood-color="#FFFFFF" flood-opacity="0.96" result="colorTight" />
      <feComposite in="colorTight" in2="blurTight" operator="in" result="glowTight" />
      <feMerge><feMergeNode in="glowWide" /><feMergeNode in="glowTight" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <linearGradient id="wave-base" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#04341F" /><stop offset="35%" stop-color="#0A5A35" /><stop offset="68%" stop-color="#07492B" /><stop offset="100%" stop-color="#032B19" /></linearGradient>
    <linearGradient id="wave-mid" x1="0%" y1="0%" x2="100%" y2="50%"><stop offset="0%" stop-color="#0E6D3E" /><stop offset="48%" stop-color="#14844C" /><stop offset="100%" stop-color="#0C6639" /></linearGradient>
    <linearGradient id="wave-low" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#064427" /><stop offset="52%" stop-color="#0B5C35" /><stop offset="100%" stop-color="#04321D" /></linearGradient>
    <radialGradient id="wave-center-bloom" cx="2650" cy="130" r="760" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FEF08A" stop-opacity="0.14" /><stop offset="55%" stop-color="#86EFAC" stop-opacity="0.06" /><stop offset="100%" stop-color="#04341F" stop-opacity="0" /></radialGradient>
    <radialGradient id="wave-awards-bloom" cx="4265" cy="360" r="620" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#A7F3D0" stop-opacity="0.11" /><stop offset="60%" stop-color="#FEF08A" stop-opacity="0.05" /><stop offset="100%" stop-color="#04341F" stop-opacity="0" /></radialGradient>
    <linearGradient id="wave-z1-mist" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#04341F" stop-opacity="0.72" /><stop offset="24%" stop-color="#F7FDF9" stop-opacity="0.56" /><stop offset="44%" stop-color="#F7FDF9" stop-opacity="0.86" /><stop offset="60%" stop-color="#0A5A35" stop-opacity="0.82" /><stop offset="72%" stop-color="#064427" /><stop offset="100%" stop-color="#04321D" /></linearGradient>
    <radialGradient id="wave-z1-glow" cx="545" cy="425" r="470" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.88" /><stop offset="55%" stop-color="#FEF08A" stop-opacity="0.28" /><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" /></radialGradient>
    <linearGradient id="wave-z2-bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#032D1B" /><stop offset="50%" stop-color="#06492B" /><stop offset="100%" stop-color="#032617" /></linearGradient>
    <linearGradient id="wave-gold-rail" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#FACC15" /><stop offset="50%" stop-color="#FEF08A" /><stop offset="100%" stop-color="#FACC15" /></linearGradient>
    <linearGradient id="wave-card-border" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#EAB308" /><stop offset="50%" stop-color="#FEF08A" /><stop offset="100%" stop-color="#CA8A04" /></linearGradient>
    <linearGradient id="wave-card-border-v" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#FDE047" /><stop offset="50%" stop-color="#D99B06" /><stop offset="100%" stop-color="#FEF08A" /></linearGradient>
    <linearGradient id="wave-rpl-bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FFFFFF" /><stop offset="100%" stop-color="#ECFDF5" /></linearGradient>
    <linearGradient id="wave-tbsm-bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FFFDF2" /><stop offset="100%" stop-color="#FEF3C7" /></linearGradient>
    <linearGradient id="wave-dark-pill" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#044E19" /><stop offset="50%" stop-color="#0F8E23" /><stop offset="100%" stop-color="#044E19" /></linearGradient>
    <linearGradient id="wave-pill-green" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#066B1F" /><stop offset="50%" stop-color="#16A34A" /><stop offset="100%" stop-color="#066B1F" /></linearGradient>
    <linearGradient id="wave-champ-grad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#EAB308" /><stop offset="50%" stop-color="#FEF08A" /><stop offset="100%" stop-color="#EAB308" /></linearGradient>
    <linearGradient id="wave-gel1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#044E19" /><stop offset="100%" stop-color="#129426" /></linearGradient>
    <linearGradient id="wave-gel2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FEF08A" /><stop offset="100%" stop-color="#FACC15" /></linearGradient>
    <linearGradient id="wave-acc-bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#FFFDF2" /><stop offset="100%" stop-color="#FEF0C7" /></linearGradient>
    <linearGradient id="wave-bisa-grad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#FACC15" /><stop offset="50%" stop-color="#FEF08A" /><stop offset="100%" stop-color="#EAB308" /></linearGradient>
    <linearGradient id="wave-cta-left" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#16A34A" /><stop offset="100%" stop-color="#064E28" /></linearGradient>
    <linearGradient id="wave-c-wa" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#FEF08A" /><stop offset="100%" stop-color="#FACC15" /></linearGradient>
    <linearGradient id="wave-c-ig" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#FFF5F8" /><stop offset="100%" stop-color="#FFFFFF" /></linearGradient>
    <linearGradient id="wave-wa-grad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#22C55E" /><stop offset="100%" stop-color="#15803D" /></linearGradient>
    <linearGradient id="wave-ig-grad" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#FEDA75" /><stop offset="28%" stop-color="#FA7E1E" /><stop offset="55%" stop-color="#D62976" /><stop offset="80%" stop-color="#962FBF" /><stop offset="100%" stop-color="#4F5BD5" /></linearGradient>
    <linearGradient id="wave-gold-icon" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FEF08A" /><stop offset="50%" stop-color="#FACC15" /><stop offset="100%" stop-color="#CA8A04" /></linearGradient>
    ${clipDefs.join('\n    ')}
  </defs>
  ${body.join('\n  ')}
</svg>
`;
  }

  return { generateBannerSVG };
});
