(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BannerClassicSVGRenderer = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const FONT_FAMILY = '"Segoe UI", "Liberation Sans", "DejaVu Sans", Arial, sans-serif';

  function fmt(n) {
    return Number(n.toFixed(2));
  }

  function escXml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function rect(x, y, w, h, r, attrs) {
    const rad = r ? ` rx="${fmt(r)}" ry="${fmt(r)}"` : '';
    return `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}"${rad}${attrs ? ' ' + attrs : ''} />`;
  }

  function asymRectD(x, y, w, h, rTL, rTR, rBR, rBL) {
    return [
      `M ${fmt(x + rTL)} ${fmt(y)}`,
      `L ${fmt(x + w - rTR)} ${fmt(y)}`,
      `Q ${fmt(x + w)} ${fmt(y)} ${fmt(x + w)} ${fmt(y + rTR)}`,
      `L ${fmt(x + w)} ${fmt(y + h - rBR)}`,
      `Q ${fmt(x + w)} ${fmt(y + h)} ${fmt(x + w - rBR)} ${fmt(y + h)}`,
      `L ${fmt(x + rBL)} ${fmt(y + h)}`,
      `Q ${fmt(x)} ${fmt(y + h)} ${fmt(x)} ${fmt(y + h - rBL)}`,
      `L ${fmt(x)} ${fmt(y + rTL)}`,
      `Q ${fmt(x)} ${fmt(y)} ${fmt(x + rTL)} ${fmt(y)} Z`,
    ].join(' ');
  }

  function scallopedSVG(cx, cy, outerR, innerR, lobes, attrs) {
    const pts = [];
    for (let i = 0; i < lobes * 2; i++) {
      const rr = i % 2 === 0 ? outerR : innerR;
      const a = (Math.PI / lobes) * i - Math.PI / 2;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return poly(pts, attrs);
  }

  function gradCapEmblemSVG(cx, cy, scaleFactor) {
    return [
      `<g transform="translate(${fmt(cx)},${fmt(cy)}) scale(${fmt(scaleFactor)})">`,
      `<polygon points="0,-34 54,-10 0,14 -54,-10" fill="#FFFFFF" fill-opacity="0.14" />`,
      `<path d="M -30 8 L 0 22 L 30 8 L 30 28 Q 0 44 -30 28 Z" fill="#FFFFFF" fill-opacity="0.14" />`,
      `<line x1="50" y1="-8" x2="50" y2="26" stroke="#FEF08A" stroke-opacity="0.22" stroke-width="4" stroke-linecap="round" />`,
      `<circle cx="50" cy="28" r="5" fill="#FEF08A" fill-opacity="0.22" />`,
      `</g>`,
    ].join('');
  }

  function poly(pts, attrs) {
    const s = pts.map(([px, py]) => `${fmt(px)},${fmt(py)}`).join(' ');
    return `<polygon points="${s}" ${attrs} />`;
  }

  function textEl(text, x, y, opts) {
    if (!text) return '';
    const o = opts || {};
    const anchor = o.align === 'center' ? 'middle' : o.align === 'right' ? 'end' : 'start';
    const fontStyle = o.italic ? ' font-style="italic"' : '';
    const strokeAttrs = o.stroke
      ? ` stroke="${o.stroke}" stroke-width="${fmt(o.lineWidth || 8)}" stroke-linejoin="round" paint-order="stroke fill"`
      : '';
    return `<text x="${fmt(x)}" y="${fmt(y)}" font-family='${FONT_FAMILY}' font-size="${fmt(o.size || 20)}" font-weight="${o.weight || 700}"${fontStyle} fill="${o.fill || o.color || '#10241D'}" text-anchor="${anchor}"${strokeAttrs}>${escXml(text)}</text>`;
  }

  function coverPhotoSVG(x, y, w, h, r, uri, clipDefs, cid, yAlign) {
    if (!uri) {
      return rect(x, y, w, h, r, 'fill="#DCEAE3"');
    }
    const par = yAlign === 0 ? 'xMidYMin slice' : 'xMidYMid slice';
    clipDefs.push(`<clipPath id="${cid}">${rect(x, y, w, h, r, '')}</clipPath>`);
    return `<g clip-path="url(#${cid})"><image href="${uri}" x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" preserveAspectRatio="${par}" /></g>`;
  }

  function slantedPhotoSVG(pts, uri, clipDefs, cid, yAlign, strokeColor, strokeWidth, strokeOpacity) {
    const par = yAlign === 0 ? 'xMidYMin slice' : 'xMidYMid slice';
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    pts.forEach(([px, py]) => {
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
    });
    clipDefs.push(`<clipPath id="${cid}">${poly(pts, '')}</clipPath>`);
    const img = uri
      ? `<image href="${uri}" x="${fmt(minX)}" y="${fmt(minY)}" width="${fmt(maxX - minX)}" height="${fmt(maxY - minY)}" preserveAspectRatio="${par}" />`
      : rect(minX, minY, maxX - minX, maxY - minY, 0, 'fill="#DCEAE3"');
    const sc = strokeColor || '#FFFFFF';
    const sw = typeof strokeWidth === 'number' ? strokeWidth : 3.5;
    const opAttr = typeof strokeOpacity === 'number' ? ` stroke-opacity="${fmt(strokeOpacity)}"` : '';
    return `<g clip-path="url(#${cid})">${img}</g>${poly(pts, `fill="none" stroke="${sc}"${opAttr} stroke-width="${fmt(sw)}"`)}`;
  }

  function leafAccentSVG(cx, cy, scaleFactor, rotDeg, opacity) {
    return `<g transform="translate(${fmt(cx)},${fmt(cy)}) rotate(${fmt(rotDeg)}) scale(${fmt(scaleFactor)})"><path d="M 0 -48 Q 36 -12 0 48 Q -36 -12 0 -48 Z" fill="#16A34A" fill-opacity="${fmt(opacity)}" /><line x1="0" y1="-34" x2="0" y2="42" stroke="#064E28" stroke-opacity="${fmt(opacity * 0.7)}" stroke-width="2.4" stroke-linecap="round" /></g>`;
  }

  function dotClusterSVG(startX, startY, cols, rows, spacing, r, color, opacity) {
    const parts = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        parts.push(`<circle cx="${fmt(startX + col * spacing)}" cy="${fmt(startY + row * spacing)}" r="${fmt(r)}" />`);
      }
    }
    return `<g fill="${color}" fill-opacity="${fmt(opacity)}">${parts.join('')}</g>`;
  }

  function circularLogoSVG(cx, cy, clipR, imgSize, clipDefs, cid, href) {
    clipDefs.push(`<clipPath id="${cid}"><circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(clipR)}" /></clipPath>`);
    return `<g clip-path="url(#${cid})"><image href="${href}" x="${fmt(cx - imgSize / 2)}" y="${fmt(cy - imgSize / 2)}" width="${fmt(imgSize)}" height="${fmt(imgSize)}" preserveAspectRatio="xMidYMid meet" /></g>`;
  }

  function gearIconSVG(cx, cy, r) {
    const teeth = 8;
    const ro = r * 0.66;
    const ri = r * 0.44;
    const pts = [];
    for (let i = 0; i < teeth * 2; i++) {
      const a = (Math.PI / teeth) * i;
      const rr = i % 2 === 0 ? ro : ri;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return `<g><circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="#064E28" />${poly(pts, 'fill="#FEF08A"')}<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r * 0.24)}" fill="#064E28" /></g>`;
  }

  function codeMonitorIconSVG(cx, cy, r) {
    const s = r / 20;
    return [
      `<g>`,
      `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="#064E28" />`,
      `<g transform="translate(${fmt(cx)},${fmt(cy)}) scale(${fmt(s)})">`,
      rect(-11, -8, 22, 14, 2.5, 'fill="none" stroke="#FEF08A" stroke-width="2.6"'),
      `<path d="M -5 9 L 5 9 M 0 6 L 0 9" fill="none" stroke="#FEF08A" stroke-width="2.6" />`,
      `<path d="M -3.8 -3.8 L -6.8 -1 L -3.8 1.8 M 3.8 -3.8 L 6.8 -1 L 3.8 1.8" fill="none" stroke="#FEF08A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />`,
      `</g>`,
      `</g>`,
    ].join('');
  }

  function waBadgeSVG(x, y, size) {
    const cx = x + size / 2;
    const cy = y + size / 2;
    const r = size / 2;
    const s = size / 60;
    return [
      `<g>`,
      `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="#FFFFFF" />`,
      `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r * 0.86)}" fill="#16A34A" />`,
      `<g transform="translate(${fmt(cx)},${fmt(cy)}) scale(${fmt(s)})">`,
      `<path d="M -11.2 8.2 A 14.5 14.5 0 1 1 -2.7 13.2 L -14.5 14.5 Z" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />`,
      `<path d="M -6.2 -7.8 Q -4.8 -8.5 -3.5 -7.2 L -1.8 -4.4 Q -1.4 -3.4 -2.2 -2.4 L -3.4 -1.2 Q -1.8 2.2 1.5 3.8 L 2.7 2.6 Q 3.7 1.8 4.7 2.2 L 7.4 3.9 Q 8.7 5.2 8.0 6.6 Q 6.6 9.2 3.2 8.8 Q -2.2 8.0 -5.8 4.4 Q -9.4 0.8 -9.8 -4.4 Q -9.8 -7.2 -6.2 -7.8 Z" fill="#FFFFFF" />`,
      `</g>`,
      `</g>`,
    ].join('');
  }

  function starburstSVG(cx, cy, outerR, innerR, color) {
    const spikes = 10;
    const pts = [];
    for (let i = 0; i < spikes * 2; i++) {
      const rr = i % 2 === 0 ? outerR : innerR;
      const a = (Math.PI / spikes) * i - Math.PI / 2;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return poly(pts, `fill="${color}"`);
  }

  function checkCircleSVG(cx, cy, r, bgColor, checkColor) {
    const sw = Math.max(1.5, r * 0.28);
    return `<g><circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="${bgColor}" /><path d="M ${fmt(cx - r * 0.42)} ${fmt(cy + r * 0.04)} L ${fmt(cx - r * 0.10)} ${fmt(cy + r * 0.36)} L ${fmt(cx + r * 0.46)} ${fmt(cy - r * 0.30)}" fill="none" stroke="${checkColor || '#FFFFFF'}" stroke-width="${fmt(sw)}" stroke-linecap="round" stroke-linejoin="round" /></g>`;
  }

  function buildingIconSVG(cx, cy, r) {
    return [
      `<g>`,
      `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="#FACC15" />`,
      rect(cx - 6.5, cy - 6.5, 13, 13, 0, 'fill="#064E28"'),
      rect(cx - 4.5, cy - 4.5, 3.2, 2.6, 0, 'fill="#FEF08A"'),
      rect(cx + 0.7, cy - 4.5, 3.2, 2.6, 0, 'fill="#FEF08A"'),
      rect(cx - 4.5, cy - 0.3, 3.2, 2.6, 0, 'fill="#FEF08A"'),
      rect(cx + 0.7, cy - 0.3, 3.2, 2.6, 0, 'fill="#FEF08A"'),
      rect(cx - 1.8, cy + 3.2, 3.6, 3.3, 0, 'fill="#FEF08A"'),
      `</g>`,
    ].join('');
  }

  function starCircleIconSVG(cx, cy, r, bg, starColor) {
    return `<g><circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="${bg || '#FACC15'}" />${starburstSVG(cx, cy, r * 0.62, r * 0.28, starColor || '#064E28')}</g>`;
  }

  function trophyCircleIconSVG(cx, cy, r) {
    return [
      `<g>`,
      `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="#FACC15" />`,
      `<path d="M ${fmt(cx - 5.5)} ${fmt(cy - 6.5)} L ${fmt(cx + 5.5)} ${fmt(cy - 6.5)} L ${fmt(cx + 4.2)} ${fmt(cy + 0.5)} Q ${fmt(cx)} ${fmt(cy + 4.5)} ${fmt(cx - 4.2)} ${fmt(cy + 0.5)} Z" fill="#064E28" />`,
      rect(cx - 1.4, cy + 2.5, 2.8, 3.2, 0, 'fill="#064E28"'),
      rect(cx - 4.5, cy + 5.2, 9, 2.2, 0, 'fill="#064E28"'),
      `</g>`,
    ].join('');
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
      clipDefs.push(
        `<symbol id="school-logo-sym" viewBox="0 0 100 100"><image x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet" href="${logoDataUri}" /></symbol>`
      );
    }

    // ==================== 1. RICH LAYERED ATMOSPHERIC BACKGROUND ====================
    body.push(rect(0, 0, 5000, 1000, 0, 'fill="#FFFFFF"'));
    body.push(rect(1700, 0, 3300, 1000, 0, 'fill="url(#base-bg)"'));

    // 4 Parallel diagonal architectural light ribbons (slope +0.155)
    body.push(poly([[1920, 0], [2140, 0], [2295, 1000], [2075, 1000]], 'fill="#16A34A" fill-opacity="0.045"'));
    body.push(poly([[2680, 0], [2960, 0], [3115, 1000], [2835, 1000]], 'fill="#FACC15" fill-opacity="0.075"'));
    body.push(poly([[3480, 0], [3720, 0], [3875, 1000], [3635, 1000]], 'fill="#16A34A" fill-opacity="0.05"'));
    body.push(poly([[4260, 0], [4620, 0], [4775, 1000], [4415, 1000]], 'fill="#FACC15" fill-opacity="0.085"'));

    // Sweeping upper emerald-gold ribbon wave + luminous twin curve accents
    body.push(`<path d="M 1700 0 L 5000 0 L 5000 330 C 4350 215, 3450 385, 2550 280 C 2150 235, 1900 280, 1700 250 Z" fill="url(#wave-top)" />`);
    body.push(`<path d="M 1700 250 C 1900 280, 2150 235, 2550 280 C 3450 385, 4350 215, 5000 330" fill="none" stroke="#16A34A" stroke-opacity="0.20" stroke-width="2.5" />`);
    body.push(`<path d="M 1700 260 C 1900 290, 2150 245, 2550 290 C 3450 395, 4350 225, 5000 340" fill="none" stroke="#FACC15" stroke-opacity="0.50" stroke-width="3" />`);

    // Sweeping lower silk wave connecting Zona 3 & Zona 4 seamlessly
    body.push(`<path d="M 1700 660 C 2450 560, 3250 745, 4120 620 C 4520 565, 4780 615, 5000 570 L 5000 905 L 1700 905 Z" fill="url(#wave-bot)" />`);
    body.push(`<path d="M 1700 660 C 2450 560, 3250 745, 4120 620 C 4520 565, 4780 615, 5000 570" fill="none" stroke="#16A34A" stroke-opacity="0.16" stroke-width="2" />`);

    // Warm radial halos behind Akreditasi A medallion & Prestasi 2026 showcase
    body.push(`<circle cx="4800" cy="146" r="270" fill="url(#halo-med)" />`);
    body.push(`<circle cx="4600" cy="525" r="390" fill="url(#halo-pr)" />`);

    // Decorative halftone dot clusters
    body.push(dotClusterSVG(3445, 162, 6, 3, 18, 3.2, '#16A34A', 0.18));
    body.push(dotClusterSVG(4164, 304, 4, 6, 18, 3.2, '#16A34A', 0.16));
    body.push(dotClusterSVG(4628, 30, 4, 4, 18, 3.2, '#D97706', 0.22));

    // Subtle translucent emerald leaf accents
    body.push(leafAccentSVG(1790, 240, 0.85, -28, 0.16));
    body.push(leafAccentSVG(2474, 282, 0.65, 22, 0.15));
    body.push(leafAccentSVG(4955, 275, 0.95, 34, 0.18));
    body.push(leafAccentSVG(4962, 748, 0.80, -32, 0.16));

    // ==================== 2. ZONA 1: SEAMLESS HERO KIRI ====================
    clipDefs.push(`<clipPath id="clip-z1">${poly([[0, 0], [990, 0], [1145, 1000], [0, 1000]], '')}</clipPath>`);
    const z1 = [];
    z1.push(rect(0, 0, 1180, 1000, 0, 'fill="#0B6B35"'));
    if (photoDataUris.p4Lapangan) {
      z1.push(`<image href="${photoDataUris.p4Lapangan}" x="0" y="0" width="1145" height="760" preserveAspectRatio="xMidYMid slice" opacity="0.94" />`);
    }
    z1.push(rect(0, 0, 1180, 210, 0, 'fill="url(#top-tint)"'));
    if (photoDataUris.p1Team) {
      z1.push(`<g filter="url(#team-outer-glow)"><image href="${photoDataUris.p1Team}" x="22" y="148" width="976" height="516" preserveAspectRatio="xMidYMid meet" /></g>`);
    }
    z1.push(rect(0, 440, 1180, 560, 0, 'fill="url(#white-mist)"'));
    body.push(`<g clip-path="url(#clip-z1)">${z1.join('')}</g>`);

    // Frosted white capsule holding School Logo + SMK Bisa-Hebat
    body.push(`<g filter="url(#soft-shadow)">${rect(20, 18, 304, 104, 52, 'fill="#FFFFFF" fill-opacity="0.92" stroke="#FACC15" stroke-opacity="0.85" stroke-width="3"')}</g>`);
    body.push(`<circle cx="74" cy="70" r="44" fill="#FFFFFF" stroke="#FACC15" stroke-width="3.2" />`);
    if (logoDataUri) {
      clipDefs.push(`<clipPath id="clip-school-logo"><circle cx="74" cy="70" r="41" /></clipPath>`);
      body.push(`<g clip-path="url(#clip-school-logo)"><use href="#school-logo-sym" x="35" y="31" width="78" height="78" /></g>`);
    }
    if (photoDataUris.p3SmkBisa) {
      body.push(`<image href="${photoDataUris.p3SmkBisa}" x="130" y="40" width="176" height="60" preserveAspectRatio="xMidYMid meet" />`);
    }

    // Slanted emerald ribbons
    body.push(`<g filter="url(#soft-shadow)">${poly([[32, 832], [985, 832], [972, 886], [19, 886]], 'fill="#065F2E"')}</g>`);
    body.push(poly([[190, 900], [835, 900], [824, 946], [179, 946]], 'fill="#064E28" stroke="#FACC15" stroke-width="3"'));

    if (showText) {
      body.push(`<g filter="url(#soft-shadow)">${textEl('Telah Dibuka', 495, 604, { size: 42, weight: 900, italic: true, fill: '#FFFFFF', stroke: '#065F2E', lineWidth: 10, align: 'center' })}</g>`);
      body.push(`<g filter="url(#spmb-shadow)">${textEl(copy.p1MainTitle || 'SPMB', 495, 760, { size: 194, weight: 900, fill: '#FFFFFF', stroke: '#065F2E', lineWidth: 28, align: 'center' })}</g>`);
      body.push(textEl(`${copy.p1MainSub1 || 'SISTEM PENERIMAAN'} ${copy.p1MainSub2 || 'MURID BARU'}`, 495, 814, { size: 32, weight: 900, color: '#065F2E', align: 'center' }));
      body.push(textEl(copy.p1SchoolTag || copy.p3SchoolName, 502, 870, { size: 32, weight: 900, color: '#FFFFFF', align: 'center' }));
      body.push(textEl(copy.p3AcademicYear || 'TAHUN AJARAN 2027 / 2028', 507, 932, { size: 26, weight: 900, color: '#FEF08A', align: 'center' }));
    }

    // ==================== 3. ZONA 2: TIGHT COMPACT DIAGONAL GREEN PANEL ====================
    body.push(poly([[1035, 0], [1745, 0], [1900, 1000], [1190, 1000]], 'fill="url(#z2-green)"'));
    body.push(poly([[990, 0], [1035, 0], [1190, 1000], [1145, 1000]], 'fill="url(#sunny-gold)"'));
    body.push(`<line x1="990" y1="0" x2="1145" y2="1000" stroke="#FFFFFF" stroke-width="4" />`);

    // Compact single-line Program Keahlian header bar (y: 44..94)
    body.push(rect(1076, 87, 230, 3.5, 1.75, 'fill="#FACC15"'));
    body.push(rect(1554, 48, 156, 30, 15, 'fill="#064E28" stroke="#FACC15" stroke-width="1.6"'));
    if (showText) {
      body.push(textEl('PROGRAM', 1074, 76, { size: 38, weight: 900, italic: true, color: '#FFFFFF' }));
      body.push(textEl('KEAHLIAN', 1292, 76, { size: 38, weight: 900, italic: true, color: '#FEF08A' }));
      body.push(textEl('2 KOMPETENSI', 1632, 68, { size: 13, weight: 900, color: '#FEF08A', align: 'center' }));
    }

    // Unified slanted Jurusan showcase cards (slope +0.155)
    [
      {
        cid: 'z2-tbsm',
        pts: [[1078, 106], [1732, 106], [1752, 234], [1098, 234]],
        accentPts: [[1078, 106], [1084, 106], [1104, 234], [1098, 234]],
        sheenPts: [[1360, 106], [1460, 106], [1480, 234], [1380, 234]],
        pillX: 1108, pillY: 118,
        iconType: 'gear', iconCx: 1131, iconCy: 138,
        code: copy.p2TbsmCode || 'TBSM', codeX: 1206, codeY: 148,
        textX: 1112, line1: 'TEKNIK & BISNIS', line1Y: 184,
        line2: 'SEPEDA MOTOR', line2Y: 205,
        feat: 'Bengkel 2 Lantai • Praktik Industri', featY: 224,
        photoPts: [[1488, 114], [1716, 114], [1733.4, 226], [1505.4, 226]],
        uri: photoDataUris.p2MajorTbsm,
      },
      {
        cid: 'z2-rpl',
        pts: [[1100, 248], [1754, 248], [1774, 376], [1120, 376]],
        accentPts: [[1100, 248], [1106, 248], [1126, 376], [1120, 376]],
        sheenPts: [[1382, 248], [1482, 248], [1502, 376], [1402, 376]],
        pillX: 1130, pillY: 260,
        iconType: 'code', iconCx: 1153, iconCy: 280,
        code: copy.p2RplCode || 'RPL', codeX: 1228, codeY: 290,
        textX: 1134, line1: 'REKAYASA', line1Y: 326,
        line2: 'PERANGKAT LUNAK', line2Y: 347,
        feat: '3 Lab Komputer • Pemrograman & Aplikasi', featY: 366,
        photoPts: [[1510, 256], [1738, 256], [1755.4, 368], [1527.4, 368]],
        uri: photoDataUris.p2MajorRpl,
      },
    ].forEach((mj) => {
      clipDefs.push(`<clipPath id="clip-card-${mj.cid}">${poly(mj.pts, '')}</clipPath>`);
      body.push(`<g filter="url(#major-shadow)">${poly(mj.pts, 'fill="url(#major-glass)"')}</g>`);
      body.push(`<g clip-path="url(#clip-card-${mj.cid})">${poly(mj.sheenPts, 'fill="#FFFFFF" fill-opacity="0.055"')}${poly(mj.accentPts, 'fill="#FACC15"')}</g>`);
      body.push(poly(mj.pts, 'fill="none" stroke="#FACC15" stroke-opacity="0.60" stroke-width="1.8"'));
      body.push(rect(mj.pillX, mj.pillY, 168, 40, 20, 'fill="#FACC15" stroke="#FFFFFF" stroke-width="1.6"'));
      body.push(mj.iconType === 'gear' ? gearIconSVG(mj.iconCx, mj.iconCy, 14.5) : codeMonitorIconSVG(mj.iconCx, mj.iconCy, 14.5));
      body.push(slantedPhotoSVG(mj.photoPts, mj.uri, clipDefs, `clip-${mj.cid}`, 0.5, '#FEF08A', 2.4, 0.88));
      if (showText) {
        body.push(textEl(mj.code, mj.codeX, mj.codeY, { size: 27, weight: 900, color: '#064E28', align: 'center' }));
        body.push(textEl(mj.line1, mj.textX, mj.line1Y, { size: 18.5, weight: 800, color: '#FFFFFF' }));
        body.push(textEl(mj.line2, mj.textX, mj.line2Y, { size: 18.5, weight: 800, color: '#FEF08A' }));
        body.push(`<text x="${fmt(mj.textX)}" y="${fmt(mj.featY)}" font-family='${FONT_FAMILY}' font-size="11.8" font-weight="700" fill="#FFFFFF" fill-opacity="0.86">${escXml(mj.feat)}</text>`);
      }
    });

    // Gelombang 1 & 2 mathematically centered inside Zona 2 (equal 55px L/R margin)
    [
      { x: 1201, y: 678, pillX: 1321, label: copy.p2Gelombang1Label || 'GELOMBANG 1', date: copy.p2Gelombang1Date || '' },
      { x: 1217, y: 780, pillX: 1337, label: copy.p2Gelombang2Label || 'GELOMBANG 2', date: copy.p2Gelombang2Date || '' },
    ].forEach((gel) => {
      body.push(rect(gel.x, gel.y, 600, 76, 16, 'fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-dasharray="14 8"'));
      body.push(`<g filter="url(#soft-shadow)">${rect(gel.pillX, gel.y - 18, 360, 36, 18, 'fill="#FFFFFF"')}</g>`);
      if (showText) {
        body.push(textEl(gel.label, gel.pillX + 180, gel.y + 8, { size: 21, weight: 900, color: '#064E28', align: 'center' }));
        body.push(textEl(gel.date, gel.x + 300, gel.y + 55, { size: 26, weight: 800, color: '#FFFFFF', align: 'center' }));
      }
    });

    if (showText) {
      body.push(textEl('SYARAT PENDAFTARAN', 1146, 424, { size: 36, weight: 900, italic: true, color: '#FEF08A' }));
      (copy.p2SyaratList || []).slice(0, 6).forEach((item, idx) => {
        const ly = 463 + idx * 31;
        body.push(`<circle cx="1172" cy="${fmt(ly - 7)}" r="5" fill="#FEF08A" />`);
        body.push(textEl(item, 1188, ly, { size: 22.5, weight: 700, color: '#FFFFFF' }));
      });
    }

    // ==================== 4. ZONA 3 TOP: ZERO-DEAD-SPACE FULL HEADER ====================
    if (showText) {
      body.push(`<g filter="url(#header-shadow)">${textEl(copy.p3SchoolName || 'SMK MUTHIA HARAPAN CICALENGKA', 1792, 124, { size: 108, weight: 900, fill: '#FFFFFF', stroke: '#06281D', lineWidth: 16 })}</g>`);
      body.push(textEl(copy.p3SchoolSub || 'MENERIMA PENDAFTARAN MURID BARU', 1804, 202, { size: 64, weight: 900, color: '#06281D' }));
      body.push(textEl(copy.p3AcademicYear || 'TAHUN AJARAN 2027 / 2028', 1814, 264, { size: 46, weight: 900, color: '#0B6B35' }));
    }

    body.push(rect(2530, 224, 990, 46, 23, 'fill="#ECFDF5" stroke="#16A34A" stroke-width="2"'));
    if (showText) {
      body.push(textEl('SIAP KERJA  •  SIAP KULIAH  •  UJIKOM INDUSTRI  •  BERKARAKTER', 3025, 255, { size: 21, weight: 900, color: '#064E28', align: 'center' }));
    }

    // CTA Pill
    body.push(`<g filter="url(#soft-shadow)">${rect(3585, 152, 745, 114, 57, 'fill="#FFFFFF" stroke="#0B6B35" stroke-width="5.5"')}</g>`);
    body.push(rect(3594, 161, 368, 96, 48, 'fill="#0B6B35"'));
    if (showText) {
      body.push(textEl('DAFTAR', 3778, 204, { size: 30, weight: 900, color: '#FFFFFF', align: 'center' }));
      body.push(textEl('SEKARANG', 3778, 239, { size: 30, weight: 900, color: '#FFFFFF', align: 'center' }));
      body.push(textEl('KUOTA', 4145, 204, { size: 33, weight: 900, color: '#DC2626', align: 'center' }));
      body.push(textEl('Terbatas!', 4145, 239, { size: 31, weight: 800, italic: true, color: '#DC2626', align: 'center' }));
    }

    // Sleek horizontal QR pill
    body.push(`<g filter="url(#soft-shadow)">${rect(4356, 146, 286, 126, 18, 'fill="#FFFFFF" stroke="#0B6B35" stroke-width="3.5"')}</g>`);
    if (photoDataUris.p3Qr) {
      body.push(`<image href="${photoDataUris.p3Qr}" x="4370" y="158" width="102" height="102" preserveAspectRatio="xMidYMid meet" image-rendering="pixelated" />`);
    }
    body.push(rect(4484, 162, 140, 34, 17, 'fill="#0B6B35"'));
    if (showText) {
      body.push(textEl(copy.p3ScanLabel || 'SCAN ME', 4554, 185, { size: 15.5, weight: 900, color: '#FFFFFF', align: 'center' }));
      body.push(textEl('Info & Daftar', 4554, 222, { size: 16, weight: 800, color: '#06281D', align: 'center' }));
      body.push(textEl(copy.p3Handle || '@smkmhc_clk', 4554, 246, { size: 15, weight: 800, color: '#0B6B35', align: 'center' }));
    }

    // Gold Medallion Akreditasi A
    body.push(poly([[4735, 215], [4783, 215], [4759, 326], [4735, 298], [4709, 318]], 'fill="#B91C1C"'));
    body.push(poly([[4817, 215], [4865, 215], [4891, 318], [4865, 298], [4841, 326]], 'fill="#991B1B"'));
    body.push(`<g filter="url(#soft-shadow)"><circle cx="4800" cy="146" r="108" fill="url(#medallion-grad)" stroke="#B45309" stroke-width="4" /></g>`);
    body.push(`<circle cx="4800" cy="146" r="93" fill="none" stroke="#78350F" stroke-width="2.2" stroke-dasharray="7 5" />`);
    if (showText) {
      body.push(textEl(copy.p3AccLabel || 'TERAKREDITASI', 4800, 112, { size: 15.5, weight: 900, color: '#06281D', align: 'center' }));
      body.push(textEl(copy.p3AccGrade || 'A', 4800, 210, { size: 108, weight: 900, color: '#06281D', align: 'center' }));
    }

    // ==================== 5. ZONA 3 LOWER: 3 VARIED INTERLOCKING CONTAINERS ====================
    // --- CONTAINER 1: BEASISWA (Chamfered 45° top-right vibrant leaf-green card) ---
    const beaPts = [[1819, 294], [2416, 294], [2458, 336], [2458, 456], [1844, 456]];
    clipDefs.push(`<clipPath id="clip-bea">${poly(beaPts, '')}</clipPath>`);
    body.push(`<g filter="url(#soft-shadow)">${poly(beaPts, 'fill="url(#bea-green)"')}</g>`);
    body.push(`<g clip-path="url(#clip-bea)">${poly([[2150, 294], [2340, 294], [2250, 456], [2060, 456]], 'fill="#FFFFFF" fill-opacity="0.08"')}${gradCapEmblemSVG(2356, 388, 1.05)}</g>`);
    body.push(`<polyline points="1821,296.5 2415,296.5 2455.5,337" fill="none" stroke="#FACC15" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />`);
    body.push(poly([[1852, 310], [2130, 310], [2120, 354], [1858, 354]], 'fill="#064E28" stroke="#FACC15" stroke-width="2"'));

    if (showText) {
      body.push(textEl(copy.p3BeasiswaTitle || 'BEASISWA', 1872, 342, { size: 30, weight: 900, italic: true, color: '#FEF08A' }));
      (copy.p3BeasiswaList || []).slice(0, 3).forEach((item, idx) => {
        const ly = 384 + idx * 28;
        body.push(`<circle cx="1874" cy="${fmt(ly - 6)}" r="4.8" fill="#FEF08A" />`);
        body.push(textEl(item, 1890, ly, { size: 21.5, weight: 800, color: '#FFFFFF' }));
      });
    }

    // --- CONTAINER 2: POTONGAN BIAYA (Deep forest-emerald gold-framed card, rounded right corners) ---
    const potD = 'M 1846 466 L 2440 466 Q 2458 466 2458 484 L 2458 650 Q 2458 668 2440 668 L 1877 668 Z';
    body.push(`<g filter="url(#soft-shadow)"><path d="${potD}" fill="url(#pot-dark)" stroke="#FACC15" stroke-width="2.5" /></g>`);
    body.push(`<g filter="url(#soft-shadow)">${scallopedSVG(2368, 568, 56, 49, 14, 'fill="url(#crest-gold)"')}</g>`);
    body.push(`<circle cx="2368" cy="568" r="42" fill="none" stroke="#064E28" stroke-width="2" stroke-dasharray="6 4" />`);

    if (showText) {
      body.push(textEl('%', 2368, 577, { size: 52, weight: 900, italic: true, color: '#064E28', align: 'center' }));
      body.push(textEl('HEMAT', 2368, 598, { size: 13, weight: 900, color: '#064E28', align: 'center' }));
      body.push(textEl(copy.p3DiscountTitle || 'POTONGAN BIAYA', 1884, 506, { size: 34, weight: 900, italic: true, color: '#FEF08A' }));
      (copy.p3DiscountList || []).slice(0, 5).forEach((item, idx) => {
        const ly = 536 + idx * 27.5;
        body.push(starburstSVG(1904, ly - 6, 8.5, 4.6, '#FEF08A'));
        body.push(textEl(item, 1922, ly, { size: 19.5, weight: 800, color: '#FFFFFF' }));
      });
    }

    // --- CONTAINER 3: OUR PARTNERS (Notched emerald tab + pearl-mint deck + leaf-cut logo cards) ---
    const deckD = 'M 1883 708 L 2442 708 Q 2458 708 2458 724 L 2458 892 L 1911 892 Z';
    body.push(`<path d="${deckD}" fill="url(#mint-deck)" />`);
    body.push(`<path d="M 1883 708 L 2442 708 Q 2458 708 2458 724 L 2458 892" fill="none" stroke="#16A34A" stroke-width="2" />`);
    body.push(poly([[1879, 678], [2188, 678], [2208, 712], [1884, 712]], 'fill="#064E28"'));
    body.push(`<line x1="1879" y1="679.5" x2="2188" y2="679.5" stroke="#FACC15" stroke-width="3" />`);
    body.push(rect(2214, 682, 240, 24, 12, 'fill="#16A34A"'));

    if (showText) {
      body.push(textEl(copy.p5PartnersTitle || 'OUR PARTNERS', 1900, 703, { size: 21.5, weight: 900, italic: true, color: '#FEF08A' }));
      body.push(textEl('MITRA INDUSTRI & KAMPUS', 2334, 698, { size: 11.2, weight: 800, color: '#FFFFFF', align: 'center' }));
    }

    // 2x3 Leaf-cut asymmetric logo cards (rTL=18, rTR=5, rBR=18, rBL=5)
    const PARTNER_SIZES = [156, 134, 84, 76, 102, 70];
    for (let i = 0; i < 6; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const tx = 1932 + col * 172;
      const ty = 724 + row * 82;
      const tw = 158;
      const th = 68;
      const cx = tx + tw / 2;
      const cy = ty + th / 2;
      const s = PARTNER_SIZES[i];
      const d = asymRectD(tx, ty, tw, th, 18, 5, 18, 5);
      const cid = `clip-partner-leaf-${i + 1}`;
      clipDefs.push(`<clipPath id="${cid}"><path d="${d}" /></clipPath>`);
      body.push(`<g filter="url(#soft-shadow)"><path d="${d}" fill="#FFFFFF" /></g>`);
      const pUri = photoDataUris['p5Partner' + (i + 1)];
      const imgSvg = pUri
        ? `<image href="${pUri}" x="${fmt(cx - s / 2)}" y="${fmt(cy - s / 2)}" width="${fmt(s)}" height="${fmt(s)}" preserveAspectRatio="xMidYMid meet" />`
        : '';
      body.push(`<g clip-path="url(#${cid})">${rect(tx, ty, 38, 4, 0, 'fill="#FACC15"')}${imgSvg}</g>`);
      body.push(`<path d="${d}" fill="none" stroke="#16A34A" stroke-width="1.6" />`);
    }

    // ==================== 5B. 3 DISTINCT ARCHITECTURAL INFO CARDS ====================
    // --- Card A: FASILITAS SEKOLAH (Chamfered top-right 22px bevel) ---
    {
      const fasPts = [[2490, 294], [3016, 294], [3038, 316], [3038, 620], [2490, 620]];
      clipDefs.push(`<clipPath id="clip-card-fas">${poly(fasPts, '')}</clipPath>`);
      body.push(`<g filter="url(#card-shadow)">${poly(fasPts, 'fill="url(#pearl-card)"')}</g>`);
      body.push(`<g clip-path="url(#clip-card-fas)">${rect(2490, 294, 548, 44, 0, 'fill="url(#hdr-fas)"')}${rect(2490, 338, 548, 3.5, 0, 'fill="#FACC15"')}</g>`);
      body.push(poly(fasPts, 'fill="none" stroke="#16A34A" stroke-opacity="0.28" stroke-width="1.6"'));
      body.push(buildingIconSVG(2518, 316, 14));
      if (showText) {
        body.push(textEl('FASILITAS SEKOLAH', 2542, 323, { size: 20, weight: 900, color: '#FFFFFF' }));
        body.push(textEl('12 ITEM', 3002, 322, { size: 12, weight: 800, color: '#FEF08A', align: 'right' }));
      }
      const allFas = (copy.p3FasilitasCol1 || []).concat(copy.p3FasilitasCol2 || []).slice(0, 12);
      allFas.forEach((item, idx) => {
        const ly = 364 + idx * 21.5;
        if (idx % 2 === 1) body.push(rect(2498, ly - 14.5, 532, 20, 0, 'fill="#16A34A" fill-opacity="0.08"'));
        body.push(checkCircleSVG(2512, ly - 5, 6, '#16A34A', '#FFFFFF'));
        if (showText) body.push(textEl(item, 2526, ly, { size: 16.2, weight: 700, color: '#06281D' }));
      });
    }

    // --- Card B: KEGIATAN SEKOLAH (Rounded-top elevated card) ---
    {
      clipDefs.push(`<clipPath id="clip-card-keg">${rect(3060, 294, 590, 326, 16, '')}</clipPath>`);
      body.push(`<g filter="url(#card-shadow)">${rect(3060, 294, 590, 326, 16, 'fill="url(#pearl-card)"')}</g>`);
      body.push(`<g clip-path="url(#clip-card-keg)">${rect(3060, 294, 590, 44, 0, 'fill="url(#hdr-keg)"')}${rect(3060, 338, 590, 3.5, 0, 'fill="#FACC15"')}</g>`);
      body.push(rect(3060, 294, 590, 326, 16, 'fill="none" stroke="#16A34A" stroke-opacity="0.28" stroke-width="1.6"'));
      body.push(starCircleIconSVG(3088, 316, 14, '#FACC15', '#064E28'));
      if (showText) {
        body.push(textEl('KEGIATAN SEKOLAH', 3112, 323, { size: 20, weight: 900, color: '#FFFFFF' }));
        body.push(textEl('9 PROGRAM', 3632, 322, { size: 12, weight: 800, color: '#FEF08A', align: 'right' }));
      }
      (copy.p3KegiatanList || []).slice(0, 9).forEach((item, idx) => {
        const ly = 370 + idx * 28.5;
        if (idx % 2 === 1) body.push(rect(3070, ly - 17, 570, 24, 6, 'fill="#16A34A" fill-opacity="0.08"'));
        body.push(checkCircleSVG(3084, ly - 5, 7, '#16A34A', '#FFFFFF'));
        if (showText) body.push(textEl(item, 3100, ly, { size: 17.6, weight: 700, color: '#06281D' }));
      });
    }

    // --- Card C: EKSTRAKURIKULER (Leaf-cut asymmetric card + 2x5 Pill-Tag Grid) ---
    {
      const eksD = asymRectD(3672, 294, 523, 326, 20, 6, 20, 6);
      clipDefs.push(`<clipPath id="clip-card-eks"><path d="${eksD}" /></clipPath>`);
      body.push(`<g filter="url(#card-shadow)"><path d="${eksD}" fill="url(#pearl-card)" /></g>`);
      body.push(`<g clip-path="url(#clip-card-eks)">${rect(3672, 294, 523, 44, 0, 'fill="#064E28"')}${rect(3672, 338, 523, 3.5, 0, 'fill="#FACC15"')}</g>`);
      body.push(`<path d="${eksD}" fill="none" stroke="#16A34A" stroke-opacity="0.28" stroke-width="1.6" />`);
      body.push(trophyCircleIconSVG(3700, 316, 14));
      if (showText) {
        body.push(textEl('EKSTRAKURIKULER', 3724, 323, { size: 20, weight: 900, color: '#FFFFFF' }));
        body.push(textEl('9 AKTIF', 4176, 322, { size: 12, weight: 800, color: '#FEF08A', align: 'right' }));
      }
      const ekskuls = [
        'FUTSAL', 'VOLLI', 'Pramuka', 'Paskibra', 'PMR',
        'Katineung (Seni)', 'VOSCH (Bengkel)', 'RPL', 'IKRIMAZ',
      ];
      ekskuls.forEach((item, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const px = 3688 + col * 252;
        const py = 354 + row * 51;
        const pid = `clip-eks-p-${idx + 1}`;
        clipDefs.push(`<clipPath id="${pid}">${rect(px, py, 240, 42, 10, '')}</clipPath>`);
        body.push(rect(px, py, 240, 42, 10, 'fill="#FFFFFF" fill-opacity="0.92"'));
        body.push(`<g clip-path="url(#${pid})">${rect(px, py, 5, 42, 0, 'fill="#16A34A"')}</g>`);
        body.push(rect(px, py, 240, 42, 10, 'fill="none" stroke="#16A34A" stroke-opacity="0.28" stroke-width="1.4"'));
        if (showText) body.push(textEl(item, px + 18, py + 27, { size: 16.5, weight: 800, color: '#06281D' }));
      });
      body.push(rect(3940, 558, 240, 42, 10, 'fill="#064E28" stroke="#FACC15" stroke-width="2"'));
      if (showText) body.push(textEl('9 EKSKUL RESMI', 4060, 584, { size: 15, weight: 900, color: '#FEF08A', align: 'center' }));
    }

    // ==================== 5C. NOTCHED 2x6 PHOTO GALLERY SHOWCASE DECK ====================
    body.push(rect(2490, 652, 1705, 228, 14, 'fill="url(#gal-tray)" stroke="#16A34A" stroke-opacity="0.30" stroke-width="1.6"'));
    body.push(poly([[2490, 632], [2885, 632], [2905, 656], [2490, 656]], 'fill="#064E28"'));
    body.push(rect(2490, 632, 395, 3, 0, 'fill="#FACC15"'));
    body.push(rect(4030, 634, 165, 20, 10, 'fill="#16A34A"'));
    if (showText) {
      body.push(textEl('GALERI FASILITAS & KEGIATAN', 2508, 649, { size: 14.5, weight: 900, italic: true, color: '#FEF08A' }));
      body.push(textEl('12 DOKUMENTASI', 4112.5, 648, { size: 10.5, weight: 800, color: '#FFFFFF', align: 'center' }));
    }

    const galleryKeys = [
      'p4Lapangan', 'p4LabRpl', 'p4LabTbsm', 'p4Ekskul1', 'p4Ekskul2', 'p4Ekskul3',
      'p4Ekskul4', 'p4Ekskul5', 'p5Kegiatan1', 'p5Kegiatan2', 'p5Kegiatan5', 'p5Kegiatan6',
    ];
    const TOP_ALIGN_GALLERY = new Set(['p4Ekskul2', 'p4Ekskul5', 'p5Kegiatan5']);
    galleryKeys.forEach((key, idx) => {
      const col = idx % 6;
      const row = Math.floor(idx / 6);
      const gx = 2504 + col * 281;
      const gy = 666 + row * 108;
      const gw = 270, gh = 100;
      const par = TOP_ALIGN_GALLERY.has(key) ? 'xMidYMin slice' : 'xMidYMid slice';
      const frameD = asymRectD(gx, gy, gw, gh, 14, 4, 14, 4);
      const innerD = asymRectD(gx + 3, gy + 3, gw - 6, gh - 6, 11, 2, 11, 2);
      const cid = `clip-gal-leaf-${idx + 1}`;
      clipDefs.push(`<clipPath id="${cid}"><path d="${innerD}" /></clipPath>`);
      body.push(`<g filter="url(#gal-shadow)"><path d="${frameD}" fill="#FFFFFF" /></g>`);
      const uri = photoDataUris[key];
      const imgTag = uri
        ? `<image href="${uri}" x="${fmt(gx + 3)}" y="${fmt(gy + 3)}" width="${fmt(gw - 6)}" height="${fmt(gh - 6)}" preserveAspectRatio="${par}" />`
        : rect(gx + 3, gy + 3, gw - 6, gh - 6, 0, 'fill="#DCEAE3"');
      body.push(`<g clip-path="url(#${cid})">${imgTag}${rect(gx + 3, gy + 3, 22, 3, 0, 'fill="#FACC15"')}</g>`);
      body.push(`<path d="${frameD}" fill="none" stroke="#16A34A" stroke-opacity="0.28" stroke-width="1.5" />`);
    });

    // ==================== 6. ZONA 4: BLENDED PRESTASI 2026 & SPLIT STUDENT SPOTLIGHTS ====================
    // Softly blended frosted-glass outer showcase frame (NO harsh vertical wall at x=4225!)
    body.push(rect(4228, 294, 758, 486, 18, 'fill="url(#z4-glass)" stroke="#16A34A" stroke-opacity="0.22" stroke-width="1.4"'));

    const prPts = [[4242, 304], [4952, 304], [4974, 326], [4974, 346], [4242, 346]];
    body.push(poly(prPts, 'fill="url(#hdr-fas)"'));
    body.push(`<polyline points="4242,305.75 4951.5,305.75 4972.5,326.75" fill="none" stroke="#FACC15" stroke-width="3.5" />`);
    body.push(trophyCircleIconSVG(4268, 325, 14));
    if (showText) {
      body.push(textEl('PRESTASI 2026 & SISWA BERPRESTASI', 4292, 332, { size: 19, weight: 900, color: '#FEF08A' }));
      body.push(textEl('HALL OF FAME', 4944, 331, { size: 12, weight: 800, color: '#FFFFFF', align: 'right' }));
    }

    // 3 Blended Framed Award Cards (contain inside soft-mint mat = ZERO poster clipping/distortion!)
    for (let i = 0; i < 3; i++) {
      const ax = 4242 + i * 248;
      const ay = 356, aw = 236, ah = 242;
      const cidCard = `clip-awd-card-${i + 1}`;
      const cidMat = `clip-awd-mat-${i + 1}`;
      clipDefs.push(`<clipPath id="${cidCard}">${rect(ax, ay, aw, ah, 14, '')}</clipPath>`);
      clipDefs.push(`<clipPath id="${cidMat}">${rect(ax + 8, 366, 220, 170, 9, '')}</clipPath>`);
      body.push(`<g filter="url(#card-shadow)">${rect(ax, ay, aw, ah, 14, 'fill="url(#award-card)"')}</g>`);
      body.push(`<g clip-path="url(#${cidCard})">${rect(ax, ay, aw, 3, 0, 'fill="#FACC15"')}</g>`);
      body.push(rect(ax + 8, 366, 220, 170, 9, 'fill="#EBF5EF"'));
      const awUri = photoDataUris['p5Award' + (i + 1)];
      if (awUri) {
        body.push(`<g clip-path="url(#${cidMat})"><image href="${awUri}" x="${fmt(ax + 8)}" y="366" width="220" height="170" preserveAspectRatio="xMidYMid meet" /></g>`);
      }
      body.push(rect(ax + 8, 366, 220, 170, 9, 'fill="none" stroke="#064E28" stroke-opacity="0.12" stroke-width="1"'));
      body.push(rect(ax, ay, aw, ah, 14, 'fill="none" stroke="#16A34A" stroke-opacity="0.26" stroke-width="1.5"'));
      body.push(rect(ax + 44, 540, 148, 20, 10, 'fill="#064E28" stroke="#FACC15" stroke-width="1.4"'));
      const item = (copy.p5Awards || [])[i];
      if (showText && item) {
        body.push(textEl(item.rank, ax + 118, 554.5, { size: 11.5, weight: 900, color: '#FEF08A', align: 'center' }));
        body.push(textEl(item.title, ax + 118, 576, { size: 12.2, weight: 800, color: '#06281D', align: 'center' }));
        body.push(textEl(item.level, ax + 118, 591, { size: 10.2, weight: 600, color: '#4B6158', align: 'center' }));
      }
    }

    // 2 Horizontal Split Editorial Student Spotlight Cards (1:1 square photo on left = ZERO squish/face cut!)
    [
      {
        x: 4242, key: 'p1StudentLeft', badge: 'UJIKOM 2026',
        title1: 'UJIKOM RPL & TBSM', title2: 'Kompeten & Siap Kerja',
        sub1: 'Sertifikasi Uji Kompetensi', sub2: 'Standar Dunia Industri', cid: 'st-l',
      },
      {
        x: 4614, key: 'p1StudentRight', badge: 'LULUS PTN',
        title1: 'LULUS PTN 2026', title2: 'UIN Sunan Gunung Djati',
        sub1: 'Siswa Berprestasi MHC', sub2: 'Lolos Seleksi PTN Negeri', cid: 'st-r',
      },
    ].forEach((st) => {
      const sy = 608, sw = 360, sh = 162;
      const frameD = asymRectD(st.x, sy, sw, sh, 18, 6, 18, 6);
      const px = st.x + 7, py = sy + 7, ps = 148;
      const photoD = asymRectD(px, py, ps, ps, 14, 4, 14, 4);
      clipDefs.push(`<clipPath id="clip-${st.cid}-card"><path d="${frameD}" /></clipPath>`);
      clipDefs.push(`<clipPath id="clip-${st.cid}-photo"><path d="${photoD}" /></clipPath>`);
      body.push(`<g filter="url(#card-shadow)"><path d="${frameD}" fill="url(#spotlight-card)" /></g>`);
      body.push(`<g clip-path="url(#clip-${st.cid}-card)">${rect(st.x, sy, sw, 3, 0, 'fill="#FACC15"')}</g>`);
      const uri = photoDataUris[st.key];
      const imgTag = uri
        ? `<image href="${uri}" x="${fmt(px)}" y="${fmt(py)}" width="${fmt(ps)}" height="${fmt(ps)}" preserveAspectRatio="xMidYMid slice" />`
        : rect(px, py, ps, ps, 0, 'fill="#DCEAE3"');
      body.push(`<g clip-path="url(#clip-${st.cid}-photo)">${imgTag}</g>`);
      body.push(`<path d="${photoD}" fill="none" stroke="#EAB308" stroke-opacity="0.65" stroke-width="1.6" />`);
      body.push(`<path d="${frameD}" fill="none" stroke="#16A34A" stroke-opacity="0.34" stroke-width="1.6" />`);
      body.push(rect(st.x + 167, sy + 18, 118, 24, 12, 'fill="#064E28" stroke="#FACC15" stroke-width="1.4"'));
      body.push(rect(st.x + 169, sy + 101, 52, 3, 1.5, 'fill="#EAB308"'));
      if (showText) {
        body.push(textEl(st.badge, st.x + 226, sy + 34, { size: 11.2, weight: 900, color: '#FEF08A', align: 'center' }));
        body.push(textEl(st.title1, st.x + 169, sy + 66, { size: 16.5, weight: 900, color: '#064E28' }));
        body.push(textEl(st.title2, st.x + 169, sy + 88, { size: 14.5, weight: 800, color: '#0B6B35' }));
        body.push(textEl(st.sub1, st.x + 169, sy + 123, { size: 12, weight: 700, color: '#335246' }));
        body.push(textEl(st.sub2, st.x + 169, sy + 141, { size: 12, weight: 700, color: '#335246' }));
      }
    });

    // ==================== 7. CONTINUOUS SUNNY-GOLD BASE (CONTACTS + BLENDED ALUMNI DECK) ====================
    body.push(poly([[1173, 892], [4225, 892], [4225, 990], [1188, 990]], 'fill="#FACC15"'));

    // Seamlessly stepped-up chamfered Alumni Prestige Deck (NO harsh vertical wall!)
    const alumniPts = [[4225, 892], [4246, 788], [5000, 788], [5000, 990], [4225, 990]];
    clipDefs.push(`<clipPath id="clip-alumni-deck">${poly(alumniPts, '')}</clipPath>`);
    body.push(poly(alumniPts, 'fill="url(#alumni-bg)"'));
    body.push(`<g clip-path="url(#clip-alumni-deck)"><path d="M 4225 935 Q 4580 825 5000 900 L 5000 990 L 4225 990 Z" fill="#FFFFFF" fill-opacity="0.14" /></g>`);
    body.push(poly([[4246, 788], [5000, 788], [5000, 822], [4239, 822]], 'fill="#064E28"'));
    body.push(rect(4239, 822, 761, 2.5, 0, 'fill="#FEF08A"'));
    body.push(starCircleIconSVG(4398, 805, 11, '#FACC15', '#064E28'));

    if (showText) {
      body.push(textEl('ALUMNI & ATLET PRO FUTSAL • LIGA INDONESIA', 4620, 811, { size: 15.5, weight: 900, color: '#FEF08A', align: 'center' }));
    }

    // 4 Warm Blended Honey-Cream Frosted Alumni Plaques (2x2)
    (copy.p5AlumniList || []).slice(0, 4).forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ax = 4244 + col * 374;
      const ay = 832 + row * 77;
      const aw = 362, ah = 68;
      const d = asymRectD(ax, ay, aw, ah, 14, 4, 14, 4);
      const cid = `clip-al-mini-${idx + 1}`;
      clipDefs.push(`<clipPath id="${cid}"><path d="${d}" /></clipPath>`);
      body.push(`<g filter="url(#alumni-shadow)"><path d="${d}" fill="url(#alumni-card)" /></g>`);
      body.push(`<g clip-path="url(#${cid})">${rect(ax, ay, 4, ah, 0, 'fill="#064E28"')}</g>`);
      body.push(`<path d="${d}" fill="none" stroke="#B45309" stroke-opacity="0.34" stroke-width="1.4" />`);
      body.push(starCircleIconSVG(ax + 26, ay + 34, 12.5, '#064E28', '#FACC15'));
      if (showText) {
        body.push(textEl(item.name, ax + 46, ay + 28, { size: 13.5, weight: 900, color: '#06281D' }));
        body.push(textEl(item.desc, ax + 46, ay + 47, { size: 10.3, weight: 700, color: '#1E3D31' }));
      }
    });

    body.push(rect(1208, 905, 250, 72, 12, 'fill="#064E28"'));
    if (showText) {
      body.push(textEl('INFORMASI', 1333, 935, { size: 21, weight: 900, color: '#FEF08A', align: 'center' }));
      body.push(textEl('PENDAFTARAN', 1333, 963, { size: 21, weight: 900, color: '#FFFFFF', align: 'center' }));
    }

    const contacts = copy.p3Contacts || [];
    const formatContact = (c) => {
      if (!c) return '';
      if (c.kind === 'ig') return `${c.name} • ${c.value}`;
      return `${c.name} (${c.value})`;
    };
    [
      { x: 1484, c1: contacts[0], c2: contacts[2] },
      { x: 2394, c1: contacts[1], c2: contacts[3] },
      { x: 3304, c1: contacts[4], c2: contacts[5] },
    ].forEach((cl) => {
      body.push(waBadgeSVG(cl.x, 910, 62));
      if (showText) {
        body.push(textEl(formatContact(cl.c1), cl.x + 76, 935, { size: 22.5, weight: 800, color: '#06281D' }));
        body.push(textEl(formatContact(cl.c2), cl.x + 76, 968, { size: 21.5, weight: 800, color: '#06281D' }));
      }
    });

    // Top & bottom sunny-gold edge rails
    body.push(rect(0, 0, 5000, 10, 0, 'fill="url(#sunny-gold)"'));
    body.push(rect(0, 990, 5000, 10, 0, 'fill="url(#sunny-gold)"'));

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${spec.printCm.width}cm" height="${spec.printCm.height}cm" viewBox="0 0 ${spec.width} ${spec.height}">
  <defs>
    <filter id="team-shadow" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#000000" flood-opacity="0.22" />
    </filter>
    <filter id="team-outer-glow" x="-16%" y="-18%" width="132%" height="136%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="14" result="blurWide" />
      <feFlood flood-color="#FEF08A" flood-opacity="0.80" result="colorWide" />
      <feComposite in="colorWide" in2="blurWide" operator="in" result="glowWide" />
      <feGaussianBlur in="SourceAlpha" stdDeviation="5.5" result="blurTight" />
      <feFlood flood-color="#FFFFFF" flood-opacity="0.96" result="colorTight" />
      <feComposite in="colorTight" in2="blurTight" operator="in" result="glowTight" />
      <feMerge>
        <feMergeNode in="glowWide" />
        <feMergeNode in="glowTight" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="spmb-shadow" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#064E28" flood-opacity="0.28" />
    </filter>
    <filter id="header-shadow" x="-4%" y="-12%" width="108%" height="130%">
      <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#06281D" flood-opacity="0.14" />
    </filter>
    <filter id="soft-shadow" x="-12%" y="-15%" width="124%" height="135%">
      <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#06281D" flood-opacity="0.2" />
    </filter>
    <filter id="major-shadow" x="-10%" y="-14%" width="120%" height="132%">
      <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#000000" flood-opacity="0.20" />
    </filter>
    <linearGradient id="major-glass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#042A18" stop-opacity="0.74" />
      <stop offset="100%" stop-color="#064E28" stop-opacity="0.56" />
    </linearGradient>
    <filter id="card-shadow" x="-10%" y="-12%" width="120%" height="130%">
      <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#06281D" flood-opacity="0.10" />
    </filter>
    <filter id="gal-shadow" x="-10%" y="-12%" width="120%" height="130%">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#06281D" flood-opacity="0.11" />
    </filter>
    <filter id="alumni-shadow" x="-10%" y="-12%" width="120%" height="130%">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#78350F" flood-opacity="0.12" />
    </filter>
    <linearGradient id="base-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F2FBF6" />
      <stop offset="32%" stop-color="#FFFFFF" />
      <stop offset="72%" stop-color="#EDF8F1" />
      <stop offset="100%" stop-color="#FEF9E4" />
    </linearGradient>
    <radialGradient id="halo-med" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FACC15" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#FACC15" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="halo-pr" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#16A34A" stop-opacity="0.10" />
      <stop offset="100%" stop-color="#16A34A" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="sunny-gold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#EAB308" />
      <stop offset="45%" stop-color="#FDE047" />
      <stop offset="100%" stop-color="#FACC15" />
    </linearGradient>
    <linearGradient id="wave-top" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#16A34A" stop-opacity="0.08" />
      <stop offset="55%" stop-color="#16A34A" stop-opacity="0.04" />
      <stop offset="100%" stop-color="#FACC15" stop-opacity="0.18" />
    </linearGradient>
    <linearGradient id="wave-bot" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FACC15" stop-opacity="0.10" />
      <stop offset="50%" stop-color="#16A34A" stop-opacity="0.07" />
      <stop offset="100%" stop-color="#FACC15" stop-opacity="0.16" />
    </linearGradient>
    <linearGradient id="top-tint" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#064E28" stop-opacity="0.44" />
      <stop offset="100%" stop-color="#064E28" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="white-mist" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0" />
      <stop offset="24%" stop-color="#FFFFFF" stop-opacity="0.65" />
      <stop offset="40%" stop-color="#FFFFFF" stop-opacity="1" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="1" />
    </linearGradient>
    <linearGradient id="z2-green" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0B5E2B" />
      <stop offset="50%" stop-color="#16A34A" />
      <stop offset="100%" stop-color="#0D6B30" />
    </linearGradient>
    <linearGradient id="bea-green" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#22C55E" />
      <stop offset="100%" stop-color="#15803D" />
    </linearGradient>
    <linearGradient id="pot-dark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#05331E" />
      <stop offset="100%" stop-color="#0B5E2B" />
    </linearGradient>
    <radialGradient id="crest-gold" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#FEF9C3" />
      <stop offset="60%" stop-color="#FDE047" />
      <stop offset="100%" stop-color="#EAB308" />
    </radialGradient>
    <linearGradient id="mint-deck" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#EBF7F0" />
      <stop offset="100%" stop-color="#D5EFE0" />
    </linearGradient>
    <linearGradient id="pearl-card" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.90" />
      <stop offset="100%" stop-color="#F0FAF4" stop-opacity="0.86" />
    </linearGradient>
    <linearGradient id="z4-glass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.48" />
      <stop offset="100%" stop-color="#EBF8F0" stop-opacity="0.52" />
    </linearGradient>
    <linearGradient id="award-card" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92" />
      <stop offset="100%" stop-color="#F2FAF5" stop-opacity="0.88" />
    </linearGradient>
    <linearGradient id="spotlight-card" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92" />
      <stop offset="100%" stop-color="#ECF8F1" stop-opacity="0.90" />
    </linearGradient>
    <linearGradient id="alumni-card" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.84" />
      <stop offset="100%" stop-color="#FEF3C7" stop-opacity="0.90" />
    </linearGradient>
    <linearGradient id="hdr-fas" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#064E28" />
      <stop offset="100%" stop-color="#0B6B35" />
    </linearGradient>
    <linearGradient id="hdr-keg" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0B6B35" />
      <stop offset="100%" stop-color="#16A34A" />
    </linearGradient>
    <linearGradient id="gal-tray" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#E8F7EE" stop-opacity="0.78" />
      <stop offset="100%" stop-color="#DAF1E4" stop-opacity="0.84" />
    </linearGradient>
    <linearGradient id="alumni-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FACC15" />
      <stop offset="55%" stop-color="#FDE047" />
      <stop offset="100%" stop-color="#EAB308" />
    </linearGradient>
    <linearGradient id="scrim-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#06281D" stop-opacity="0" />
      <stop offset="100%" stop-color="#06281D" stop-opacity="0.9" />
    </linearGradient>
    <radialGradient id="medallion-grad" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#FEF9C3" />
      <stop offset="58%" stop-color="#FACC15" />
      <stop offset="100%" stop-color="#D97706" />
    </radialGradient>
    ${clipDefs.join('\n    ')}
  </defs>
  ${body.join('\n  ')}
</svg>
`;
  }

  return { generateBannerSVG };
});
