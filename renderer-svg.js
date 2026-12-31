(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BannerSVGRenderer = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const FONT_FAMILY = 'Segoe UI, Liberation Sans, DejaVu Sans, Arial, sans-serif';

  function fmt(n) {
    return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');
  }

  function escXml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pts(points) {
    return points.map((pt) => `${fmt(pt[0])},${fmt(pt[1])}`).join(' ');
  }

  function polygon(points, fill, opacity) {
    const op = opacity != null && opacity < 1 ? ` opacity="${fmt(opacity)}"` : '';
    return `<polygon points="${pts(points)}" fill="${fill}"${op} />`;
  }

  function rect(x, y, w, h, rx, attrs) {
    const rAttr = rx ? ` rx="${fmt(rx)}" ry="${fmt(rx)}"` : '';
    return `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}"${rAttr} ${attrs} />`;
  }

  function asymRectD(x, y, w, h, rTL, rTR, rBR, rBL) {
    const maxR = Math.min(w / 2, h / 2);
    const tl = Math.min(rTL || 0, maxR);
    const tr = Math.min(rTR || 0, maxR);
    const br = Math.min(rBR || 0, maxR);
    const bl = Math.min(rBL || 0, maxR);
    const d = [
      `M ${fmt(x + tl)} ${fmt(y)}`,
      `L ${fmt(x + w - tr)} ${fmt(y)}`,
      tr > 0 ? `Q ${fmt(x + w)} ${fmt(y)} ${fmt(x + w)} ${fmt(y + tr)}` : '',
      `L ${fmt(x + w)} ${fmt(y + h - br)}`,
      br > 0 ? `Q ${fmt(x + w)} ${fmt(y + h)} ${fmt(x + w - br)} ${fmt(y + h)}` : '',
      `L ${fmt(x + bl)} ${fmt(y + h)}`,
      bl > 0 ? `Q ${fmt(x)} ${fmt(y + h)} ${fmt(x)} ${fmt(y + h - bl)}` : '',
      `L ${fmt(x)} ${fmt(y + tl)}`,
      tl > 0 ? `Q ${fmt(x)} ${fmt(y)} ${fmt(x + tl)} ${fmt(y)}` : '',
      'Z',
    ];
    return d.filter(Boolean).join(' ');
  }

  function asymPath(x, y, w, h, rTL, rTR, rBR, rBL, attrs) {
    return `<path d="${asymRectD(x, y, w, h, rTL, rTR, rBR, rBL)}" ${attrs} />`;
  }

  function chamferRectD(x, y, w, h, cTL, cTR, cBR, cBL, r) {
    const maxR = Math.min(w / 2, h / 2);
    const rr = Math.min(r || 0, maxR);
    const ctl = cTL > 0 ? Math.min(cTL, maxR) : 0;
    const ctr = cTR > 0 ? Math.min(cTR, maxR) : 0;
    const cbr = cBR > 0 ? Math.min(cBR, maxR) : 0;
    const cbl = cBL > 0 ? Math.min(cBL, maxR) : 0;
    const d = [
      `M ${fmt(x + (ctl || rr))} ${fmt(y)}`,
      `L ${fmt(x + w - (ctr || rr))} ${fmt(y)}`,
      ctr > 0 ? `L ${fmt(x + w)} ${fmt(y + ctr)}` : (rr > 0 ? `Q ${fmt(x + w)} ${fmt(y)} ${fmt(x + w)} ${fmt(y + rr)}` : ''),
      `L ${fmt(x + w)} ${fmt(y + h - (cbr || rr))}`,
      cbr > 0 ? `L ${fmt(x + w - cbr)} ${fmt(y + h)}` : (rr > 0 ? `Q ${fmt(x + w)} ${fmt(y + h)} ${fmt(x + w - rr)} ${fmt(y + h)}` : ''),
      `L ${fmt(x + (cbl || rr))} ${fmt(y + h)}`,
      cbl > 0 ? `L ${fmt(x)} ${fmt(y + h - cbl)}` : (rr > 0 ? `Q ${fmt(x)} ${fmt(y + h)} ${fmt(x)} ${fmt(y + h - rr)}` : ''),
      `L ${fmt(x)} ${fmt(y + (ctl || rr))}`,
      ctl === 0 && rr > 0 ? `Q ${fmt(x)} ${fmt(y)} ${fmt(x + rr)} ${fmt(y)}` : '',
      'Z',
    ];
    return d.filter(Boolean).join(' ');
  }

  function chamferPath(x, y, w, h, cTL, cTR, cBR, cBL, r, attrs) {
    return `<path d="${chamferRectD(x, y, w, h, cTL, cTR, cBR, cBL, r)}" ${attrs} />`;
  }

  function scallopedBadgeSVG(cx, cy, rOuter, rInner, lobes, fill) {
    const n = lobes || 12;
    const parts = [];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
      const aMid = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
      const x0 = cx + rInner * Math.cos(a0);
      const y0 = cy + rInner * Math.sin(a0);
      const xm = cx + rOuter * Math.cos(aMid);
      const ym = cy + rOuter * Math.sin(aMid);
      const x1 = cx + rInner * Math.cos(a1);
      const y1 = cy + rInner * Math.sin(a1);
      if (i === 0) parts.push(`M ${fmt(x0)} ${fmt(y0)}`);
      parts.push(`Q ${fmt(xm)} ${fmt(ym)} ${fmt(x1)} ${fmt(y1)}`);
    }
    parts.push('Z');
    return `<path d="${parts.join(' ')}" fill="${fill}" />`;
  }

  function gradCapWatermarkSVG(cx, cy, sz, color, alpha) {
    const sw = Math.max(2, sz * 0.055);
    const diamond = pts([
      [cx, cy - sz * 0.34],
      [cx + sz * 0.54, cy - sz * 0.08],
      [cx, cy + sz * 0.16],
      [cx - sz * 0.54, cy - sz * 0.08],
    ]);
    const capD = [
      `M ${fmt(cx - sz * 0.28)} ${fmt(cy + sz * 0.08)}`,
      `L ${fmt(cx - sz * 0.28)} ${fmt(cy + sz * 0.28)}`,
      `Q ${fmt(cx)} ${fmt(cy + sz * 0.42)} ${fmt(cx + sz * 0.28)} ${fmt(cy + sz * 0.28)}`,
      `L ${fmt(cx + sz * 0.28)} ${fmt(cy + sz * 0.08)}`,
      `L ${fmt(cx)} ${fmt(cy + sz * 0.22)} Z`,
    ].join(' ');
    return `<g opacity="${fmt(alpha == null ? 0.08 : alpha)}" fill="${color}" stroke="${color}" stroke-width="${fmt(sw)}" stroke-linecap="round" stroke-linejoin="round"><polygon points="${diamond}" stroke="none" /><path d="${capD}" stroke="none" /><line x1="${fmt(cx + sz * 0.44)}" y1="${fmt(cy - sz * 0.03)}" x2="${fmt(cx + sz * 0.44)}" y2="${fmt(cy + sz * 0.26)}" /><circle cx="${fmt(cx + sz * 0.44)}" cy="${fmt(cy + sz * 0.29)}" r="${fmt(sz * 0.055)}" stroke="none" /></g>`;
  }

  function sunburstRaysSVG(cx, cy, rInner, rOuter, count, color, alpha) {
    const segs = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      segs.push(`M ${fmt(cx + rInner * Math.cos(a))} ${fmt(cy + rInner * Math.sin(a))} L ${fmt(cx + rOuter * Math.cos(a))} ${fmt(cy + rOuter * Math.sin(a))}`);
    }
    return `<path d="${segs.join(' ')}" fill="none" stroke="${color}" stroke-opacity="${fmt(alpha == null ? 0.16 : alpha)}" stroke-width="2" stroke-linecap="round" />`;
  }

  function coverPhotoPathSVG(x, y, w, h, clipD, dataUri, clipDefs, cid, strokeCol) {
    clipDefs.push(`<clipPath id="${cid}"><path d="${clipD}" /></clipPath>`);
    return `<g clip-path="url(#${cid})"><image href="${dataUri}" x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" preserveAspectRatio="xMidYMid slice" /></g><path d="${clipD}" fill="none" stroke="${strokeCol || '#BDD4C8'}" stroke-width="1.6" />`;
  }

  function emptyPhotoWellPathSVG(x, y, w, h, clipD, p) {
    const wmSz = Math.min(54, Math.min(w, h) * 0.36);
    return [
      `<path d="${clipD}" fill="url(#photo-grad)" stroke="#BDD4C8" stroke-width="1.6" />`,
      wmSz >= 22 ? cameraWatermarkSVG(x + w / 2, y + h / 2, wmSz, p.bgPrimary) : '',
    ].filter(Boolean).join('');
  }

  function bokehRingSVG(cx, cy, r, stroke, lw, opacity) {
    return `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="none" stroke="${stroke}" stroke-width="${fmt(lw)}" stroke-opacity="${fmt(opacity)}" />`;
  }

  function textEl(text, x, y, opts) {
    const str = text == null ? '' : String(text);
    if (!str) return '';
    const anchor = opts.align === 'center' ? 'middle' : opts.align === 'right' ? 'end' : 'start';
    const italicAttr = opts.italic ? ' font-style="italic"' : '';
    return `<text x="${fmt(x)}" y="${fmt(y)}" font-family="${FONT_FAMILY}" font-size="${fmt(opts.size || 18)}" font-weight="${opts.weight || 600}"${italicAttr} fill="${opts.color || '#262626'}" text-anchor="${anchor}">${escXml(str)}</text>`;
  }

  function glassSheenSVG(x, y, w, h, r, clipDefs, cid) {
    clipDefs.push(`<clipPath id="${cid}">${rect(x, y, w, h, r, '')}</clipPath>`);
    return `<g clip-path="url(#${cid})">${rect(x, y, w, h * 0.52, 0, `fill="url(#glass-sheen)"`)}</g>`;
  }

  function headerSheenSVG(x, y, w, h) {
    return polygon([[x, y], [x + w * 0.62, y], [x + w * 0.44, y + h], [x, y + h]], '#FFFFFF', 0.11);
  }

  function floatingCardSVG(x, y, w, h, r, borderCol, borderW) {
    return [
      `<g filter="url(#card-shadow)">${rect(x, y, w, h, r, `fill="url(#card-surface)" stroke="${borderCol || '#DDE6E1'}" stroke-width="${fmt(borderW || 2.5)}"`)}</g>`,
    ].join('');
  }

  function cornerBracketsPath(x, y, w, h, pad, len, color, strokeWidth) {
    const lx = x + pad, ty = y + pad, rx = x + w - pad, by = y + h - pad;
    const d = [
      `M ${fmt(lx)} ${fmt(ty + len)} L ${fmt(lx)} ${fmt(ty)} L ${fmt(lx + len)} ${fmt(ty)}`,
      `M ${fmt(rx - len)} ${fmt(ty)} L ${fmt(rx)} ${fmt(ty)} L ${fmt(rx)} ${fmt(ty + len)}`,
      `M ${fmt(rx)} ${fmt(by - len)} L ${fmt(rx)} ${fmt(by)} L ${fmt(rx - len)} ${fmt(by)}`,
      `M ${fmt(lx + len)} ${fmt(by)} L ${fmt(lx)} ${fmt(by)} L ${fmt(lx)} ${fmt(by - len)}`,
    ].join(' ');
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${fmt(strokeWidth)}" stroke-linecap="round" stroke-linejoin="round" />`;
  }

  function verifiedBadgeSVG(cx, cy, r, p) {
    const d = `M ${fmt(cx - r * 0.42)} ${fmt(cy + r * 0.02)} L ${fmt(cx - r * 0.1)} ${fmt(cy + r * 0.36)} L ${fmt(cx + r * 0.44)} ${fmt(cy - r * 0.3)}`;
    return `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="${p.igBlue}" /><path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${fmt(Math.max(1.6, r * 0.28))}" stroke-linecap="round" stroke-linejoin="round" />`;
  }

  function checkBadgeSVG(cx, cy, r, bgColor, checkColor) {
    const d = `M ${fmt(cx - r * 0.42)} ${fmt(cy + r * 0.02)} L ${fmt(cx - r * 0.1)} ${fmt(cy + r * 0.36)} L ${fmt(cx + r * 0.45)} ${fmt(cy - r * 0.3)}`;
    return `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="${bgColor}" /><path d="${d}" fill="none" stroke="${checkColor}" stroke-width="${fmt(Math.max(1.6, r * 0.28))}" stroke-linecap="round" stroke-linejoin="round" />`;
  }

  function storyRingSVG(cx, cy, outerR, ringW, gapW, emptyDashed, withShadow) {
    const whiteR = outerR - ringW;
    const outer = `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(outerR)}" fill="url(#ig-grad-diag)" />`;
    const parts = [
      withShadow ? `<g filter="url(#soft-shadow)">${outer}</g>` : outer,
      `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(whiteR)}" fill="url(#ring-inner)" />`,
    ];
    if (emptyDashed) {
      parts.push(`<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(whiteR - gapW)}" fill="none" stroke="#B8CFC4" stroke-width="1.8" stroke-dasharray="6 5" />`);
    }
    return parts.join('');
  }

  function circularLogoSVG(cx, cy, clipR, logoSize, clipDefs, cid) {
    clipDefs.push(`<clipPath id="${cid}"><circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(clipR)}" /></clipPath>`);
    return `<g clip-path="url(#${cid})"><use href="#school-logo-sym" xlink:href="#school-logo-sym" x="${fmt(cx - logoSize / 2)}" y="${fmt(cy - logoSize / 2)}" width="${fmt(logoSize)}" height="${fmt(logoSize)}" /></g>`;
  }

  function miniAvatarSVG(cx, cy, outerR, p, logoDataUri, clipDefs, cid) {
    if (logoDataUri) {
      const innerR = outerR - Math.max(2.5, outerR * 0.18);
      return `${storyRingSVG(cx, cy, outerR, Math.max(2.2, outerR * 0.16), 2, false, false)}<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(innerR)}" fill="#FFFFFF" />${circularLogoSVG(cx, cy, innerR - 0.6, innerR * 1.78, clipDefs, cid)}`;
    }
    return `${storyRingSVG(cx, cy, outerR, Math.max(2.2, outerR * 0.16), 2, false, false)}<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(outerR - Math.max(4, outerR * 0.28))}" fill="url(#emerald-header)" />`;
  }

  function miniMenuDotsSVG(x, cy, r, color) {
    return [0, 1, 2].map((i) => `<circle cx="${fmt(x + i * r * 2.6)}" cy="${fmt(cy)}" r="${fmt(r)}" fill="${color}" />`).join('');
  }

  function heartPathD(hx, cy, hr) {
    return `M ${fmt(hx)} ${fmt(cy + hr * 0.85)} C ${fmt(hx - hr * 1.45)} ${fmt(cy + hr * 0.1)}, ${fmt(hx - hr * 1.2)} ${fmt(cy - hr * 1.15)}, ${fmt(hx)} ${fmt(cy - hr * 0.35)} C ${fmt(hx + hr * 1.2)} ${fmt(cy - hr * 1.15)}, ${fmt(hx + hr * 1.45)} ${fmt(cy + hr * 0.1)}, ${fmt(hx)} ${fmt(cy + hr * 0.85)} Z`;
  }

  function arcBubblePath(cx, cy, r, aStart, aEnd, tx, ty) {
    const sx = cx + r * Math.cos(aStart);
    const sy = cy + r * Math.sin(aStart);
    const ex = cx + r * Math.cos(aEnd);
    const ey = cy + r * Math.sin(aEnd);
    return `M ${fmt(sx)} ${fmt(sy)} A ${fmt(r)} ${fmt(r)} 0 1 1 ${fmt(ex)} ${fmt(ey)} L ${fmt(tx)} ${fmt(ty)} Z`;
  }

  function igActionBarSVG(x, cy, w, scale, p, showDots) {
    const s = scale || 1, lw = Math.max(1.8, 2.2 * s);
    const hx = x + 12 * s, hr = 10 * s, cx = hx + 32 * s, sx = cx + 32 * s, bx = x + w - 12 * s;
    const bubbleD = arcBubblePath(cx, cy - 0.5 * s, 9.2 * s, 1.05, 0.52, cx + 8.8 * s, cy + 8.6 * s);
    const parts = [
      `<path d="${heartPathD(hx, cy, hr)}" fill="${p.igRed}" />`,
      `<path d="${bubbleD}" fill="none" stroke="${p.igInk}" stroke-width="${fmt(lw)}" stroke-linejoin="round" />`,
      `<polygon points="${fmt(sx - 9 * s)},${fmt(cy - 7 * s)} ${fmt(sx + 10 * s)},${fmt(cy - 7 * s)} ${fmt(sx + 1 * s)},${fmt(cy + 9 * s)} ${fmt(sx - 1 * s)},${fmt(cy + 0.5 * s)}" fill="none" stroke="${p.igInk}" stroke-width="${fmt(lw)}" stroke-linejoin="round" />`,
      `<polygon points="${fmt(bx - 7.5 * s)},${fmt(cy - 9 * s)} ${fmt(bx + 7.5 * s)},${fmt(cy - 9 * s)} ${fmt(bx + 7.5 * s)},${fmt(cy + 9 * s)} ${fmt(bx)},${fmt(cy + 3 * s)} ${fmt(bx - 7.5 * s)},${fmt(cy + 9 * s)}" fill="none" stroke="${p.igInk}" stroke-width="${fmt(lw)}" stroke-linejoin="round" />`,
    ];
    if (showDots) {
      const mx = x + w / 2;
      for (let i = -1; i <= 1; i++) {
        parts.push(`<circle cx="${fmt(mx + i * 9 * s)}" cy="${fmt(cy)}" r="${fmt((i === -1 ? 3.8 : 3.0) * s)}" fill="${i === -1 ? p.igBlue : '#CBD5E1'}" />`);
      }
    }
    return parts.join('');
  }

  function reelsIconSVG(x, y, s, color) {
    return [
      rect(x, y, s, s, s * 0.24, `fill="#06281D" fill-opacity="0.48" stroke="${color}" stroke-width="2"`),
      `<line x1="${fmt(x)}" y1="${fmt(y + s * 0.34)}" x2="${fmt(x + s)}" y2="${fmt(y + s * 0.34)}" stroke="${color}" stroke-width="2" />`,
      `<line x1="${fmt(x + s * 0.28)}" y1="${fmt(y)}" x2="${fmt(x + s * 0.44)}" y2="${fmt(y + s * 0.34)}" stroke="${color}" stroke-width="2" />`,
      `<line x1="${fmt(x + s * 0.62)}" y1="${fmt(y)}" x2="${fmt(x + s * 0.78)}" y2="${fmt(y + s * 0.34)}" stroke="${color}" stroke-width="2" />`,
      `<polygon points="${fmt(x + s * 0.4)},${fmt(y + s * 0.48)} ${fmt(x + s * 0.7)},${fmt(y + s * 0.67)} ${fmt(x + s * 0.4)},${fmt(y + s * 0.84)}" fill="${color}" />`,
    ].join('');
  }

  function multiPhotoIconSVG(x, y, s, color) {
    return [
      rect(x + s * 0.22, y, s * 0.78, s * 0.78, s * 0.16, `fill="none" stroke="${color}" stroke-width="2"`),
      rect(x, y + s * 0.22, s * 0.78, s * 0.78, s * 0.16, `fill="#06281D" fill-opacity="0.42" stroke="${color}" stroke-width="2"`),
    ].join('');
  }

  function gridIconSVG(x, y, s, color) {
    const c = s / 3;
    return [
      `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(s)}" height="${fmt(s)}" fill="none" stroke="${color}" stroke-width="1.8" />`,
      `<line x1="${fmt(x + c)}" y1="${fmt(y)}" x2="${fmt(x + c)}" y2="${fmt(y + s)}" stroke="${color}" stroke-width="1.8" />`,
      `<line x1="${fmt(x + c * 2)}" y1="${fmt(y)}" x2="${fmt(x + c * 2)}" y2="${fmt(y + s)}" stroke="${color}" stroke-width="1.8" />`,
      `<line x1="${fmt(x)}" y1="${fmt(y + c)}" x2="${fmt(x + s)}" y2="${fmt(y + c)}" stroke="${color}" stroke-width="1.8" />`,
      `<line x1="${fmt(x)}" y1="${fmt(y + c * 2)}" x2="${fmt(x + s)}" y2="${fmt(y + c * 2)}" stroke="${color}" stroke-width="1.8" />`,
    ].join('');
  }

  function cameraWatermarkSVG(cx, cy, sz, color) {
    const sw = Math.max(2, sz * 0.08);
    return `<g opacity="0.16" stroke="${color}" fill="${color}" stroke-width="${fmt(sw)}" stroke-linejoin="round">${rect(cx - sz / 2, cy - sz * 0.36, sz, sz * 0.72, sz * 0.16, 'fill="none"')}<circle cx="${fmt(cx - sz * 0.22)}" cy="${fmt(cy - sz * 0.12)}" r="${fmt(sz * 0.08)}" /><polyline points="${fmt(cx - sz * 0.38)},${fmt(cy + sz * 0.24)} ${fmt(cx - sz * 0.06)},${fmt(cy - sz * 0.04)} ${fmt(cx + sz * 0.14)},${fmt(cy + sz * 0.14)} ${fmt(cx + sz * 0.28)},${fmt(cy + sz * 0.02)} ${fmt(cx + sz * 0.4)},${fmt(cy + sz * 0.24)}" fill="none" /></g>`;
  }

  function contactBadgeSVG(kind, x, y, size, p) {
    const cx = x + size / 2, cy = y + size / 2;
    if (kind === 'wa') {
      const by = cy - 0.5;
      const bubbleD = arcBubblePath(cx, by, 9.2, 2.6, 2.02, cx - 9.4, cy + 9.2);
      const handsetD = [
        `M ${fmt(cx - 4.2)} ${fmt(by - 4.1)}`,
        `Q ${fmt(cx - 2.6)} ${fmt(by - 5.2)} ${fmt(cx - 1.5)} ${fmt(by - 3.6)}`,
        `L ${fmt(cx - 0.9)} ${fmt(by - 2.1)}`,
        `Q ${fmt(cx - 0.8)} ${fmt(by - 1.4)} ${fmt(cx - 1.5)} ${fmt(by - 0.9)}`,
        `Q ${fmt(cx - 0.8)} ${fmt(by + 1.1)} ${fmt(cx + 1.1)} ${fmt(by + 1.8)}`,
        `Q ${fmt(cx + 1.6)} ${fmt(by + 1.1)} ${fmt(cx + 2.3)} ${fmt(by + 1.2)}`,
        `L ${fmt(cx + 3.8)} ${fmt(by + 1.9)}`,
        `Q ${fmt(cx + 5.2)} ${fmt(by + 2.9)} ${fmt(cx + 4.0)} ${fmt(by + 4.4)}`,
        `Q ${fmt(cx + 2.2)} ${fmt(by + 5.7)} ${fmt(cx - 0.8)} ${fmt(by + 3.8)}`,
        `Q ${fmt(cx - 3.6)} ${fmt(by + 1.8)} ${fmt(cx - 4.5)} ${fmt(by - 1.2)}`,
        `Q ${fmt(cx - 5.1)} ${fmt(by - 2.9)} ${fmt(cx - 4.2)} ${fmt(by - 4.1)} Z`,
      ].join(' ');
      return [
        rect(x, y, size, size, 9, `fill="url(#wa-grad)"`),
        `<path d="${bubbleD}" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />`,
        `<path d="${handsetD}" fill="#FFFFFF" />`,
      ].join('');
    }
    return [
      rect(x, y, size, size, 9, `fill="url(#ig-grad-diag)"`),
      rect(cx - 9.5, cy - 9.5, 19, 19, 5, `fill="none" stroke="#FFFFFF" stroke-width="2.2"`),
      `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="4.3" fill="none" stroke="#FFFFFF" stroke-width="2.2" />`,
      `<circle cx="${fmt(cx + 5.2)}" cy="${fmt(cy - 5.2)}" r="1.3" fill="#FFFFFF" />`,
    ].join('');
  }

  function emptyPhotoWellSVG(x, y, w, h, r, p, inset) {
    const ix = x + inset, iy = y + inset, iw = w - inset * 2, ih = h - inset * 2, ir = Math.max(6, r - 6);
    const tick = Math.min(26, Math.floor(Math.min(iw, ih) * 0.18));
    const wmSz = Math.min(54, Math.min(iw, ih) * 0.36);
    return [
      rect(ix, iy, iw, ih, ir, `fill="url(#photo-grad)" stroke="#BDD4C8" stroke-width="1.6"`),
      cornerBracketsPath(ix, iy, iw, ih, 11, tick, p.bgLight, 2.8),
      wmSz >= 22 ? cameraWatermarkSVG(ix + iw / 2, iy + ih / 2, wmSz, p.bgPrimary) : '',
    ].filter(Boolean).join('\n    ');
  }

  function cornerDotsSVG(startX, startY, cols, rows, gap, r, color, opacity) {
    const dots = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        dots.push(`<circle cx="${fmt(startX + col * gap)}" cy="${fmt(startY + row * gap)}" r="${fmt(r)}" />`);
      }
    }
    return `<g fill="${color}" opacity="${fmt(opacity)}">${dots.join('')}</g>`;
  }

  function coverPhotoSVG(x, y, w, h, r, dataUri, clipDefs, cid) {
    clipDefs.push(`<clipPath id="${cid}">${rect(x, y, w, h, r, '')}</clipPath>`);
    return `<g clip-path="url(#${cid})"><image href="${dataUri}" x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" preserveAspectRatio="xMidYMid slice" /></g>${rect(x, y, w, h, r, 'fill="none" stroke="#BDD4C8" stroke-width="1.6"')}`;
  }

  function tiltedPolaroidSVG(cx, cy, angleDeg, dataUri, caption, showText, p, clipDefs, cid) {
    if (!dataUri) return '';
    clipDefs.push(`<clipPath id="${cid}">${rect(-55, -66, 110, 112, 4.5, '')}</clipPath>`);
    const cap = showText && caption
      ? textEl(caption, 0, 62, { size: 9.2, weight: 800, color: p.bgDark, align: 'center' })
      : '';
    return [
      `<g transform="translate(${fmt(cx)},${fmt(cy)}) rotate(${angleDeg})">`,
      `<g filter="url(#soft-shadow)">${rect(-61, -72, 122, 144, 7, 'fill="#FFFFFF" stroke="#DDE6E1" stroke-width="1.6"')}</g>`,
      `<g clip-path="url(#${cid})"><image href="${dataUri}" x="-55" y="-66" width="110" height="112" preserveAspectRatio="xMidYMid slice" /></g>`,
      cap,
      `</g>`,
    ].filter(Boolean).join('');
  }

  function heroTeamBackdropAndPhotoSVG(fx, fy, fw, fh, fr, photoDataUris, clipDefs, cid, showText, p) {
    clipDefs.push(`<clipPath id="${cid}">${rect(fx, fy, fw, fh, fr, '')}</clipPath>`);
    clipDefs.push(
      `<linearGradient id="hero-team-bg" x1="0%" y1="0%" x2="0%" y2="100%">` +
      `<stop offset="0%" stop-color="#0D543C" />` +
      `<stop offset="55%" stop-color="#06281D" />` +
      `<stop offset="100%" stop-color="#031710" />` +
      `</linearGradient>`
    );
    clipDefs.push(
      `<radialGradient id="hero-team-spot" cx="${fmt(fx + fw / 2)}" cy="${fmt(fy + fh * 0.44)}" r="${fmt(fw * 0.56)}" gradientUnits="userSpaceOnUse">` +
      `<stop offset="0%" stop-color="#F6CF4E" stop-opacity="0.36" />` +
      `<stop offset="48%" stop-color="#1D9870" stop-opacity="0.24" />` +
      `<stop offset="100%" stop-color="#06281D" stop-opacity="0" />` +
      `</radialGradient>`
    );
    const leftPol = tiltedPolaroidSVG(fx + 74, fy + 124, -6, photoDataUris.p1StudentLeft, 'UJIKOM RPL & TBSM', showText, p, clipDefs, `${cid}-pol-l`);
    const rightPol = tiltedPolaroidSVG(fx + fw - 74, fy + 124, 6, photoDataUris.p1StudentRight, 'LULUS PTN • UIN SGD', showText, p, clipDefs, `${cid}-pol-r`);
    return [
      `<g clip-path="url(#${cid})">`,
      rect(fx, fy, fw, fh, 0, 'fill="url(#hero-team-bg)"'),
      rect(fx, fy, fw, fh, 0, 'fill="url(#hero-team-spot)"'),
      polygon([[fx + 35, fy], [fx + 210, fy], [fx + fw * 0.56, fy + fh], [fx + fw * 0.30, fy + fh]], '#FFF8D2', 0.07),
      polygon([[fx + fw - 35, fy], [fx + fw - 210, fy], [fx + fw * 0.44, fy + fh], [fx + fw * 0.70, fy + fh]], '#FFF8D2', 0.07),
      polygon([[fx, fy], [fx + 145, fy], [fx + 65, fy + fh], [fx, fy + fh]], '#EAB308', 0.08),
      polygon([[fx, fy + fh * 0.5], [fx + 190, fy + fh], [fx, fy + fh]], '#FFFFFF', 0.04),
      polygon([[fx + fw, fy], [fx + fw - 145, fy], [fx + fw - 65, fy + fh], [fx + fw, fy + fh]], '#EAB308', 0.08),
      polygon([[fx + fw, fy + fh * 0.5], [fx + fw - 190, fy + fh], [fx + fw, fy + fh]], '#FFFFFF', 0.04),
      leftPol,
      rightPol,
      `<ellipse cx="${fmt(fx + fw / 2)}" cy="${fmt(fy + fh - 16)}" rx="235" ry="18" fill="#020E0A" fill-opacity="0.52" />`,
      `<g filter="url(#team-outer-glow)"><image href="${photoDataUris.p1Team}" x="${fmt(fx)}" y="${fmt(fy + 14)}" width="${fmt(fw)}" height="${fmt(fh - 16)}" preserveAspectRatio="xMidYMid meet" /></g>`,
      `</g>`,
      rect(fx, fy, fw, fh, fr, 'fill="none" stroke="#BDD4C8" stroke-width="1.8"'),
    ].filter(Boolean).join('\n    ');
  }

  function renderSlotSVG(slot, p, clipDefs, showText, copy, logoDataUri, photoDataUris) {
    const { id, x, y, w, h, r, kind } = slot;
    const out = [];

    switch (kind) {
      case 'ig-pill':
        out.push(`<g filter="url(#soft-shadow)">${rect(x, y, w, h, r, `fill="url(#ig-grad-diag)" stroke="#FFFFFF" stroke-opacity="0.75" stroke-width="2"`)}</g>`);
        out.push(glassSheenSVG(x, y, w, h, r, clipDefs, `sheen-${id}`));
        break;

      case 'handle-chip':
        out.push(floatingCardSVG(x, y, w, h, r, '#DCE5E0', 1.8));
        out.push(miniAvatarSVG(x + 26, y + h / 2, 16, p, logoDataUri, clipDefs, `logo-clip-${id}`));
        out.push(verifiedBadgeSVG(x + w - 26, y + h / 2, 11, p));
        break;

      case 'spmb-ig-card': {
        const spD = chamferRectD(x, y, w, h, 0, 28, 0, 0, 18);
        const clipId = `clip-${id}`;
        clipDefs.push(`<clipPath id="${clipId}"><path d="${spD}" /></clipPath>`);
        out.push(`<g filter="url(#card-shadow)"><path d="${spD}" fill="url(#spmb-card-grad)" stroke="url(#gold-rail)" stroke-width="2.8" /></g>`);
        out.push(`<g clip-path="url(#${clipId})">${rect(x, y, w, 8, 0, `fill="url(#ig-grad)"`)}${rect(x, y + h - 40, w, 40, 0, `fill="url(#emerald-header)"`)}${headerSheenSVG(x, y + h - 40, w, 40)}${rect(x, y + h - 44, w, 4.5, 0, `fill="url(#gold-rail)"`)}</g>`);
        out.push(`<line x1="${fmt(x + w - 34)}" y1="${fmt(y + 6)}" x2="${fmt(x + w - 6)}" y2="${fmt(y + 34)}" stroke="#FFF1A8" stroke-width="2.6" stroke-linecap="round" />`);
        out.push(`<path d="M ${fmt(x + 10)} ${fmt(y + 28)} L ${fmt(x + 10)} ${fmt(y + 10)} L ${fmt(x + 28)} ${fmt(y + 10)}" fill="none" stroke="#EAB308" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />`);
        break;
      }

      case 'ig-hero-post': {
        const hcid = `clip-${id}-top`;
        clipDefs.push(`<clipPath id="${hcid}">${rect(x, y, w, h, r, '')}</clipPath>`);
        out.push(`<g filter="url(#card-shadow)">${rect(x, y, w, h, r, `fill="url(#hero-post-grad)" stroke="#D5E3DC" stroke-width="2.5"`)}</g>`);
        out.push(`<g clip-path="url(#${hcid})">${rect(x, y, w, 4, 0, `fill="url(#ig-grad)"`)}</g>`);
        out.push(rect(x, y + 48, w, 1.5, 0, `fill="#E5EFEA"`));
        out.push(miniAvatarSVG(x + 30, y + 25, 15, p, logoDataUri, clipDefs, `logo-clip-${id}`));
        out.push(miniMenuDotsSVG(x + w - 38, y + 25, 3, p.igInk));
        if (photoDataUris && photoDataUris.p1Team) {
          out.push(heroTeamBackdropAndPhotoSVG(x + 12, y + 54, w - 24, 282, 12, photoDataUris, clipDefs, `photo-clip-${id}`, showText, p));
        } else {
          out.push(emptyPhotoWellSVG(x + 12, y + 54, w - 24, 282, 12, p, 0));
        }
        out.push(rect(x + w - 68, y + 66, 44, 22, 11, `fill="#000000" fill-opacity="0.62"`));
        // Floating tactile red heart reaction badge
        out.push(`<g filter="url(#soft-shadow)"><circle cx="${fmt(x + 42)}" cy="${fmt(y + 320)}" r="20" fill="#FFFFFF" stroke="#F8D7DA" stroke-width="2" /></g>`);
        out.push(`<path d="${heartPathD(x + 42, y + 321, 9.5)}" fill="${p.igRed}" />`);
        // Chamfered Campus Of Champions ribbon
        out.push(`<g filter="url(#soft-shadow)">${chamferPath(x + (w - 440) / 2, y + 304, 440, 40, 12, 12, 12, 12, 0, `fill="url(#ribbon-cream-grad)" stroke="url(#gold-rail)" stroke-width="3"`)}</g>`);
        out.push(igActionBarSVG(x + 18, y + 368, w - 36, 1.05, p, true));
        out.push(rect(x + 14, y + 390, w - 28, 1, 0, `fill="#E8EEEB"`));
        break;
      }

      case 'ig-reel-tile': {
        const m = /^p1-reel-(\d+)$/.exec(id);
        const reelIdx = m ? Number(m[1]) : 1;
        const isOdd = reelIdx % 2 === 1;
        const tD = asymRectD(x, y, w, h, 18, 5, 18, 5);
        const tcid = `clip-${id}-t`;
        clipDefs.push(`<clipPath id="${tcid}"><path d="${tD}" /></clipPath>`);
        out.push(`<g filter="url(#card-shadow)"><path d="${tD}" fill="url(#${isOdd ? 'reel-mint-grad' : 'reel-cream-grad'})" stroke="${isOdd ? '#BDD8CA' : '#E2CE8C'}" stroke-width="2.2" /></g>`);
        out.push(`<g clip-path="url(#${tcid})">${rect(x, y, w, 3.5, 0, `fill="${isOdd ? '#157051' : 'url(#gold-rail)'}"`)}</g>`);
        const rUri = m && photoDataUris && photoDataUris['p1Reel' + m[1]];
        if (rUri) {
          const pD = asymRectD(x + 6, y + 8, w - 12, 100, 12, 4, 12, 4);
          out.push(coverPhotoPathSVG(x + 6, y + 8, w - 12, 100, pD, rUri, clipDefs, `photo-clip-${id}`, isOdd ? '#B4D3C3' : '#DFC780'));
          out.push(reelsIconSVG(x + w - 26, y + 13, 15, '#FFFFFF'));
          out.push(igActionBarSVG(x + 12, y + 126, w - 24, 0.62, p, false));
          out.push(rect(x + 10, y + 140, w - 20, 1, 0, `fill="${isOdd ? '#DCEAE2' : '#EAE0BE'}"`));
        } else {
          const pD = asymRectD(x + 8, y + 10, w - 16, h - 18, 12, 4, 12, 4);
          out.push(emptyPhotoWellPathSVG(x + 8, y + 10, w - 16, h - 18, pD, p));
          out.push(reelsIconSVG(x + w - 38, y + 20, 22, '#FFFFFF'));
        }
        break;
      }

      case 'ig-bio-card': {
        const bioD = chamferRectD(x, y, w, h, 0, 26, 0, 18, 18);
        const clipId = `clip-${id}`;
        clipDefs.push(`<clipPath id="${clipId}"><path d="${bioD}" /></clipPath>`);
        out.push(`<g filter="url(#card-shadow)"><path d="${bioD}" fill="url(#card-surface)" stroke="#D3E2DA" stroke-width="2.5" /></g>`);
        out.push(`<g clip-path="url(#${clipId})">${rect(x, y, w, 66, 0, `fill="#EDF7F2"`)}${rect(x, y, w, 7, 0, `fill="url(#ig-grad)"`)}</g>`);
        out.push(miniAvatarSVG(x + 36, y + 38, 18, p, logoDataUri, clipDefs, `logo-clip-${id}`));
        out.push(rect(x + 16, y + 66, w - 32, 1.5, 0, `fill="#D6E4DD"`));
        out.push(`<g filter="url(#soft-shadow)">${rect(x + w - 270, y + 20, 250, 34, 17, `fill="url(#emerald-header)"`)}</g>`);
        out.push(glassSheenSVG(x + w - 270, y + 20, 250, 34, 17, clipDefs, `sheen-${id}-pill`));
        {
          const vD = asymRectD(x + 20, y + 74, w - 40, 62, 16, 4, 16, 4);
          const vcid = `clip-${id}-visi`;
          clipDefs.push(`<clipPath id="${vcid}"><path d="${vD}" /></clipPath>`);
          out.push(`<path d="${vD}" fill="url(#visi-grad)" />`);
          out.push(`<g clip-path="url(#${vcid})">${rect(x + 20, y + 74, 5, 62, 0, `fill="url(#gold-rail-v)"`)}</g>`);
          out.push(`<path d="${vD}" fill="none" stroke="url(#gold-rail)" stroke-width="2" />`);
        }
        {
          const sD = chamferRectD(x + 20, y + 144, 398, 182, 0, 18, 0, 0, 10);
          const scid = `clip-${id}-syarat`;
          clipDefs.push(`<clipPath id="${scid}"><path d="${sD}" /></clipPath>`);
          out.push(`<path d="${sD}" fill="#ECF4F0" />`);
          out.push(`<g clip-path="url(#${scid})">${rect(x + 20, y + 144, 398, 30, 0, `fill="url(#emerald-header)"`)}${headerSheenSVG(x + 20, y + 144, 398, 30)}${rect(x + 20, y + 174, 398, 3, 0, `fill="url(#gold-rail)"`)}</g>`);
          out.push(`<path d="${sD}" fill="none" stroke="#C2D9CD" stroke-width="1.6" />`);
        }
        [y + 144, y + 240].forEach((gy) => {
          const gx = x + 430, gw = 270, gh = 86;
          out.push(`<g filter="url(#soft-shadow)">${asymPath(gx, gy, gw, gh, 16, 5, 16, 5, `fill="url(#emerald-header)" stroke="url(#gold-rail)" stroke-width="1.8"`)}</g>`);
          out.push(asymPath(gx + 6, gy + 6, gw - 12, gh - 12, 11, 3, 11, 3, `fill="none" stroke="#F6CF4E" stroke-width="1.4" stroke-dasharray="6 5"`));
          out.push(rect(gx + 24, gy + 12, gw - 48, 28, 14, `fill="#FFFFFF"`));
        });
        const btnY = y + 336, btnH = 40, bw = (w - 60) / 3;
        out.push(`<g filter="url(#soft-shadow)">${rect(x + 20, btnY, bw, btnH, 10, `fill="url(#blue-btn)"`)}</g>`);
        out.push(glassSheenSVG(x + 20, btnY, bw, btnH, 10, clipDefs, `sheen-${id}-b1`));
        out.push(`<g filter="url(#soft-shadow)">${rect(x + 30 + bw, btnY, bw, btnH, 10, `fill="url(#emerald-header)" stroke="url(#gold-rail)" stroke-width="2"`)}</g>`);
        out.push(glassSheenSVG(x + 30 + bw, btnY, bw, btnH, 10, clipDefs, `sheen-${id}-b2`));
        out.push(rect(x + 40 + bw * 2, btnY, bw, btnH, 10, `fill="#EBF0EE" stroke="#CFDAD5" stroke-width="1.5"`));
        break;
      }

      case 'ig-section-bar': {
        const bD = chamferRectD(x, y, w, h, 0, 16, 0, 12, 10);
        const clipId = `clip-${id}`;
        clipDefs.push(`<clipPath id="${clipId}"><path d="${bD}" /></clipPath>`);
        out.push(`<g filter="url(#soft-shadow)"><path d="${bD}" fill="url(#emerald-header)" stroke="url(#gold-rail)" stroke-width="2" /></g>`);
        const tab = polygon([[x, y], [x + 20, y], [x + 12, y + h], [x, y + h]], 'url(#ig-grad-v)', 1);
        const chevrons = [0, 1].map((ci) => {
          const cx0 = x + w - 44 + ci * 12;
          return `<polyline points="${fmt(cx0)},${fmt(y + 6)} ${fmt(cx0 + 8)},${fmt(y + h / 2)} ${fmt(cx0)},${fmt(y + h - 6)}" fill="none" stroke="#F6CF4E" stroke-opacity="0.28" stroke-width="2" />`;
        }).join('');
        out.push(`<g clip-path="url(#${clipId})">${headerSheenSVG(x, y, w, h)}${tab}${chevrons}</g>`);
        break;
      }

      case 'ig-major-post': {
        const isRpl = id === 'p2-major-rpl';
        const ph = slot.inner.photo;
        const photoKey = isRpl ? 'p2MajorRpl' : id === 'p2-major-tbsm' ? 'p2MajorTbsm' : null;
        if (isRpl) {
          const cD = chamferRectD(x, y, w, h, 0, 24, 0, 0, 18);
          const cid = `clip-${id}-card`;
          clipDefs.push(`<clipPath id="${cid}"><path d="${cD}" /></clipPath>`);
          out.push(`<g filter="url(#card-shadow)"><path d="${cD}" fill="url(#rpl-card-grad)" stroke="#B8D9C8" stroke-width="2.5" /></g>`);
          out.push(`<g clip-path="url(#${cid})">${rect(x, y, w, 46, 0, `fill="#E3F4EC"`)}${rect(x, y, w, 4, 0, `fill="#157051"`)}</g>`);
          out.push(miniAvatarSVG(x + 28, y + 23, 13, p, logoDataUri, clipDefs, `logo-clip-${id}`));
          out.push(miniMenuDotsSVG(x + w - 34, y + 23, 2.5, p.igInk));
          const pD = chamferRectD(ph.x, ph.y, ph.w, ph.h, 0, 14, 0, 0, 10);
          if (photoKey && photoDataUris && photoDataUris[photoKey]) {
            out.push(coverPhotoPathSVG(ph.x, ph.y, ph.w, ph.h, pD, photoDataUris[photoKey], clipDefs, `photo-clip-${id}`, '#A8CFC0'));
          } else {
            out.push(emptyPhotoWellPathSVG(ph.x, ph.y, ph.w, ph.h, pD, p));
          }
          out.push(multiPhotoIconSVG(ph.x + ph.w - 30, ph.y + 10, 18, '#FFFFFF'));
          out.push(igActionBarSVG(x + 16, y + 232, w - 32, 0.88, p, false));
          out.push(chamferPath(x + 14, y + 258, 104, 34, 0, 10, 0, 0, 6, `fill="url(#emerald-header)" stroke="#6EE7B7" stroke-width="1.5"`));
          const dD = chamferRectD(x + 14, y + 300, w - 28, 64, 0, 0, 12, 0, 8);
          const dcid = `clip-${id}-desc`;
          clipDefs.push(`<clipPath id="${dcid}"><path d="${dD}" /></clipPath>`);
          out.push(`<path d="${dD}" fill="#E7F4EE" />`);
          out.push(`<g clip-path="url(#${dcid})">${rect(x + 14, y + 300, 4, 64, 0, `fill="#157051"`)}</g>`);
          out.push(`<path d="${dD}" fill="none" stroke="#B8D9C8" stroke-width="1.5" />`);
        } else {
          const cD = asymRectD(x, y, w, h, 22, 6, 22, 6);
          const cid = `clip-${id}-card`;
          clipDefs.push(`<clipPath id="${cid}"><path d="${cD}" /></clipPath>`);
          out.push(`<g filter="url(#card-shadow)"><path d="${cD}" fill="url(#tbsm-card-grad)" stroke="#DFC782" stroke-width="2.5" /></g>`);
          out.push(`<g clip-path="url(#${cid})">${rect(x, y, w, 46, 0, `fill="#FBF2D6"`)}${rect(x, y, w, 4, 0, `fill="url(#gold-rail)"`)}</g>`);
          out.push(miniAvatarSVG(x + 28, y + 23, 13, p, logoDataUri, clipDefs, `logo-clip-${id}`));
          out.push(miniMenuDotsSVG(x + w - 34, y + 23, 2.5, p.igInk));
          const pD = asymRectD(ph.x, ph.y, ph.w, ph.h, 14, 4, 14, 4);
          if (photoKey && photoDataUris && photoDataUris[photoKey]) {
            out.push(coverPhotoPathSVG(ph.x, ph.y, ph.w, ph.h, pD, photoDataUris[photoKey], clipDefs, `photo-clip-${id}`, '#D8BC6C'));
          } else {
            out.push(emptyPhotoWellPathSVG(ph.x, ph.y, ph.w, ph.h, pD, p));
          }
          out.push(multiPhotoIconSVG(ph.x + ph.w - 30, ph.y + 10, 18, '#FFFFFF'));
          out.push(igActionBarSVG(x + 16, y + 232, w - 32, 0.88, p, false));
          out.push(asymPath(x + 14, y + 258, 104, 34, 10, 3, 10, 3, `fill="url(#emerald-header)" stroke="url(#gold-rail)" stroke-width="2"`));
          out.push(polygon([[x + 132, y + 266], [x + 140, y + 266], [x + 135, y + 284], [x + 127, y + 284]], '#EAB308', 0.65));
          out.push(polygon([[x + 146, y + 266], [x + 154, y + 266], [x + 149, y + 284], [x + 141, y + 284]], '#F6CF4E', 0.45));
          const dD = asymRectD(x + 14, y + 300, w - 28, 64, 12, 4, 12, 4);
          const dcid = `clip-${id}-desc`;
          clipDefs.push(`<clipPath id="${dcid}"><path d="${dD}" /></clipPath>`);
          out.push(`<path d="${dD}" fill="#F8F1DA" />`);
          out.push(`<g clip-path="url(#${dcid})">${rect(x + 14, y + 300, 4, 64, 0, `fill="url(#gold-rail-v)"`)}</g>`);
          out.push(`<path d="${dD}" fill="none" stroke="#DEC67E" stroke-width="1.5" />`);
        }
        break;
      }

      case 'ig-hero-window': {
        const clipId = `clip-${id}`;
        clipDefs.push(`<clipPath id="${clipId}">${rect(x, y, w, h, r, '')}</clipPath>`);
        clipDefs.push(`<radialGradient id="hero-win-spot" cx="${fmt(x + w / 2)}" cy="${fmt(y + 155)}" r="640" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#F6CF4E" stop-opacity="0.14" /><stop offset="100%" stop-color="#F6CF4E" stop-opacity="0" /></radialGradient>`);
        out.push(`<g filter="url(#hero-shadow)">${rect(x, y, w, h, r, `fill="url(#card-surface)"`)}</g>`);
        out.push(
          `<g clip-path="url(#${clipId})">${rect(x, y + 46, w, 240, 0, `fill="url(#hero-win-spot)"`)}${rect(x, y, w, 46, 0, `fill="url(#emerald-header)"`)}${headerSheenSVG(x, y, w, 46)}${rect(x, y + 46, w, 5, 0, `fill="url(#ig-grad)"`)}${rect(x, y + 216, w, h - 216, 0, `fill="url(#hero-tint)"`)}</g>`
        );
        out.push(rect(x, y, w, h, r, `fill="none" stroke="url(#gold-rail)" stroke-width="4.5"`));
        out.push(rect(x + 5, y + 5, w - 10, h - 10, Math.max(8, r - 5), `fill="none" stroke="#FFF1A8" stroke-opacity="0.45" stroke-width="1.2"`));
        out.push(cornerBracketsPath(x, y, w, h, 14, 22, '#EAB308', 2.2));
        out.push(`<path d="M ${fmt(x + 36)} ${fmt(y + 16)} L ${fmt(x + 28)} ${fmt(y + 23)} L ${fmt(x + 36)} ${fmt(y + 30)}" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`);
        out.push(miniMenuDotsSVG(x + w - 44, y + 23, 3, '#FFFFFF'));
        break;
      }

      case 'ig-avatar-ring':
        out.push(storyRingSVG(x + w / 2, y + h / 2, w / 2, 9, 9, !logoDataUri, true));
        if (logoDataUri) {
          out.push(circularLogoSVG(x + w / 2, y + h / 2 + 1, w / 2 - 11, (w / 2 - 9) * 1.74, clipDefs, `logo-clip-${id}`));
        }
        break;

      case 'ig-profile-info': {
        out.push(rect(x, y + 111, w, 1.5, 0, `fill="#DFE7E3"`));
        out.push(rect(x + 290, y + 119, 1.5, 30, 0, `fill="#DFE7E3"`));
        out.push(rect(x + 600, y + 119, 1.5, 30, 0, `fill="#DFE7E3"`));
        break;
      }

      case 'accreditation-badge': {
        const accD = chamferRectD(x, y, w, h, 14, 14, 14, 14, 0);
        const clipId = `clip-${id}`;
        clipDefs.push(`<clipPath id="${clipId}"><path d="${accD}" /></clipPath>`);
        out.push(`<g filter="url(#inner-shadow)"><path d="${accD}" fill="url(#acc-grad)" /></g>`);
        out.push(`<g clip-path="url(#${clipId})">${rect(x, y, w, 40, 0, `fill="url(#emerald-header)"`)}${headerSheenSVG(x, y, w, 40)}${rect(x, y + 40, w, 5, 0, `fill="url(#gold-rail)"`)}</g>`);
        out.push(`<path d="${accD}" fill="none" stroke="url(#gold-rail)" stroke-width="3.5" />`);
        out.push(chamferPath(x + 5, y + 5, w - 10, h - 10, 11, 11, 11, 11, 0, `fill="none" stroke="#C48F0A" stroke-opacity="0.35" stroke-width="1"`));
        out.push(sunburstRaysSVG(x + w / 2, y + 98, 34, 60, 16, '#C48F0A', 0.16));
        out.push(`<circle cx="${fmt(x + w / 2)}" cy="${fmt(y + 98)}" r="46" fill="none" stroke="#C48F0A" stroke-opacity="0.24" stroke-width="2" />`);
        out.push(`<circle cx="${fmt(x + w / 2)}" cy="${fmt(y + 98)}" r="52" fill="none" stroke="#0A3E2D" stroke-opacity="0.16" stroke-width="2" stroke-dasharray="4 4" />`);
        break;
      }

      case 'ig-tabs-bar':
        out.push(rect(x, y + 2, w, 1.5, 0, `fill="#D6DFDA"`));
        out.push(rect(x + w / 2 - 90, y + 1, 180, 4, 0, `fill="${p.bgPrimary}"`));
        out.push(gridIconSVG(x + w / 2 - 64, y + 10, 14, p.bgPrimary));
        out.push(reelsIconSVG(x + w / 2 + 236, y + 9, 15, p.igMuted));
        break;

      case 'beasiswa-box': {
        const bD = chamferRectD(x, y, w, h, 0, 24, 0, 0, 16);
        const clipId = `clip-${id}`;
        clipDefs.push(`<clipPath id="${clipId}"><path d="${bD}" /></clipPath>`);
        out.push(`<g filter="url(#inner-shadow)"><path d="${bD}" fill="url(#bea-card-grad)" stroke="#D8C27E" stroke-width="2.2" /></g>`);
        out.push(`<g clip-path="url(#${clipId})">${rect(x, y, w, 56, 0, `fill="url(#emerald-header)"`)}${headerSheenSVG(x, y, w, 56)}${rect(x, y + 56, w, 6.5, 0, `fill="url(#gold-rail)"`)}</g>`);
        out.push(gradCapWatermarkSVG(x + w - 58, y + 112, 52, '#0A3E2D', 0.08));
        out.push(asymPath(x + 16, y + 166, w - 32, 156, 18, 5, 18, 5, `fill="url(#emerald-inset)" stroke="url(#gold-rail)" stroke-width="2.2"`));
        out.push(scallopedBadgeSVG(x + 48, y + 191, 17, 13.5, 12, 'url(#gold-rail)'));
        break;
      }

      case 'fasilitas-box': {
        const clipId = `clip-${id}`;
        clipDefs.push(`<clipPath id="${clipId}">${rect(x, y, w, h, 18, '')}</clipPath>`);
        out.push(`<g filter="url(#inner-shadow)">${rect(x, y, w, h, 18, `fill="url(#fas-card-grad)" stroke="#BBD3C7" stroke-width="2.2"`)}</g>`);
        out.push(`<g clip-path="url(#${clipId})">${rect(x, y, w, 56, 0, `fill="url(#fas-header-grad)"`)}${headerSheenSVG(x, y, w, 56)}${rect(x, y + 56, w, 6.5, 0, `fill="url(#gold-rail)"`)}</g>`);
        out.push(rect(x + 16, y + 74, w - 32, h - 90, 12, `fill="#ECF4F0" stroke="#C2D9CD" stroke-width="1.6"`));
        for (let zi = 0; zi < 6; zi++) {
          out.push(rect(x + 22, y + 91 + zi * 38, w - 44, 28, 7, `fill="${zi % 2 === 0 ? '#E2F2EA' : '#F4FAF7'}"`));
        }
        out.push(rect(x + 222, y + 84, 1.5, h - 110, 0, `fill="#C5DCD0"`));
        break;
      }

      case 'kegiatan-box': {
        const kD = asymRectD(x, y, w, h, 22, 6, 22, 6);
        const clipId = `clip-${id}`;
        const kinD = asymRectD(x + 16, y + 74, w - 32, h - 90, 16, 5, 16, 5);
        const kincid = `clip-${id}-in`;
        clipDefs.push(`<clipPath id="${clipId}"><path d="${kD}" /></clipPath>`);
        clipDefs.push(`<clipPath id="${kincid}"><path d="${kinD}" /></clipPath>`);
        out.push(`<g filter="url(#inner-shadow)"><path d="${kD}" fill="url(#keg-card-grad)" stroke="#BBD3C7" stroke-width="2.2" /></g>`);
        out.push(`<g clip-path="url(#${clipId})">${rect(x, y, w, 56, 0, `fill="url(#emerald-header)"`)}${headerSheenSVG(x, y, w, 56)}${rect(x, y + 56, w, 6.5, 0, `fill="url(#gold-rail)"`)}</g>`);
        out.push(`<path d="${kinD}" fill="#ECF5F0" />`);
        out.push(`<g clip-path="url(#${kincid})">${rect(x + 16, y + 74, 5, h - 90, 0, `fill="url(#gold-rail-v)"`)}</g>`);
        out.push(`<path d="${kinD}" fill="none" stroke="#C2D9CD" stroke-width="1.6" />`);
        for (let ri = 0; ri < 8; ri++) {
          out.push(rect(x + 34, y + 106 + ri * 26.5, w - 62, 1, 0, `fill="#D4E4DC"`));
        }
        break;
      }

      case 'action-strip': {
        const asD = chamferRectD(x, y, w, h, 0, 0, 18, 18, 18);
        const clipId = `clip-${id}`;
        clipDefs.push(`<clipPath id="${clipId}"><path d="${asD}" /></clipPath>`);
        out.push(`<g filter="url(#inner-shadow)"><path d="${asD}" fill="url(#action-grad)" /></g>`);
        const beams = [
          polygon([[x + 180, y], [x + 340, y], [x + 210, y + h], [x + 50, y + h]], '#F6CF4E', 0.06),
          polygon([[x + 680, y], [x + 860, y], [x + 730, y + h], [x + 550, y + h]], '#34D399', 0.07),
          polygon([[x + 1120, y], [x + 1290, y], [x + 1160, y + h], [x + 990, y + h]], '#F6CF4E', 0.06),
        ].join('');
        out.push(`<g clip-path="url(#${clipId})">${beams}${rect(x, y, w, 7, 0, `fill="url(#ig-grad)"`)}${headerSheenSVG(x, y + 7, w, h * 0.4)}</g>`);
        out.push(`<path d="${asD}" fill="none" stroke="url(#gold-rail)" stroke-width="2.5" />`);
        break;
      }

      case 'info-callout':
        out.push(`<path d="M ${fmt(x + 4)} ${fmt(y + 74)} L ${fmt(x + w - 8)} ${fmt(y + 74)} M ${fmt(x + w - 20)} ${fmt(y + 64)} L ${fmt(x + w - 6)} ${fmt(y + 74)} L ${fmt(x + w - 20)} ${fmt(y + 84)}" fill="none" stroke="${p.goldBright}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />`);
        break;

      case 'logo-rect':
        out.push(`<g filter="url(#soft-shadow)">${rect(x, y, w, h, r, `fill="#FFFFFF" stroke="url(#gold-rail)" stroke-width="2.5"`)}</g>`);
        if (id === 'p3-smk-bisa' && photoDataUris && photoDataUris.p3SmkBisa) {
          out.push(`<image href="${photoDataUris.p3SmkBisa}" x="${fmt(x + 12)}" y="${fmt(y + 10)}" width="${fmt(w - 24)}" height="${fmt(h - 20)}" preserveAspectRatio="xMidYMid meet" />`);
        } else {
          out.push(rect(x + 12, y + 12, w - 24, h - 24, 8, `fill="none" stroke="#C8DDD2" stroke-width="1.8" stroke-dasharray="8 6"`));
        }
        break;

      case 'ig-qr-nametag': {
        const qrD = chamferRectD(x, y, w, h, 0, 0, 18, 0, 14);
        const clipId = `clip-${id}`;
        clipDefs.push(`<clipPath id="${clipId}"><path d="${qrD}" /></clipPath>`);
        out.push(`<g filter="url(#soft-shadow)"><path d="${qrD}" fill="#FFFFFF" stroke="#D8C37D" stroke-width="2.5" /></g>`);
        out.push(`<g clip-path="url(#${clipId})">${rect(x, y, w, 36, 0, `fill="url(#ig-grad-diag)"`)}${rect(x, y, w, 18, 0, `fill="url(#glass-sheen)"`)}</g>`);
        const qs = 172, qx = x + (w - qs) / 2, qy = y + 44;
        out.push(cornerBracketsPath(qx, qy, qs, qs, 8, 26, p.bgPrimary, 4));
        if (id === 'p3-qr' && photoDataUris && photoDataUris.p3Qr) {
          out.push(`<image href="${photoDataUris.p3Qr}" x="${fmt(qx + 14)}" y="${fmt(qy + 14)}" width="${fmt(qs - 28)}" height="${fmt(qs - 28)}" preserveAspectRatio="xMidYMid meet" image-rendering="pixelated" />`);
        } else {
          out.push(rect(qx + 22, qy + 22, qs - 44, qs - 44, 6, `fill="none" stroke="#C8DDD2" stroke-width="1.8" stroke-dasharray="7 7"`));
        }
        break;
      }

      case 'contact-title':
        out.push(`<g filter="url(#soft-shadow)">${rect(x, y, w, h, r, `fill="url(#gold-rail)"`)}</g>`);
        out.push(glassSheenSVG(x, y, w, h, r, clipDefs, `sheen-${id}`));
        break;

      case 'contact-card': {
        const isIgCard = id === 'p3-contact-6';
        const cD = asymRectD(x, y, w, h, 16, 5, 16, 5);
        const ccid = `clip-${id}`;
        clipDefs.push(`<clipPath id="${ccid}"><path d="${cD}" /></clipPath>`);
        out.push(`<g filter="url(#soft-shadow)"><path d="${cD}" fill="url(#${isIgCard ? 'contact-ig-grad' : 'contact-wa-grad'})" /></g>`);
        out.push(`<g clip-path="url(#${ccid})">${rect(x + w - 4.5, y, 4.5, h, 0, `fill="${isIgCard ? 'url(#ig-grad-v)' : '#157051'}"`)}</g>`);
        out.push(`<path d="${cD}" fill="none" stroke="${isIgCard ? '#E6C2D4' : '#C5DCD0'}" stroke-width="1.6" />`);
        break;
      }

      case 'p3-cta-bar': {
        const cx0 = x + 384, cy0 = y, cw = 640, ch = 46, cr = 23;
        const midY = cy0 + ch / 2;
        // Flanking metallic gold ornamental rails & diamonds
        out.push(rect(x + 14, midY - 1, cx0 - 30 - (x + 14), 2, 0, `fill="url(#gold-rail)" opacity="0.72"`));
        out.push(rect(cx0 + cw + 30, midY - 1, x + w - 14 - (cx0 + cw + 30), 2, 0, `fill="url(#gold-rail)" opacity="0.72"`));
        out.push(polygon([[cx0 - 20, midY - 5.5], [cx0 - 14.5, midY], [cx0 - 20, midY + 5.5], [cx0 - 25.5, midY]], 'url(#gold-rail)', 1));
        out.push(polygon([[cx0 + cw + 20, midY - 5.5], [cx0 + cw + 25.5, midY], [cx0 + cw + 20, midY + 5.5], [cx0 + cw + 14.5, midY]], 'url(#gold-rail)', 1));

        // Centered grand split-ribbon CTA pill
        const ctid = `clip-${id}-cta`;
        clipDefs.push(`<clipPath id="${ctid}">${rect(cx0, cy0, cw, ch, cr, '')}</clipPath>`);
        out.push(`<g filter="url(#soft-shadow)">${rect(cx0, cy0, cw, ch, cr, `fill="url(#cta-right-grad)"`)}</g>`);
        const leftPoly = polygon([[cx0, cy0], [cx0 + 332, cy0], [cx0 + 314, cy0 + ch], [cx0, cy0 + ch]], 'url(#cta-left-grad)', 1);
        const seamPoly = polygon([[cx0 + 330, cy0], [cx0 + 336, cy0], [cx0 + 318, cy0 + ch], [cx0 + 312, cy0 + ch]], 'url(#gold-rail)', 1);
        out.push(`<g clip-path="url(#${ctid})">${leftPoly}${seamPoly}${rect(cx0, cy0, cw, 23, 0, `fill="url(#glass-sheen)"`)}</g>`);
        out.push(rect(cx0, cy0, cw, ch, cr, `fill="none" stroke="url(#gold-rail)" stroke-width="2.5"`));
        // Left gold arrow-circle CTA icon
        out.push(`<circle cx="${fmt(cx0 + 28)}" cy="${fmt(midY)}" r="12.5" fill="url(#cta-icon-grad)" />`);
        out.push(`<path d="M ${fmt(cx0 + 25.5)} ${fmt(cy0 + 17.8)} L ${fmt(cx0 + 31.8)} ${fmt(midY)} L ${fmt(cx0 + 25.5)} ${fmt(cy0 + 28.2)}" fill="none" stroke="#06281D" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />`);
        // Right crimson live-urgency dot
        out.push(`<circle cx="${fmt(cx0 + 349)}" cy="${fmt(midY)}" r="8.2" fill="#DC2626" fill-opacity="0.22" />`);
        out.push(`<circle cx="${fmt(cx0 + 349)}" cy="${fmt(midY)}" r="4.6" fill="#DC2626" />`);
        break;
      }

      case 'ig-explore-card': {
        const exD = chamferRectD(x, y, w, h, 0, 24, 0, 0, 18);
        const excid = `clip-${id}-top`;
        clipDefs.push(`<clipPath id="${excid}"><path d="${exD}" /></clipPath>`);
        out.push(`<g filter="url(#card-shadow)"><path d="${exD}" fill="url(#card-surface)" stroke="#C7DBD1" stroke-width="2.5" /></g>`);
        out.push(`<g clip-path="url(#${excid})">${rect(x, y, w, 44, 0, `fill="#EBF6F0"`)}${rect(x, y + 43, w, 2, 0, `fill="url(#gold-rail)"`)}</g>`);
        out.push(gridIconSVG(x + 20, y + 17, 16, p.bgPrimary));

        const lx = x + 14, ly = y + 54, lw = w - 28, lh = 152;
        const lD = chamferRectD(lx, ly, lw, lh, 0, 18, 0, 0, 10);
        const c0 = `clip-${id}-0`;
        clipDefs.push(`<clipPath id="${c0}"><path d="${lD}" /></clipPath>`);
        if (photoDataUris && photoDataUris.p4Lapangan) {
          out.push(`<g clip-path="url(#${c0})"><image href="${photoDataUris.p4Lapangan}" x="${fmt(lx)}" y="${fmt(ly)}" width="${fmt(lw)}" height="${fmt(lh - 26)}" preserveAspectRatio="xMidYMid slice" /></g>`);
        } else {
          out.push(emptyPhotoWellPathSVG(lx, ly, lw, lh, lD, p));
        }
        out.push(multiPhotoIconSVG(lx + lw - 32, ly + 10, 19, '#FFFFFF'));
        out.push(`<g clip-path="url(#${c0})">${rect(lx, ly + lh - 28, lw, 28, 0, `fill="url(#emerald-header)"`)}${rect(lx, ly + lh - 28, lw, 3.5, 0, `fill="url(#gold-rail)"`)}</g>`);
        out.push(`<path d="${lD}" fill="none" stroke="#B8D4C5" stroke-width="1.6" />`);

        const sw = (w - 42) / 2, sy = y + 216, sh = 128;
        for (let i = 0; i < 2; i++) {
          const sx = x + 14 + i * (sw + 14);
          const sD = asymRectD(sx, sy, sw, sh, 16, 5, 16, 5);
          const ci = `clip-${id}-${i + 1}`;
          clipDefs.push(`<clipPath id="${ci}"><path d="${sD}" /></clipPath>`);
          const fUri = photoDataUris && photoDataUris[i === 0 ? 'p4LabRpl' : 'p4LabTbsm'];
          if (fUri) {
            out.push(`<g clip-path="url(#${ci})"><image href="${fUri}" x="${fmt(sx)}" y="${fmt(sy)}" width="${fmt(sw)}" height="${fmt(sh - 26)}" preserveAspectRatio="xMidYMid slice" /></g>`);
          } else {
            out.push(emptyPhotoWellPathSVG(sx, sy, sw, sh, sD, p));
          }
          out.push(multiPhotoIconSVG(sx + sw - 30, sy + 10, 17, '#FFFFFF'));
          out.push(`<g clip-path="url(#${ci})">${rect(sx, sy + sh - 26, sw, 26, 0, `fill="url(#emerald-header)"`)}${rect(sx, sy + sh - 26, sw, 3, 0, `fill="url(#gold-rail)"`)}</g>`);
          out.push(`<path d="${sD}" fill="none" stroke="#B8D4C5" stroke-width="1.6" />`);
        }
        break;
      }

      case 'ig-grid-card': {
        const gD = asymRectD(x, y, w, h, 22, 6, 22, 6);
        const gcid = `clip-${id}-top`;
        clipDefs.push(`<clipPath id="${gcid}"><path d="${gD}" /></clipPath>`);
        out.push(`<g filter="url(#card-shadow)"><path d="${gD}" fill="url(#card-surface)" stroke="#C7DBD1" stroke-width="2.5" /></g>`);
        out.push(`<g clip-path="url(#${gcid})">${rect(x, y, w, 44, 0, `fill="#F6FAF8"`)}</g>`);
        out.push(gridIconSVG(x + 20, y + 17, 16, p.bgPrimary));
        out.push(rect(x + 14, y + 44, w - 28, 1.5, 0, `fill="#DFEAE4"`));

        // Soft mint frosted tray behind 9 Story Highlights rings
        out.push(rect(x + 10, y + 49, w - 20, 68, 12, `fill="#EAF5EF" stroke="#CDE0D6" stroke-width="1.2"`));

        // 9-logo Instagram Story Highlights strip
        for (let i = 0; i < 9; i++) {
          const cx = x + 44 + i * 79;
          const cy = y + 83;
          const lUri = photoDataUris && photoDataUris['p4EkskulLogo' + (i + 1)];
          out.push(storyRingSVG(cx, cy, 30, 3.6, 3, !lUri, false));
          if (lUri) {
            out.push(`<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="26.4" fill="#FFFFFF" />`);
            clipDefs.push(`<clipPath id="eklogo-clip-${id}-${i + 1}"><circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="25.6" /></clipPath>`);
            out.push(`<g clip-path="url(#eklogo-clip-${id}-${i + 1})"><image href="${lUri}" x="${fmt(cx - 25.5)}" y="${fmt(cy - 25.5)}" width="51" height="51" preserveAspectRatio="xMidYMid meet" /></g>`);
          }
        }
        out.push(rect(x + 14, y + 122, w - 28, 1, 0, `fill="#E5EEE9"`));

        for (let i = 0; i < 2; i++) {
          const sx = x + 14 + i * 352;
          const uri = photoDataUris && photoDataUris['p4Ekskul' + (i + 1)];
          const r1D = asymRectD(sx, y + 129, 340, 138, 16, 5, 16, 5);
          if (uri) {
            out.push(coverPhotoPathSVG(sx, y + 129, 340, 138, r1D, uri, clipDefs, `photo-clip-${id}-${i + 1}`, '#B8D4C5'));
          } else {
            out.push(emptyPhotoWellPathSVG(sx, y + 129, 340, 138, r1D, p));
          }
          out.push(reelsIconSVG(sx + 340 - 26, y + 138, 16, '#FFFFFF'));
        }

        for (let i = 0; i < 3; i++) {
          const tx = x + 14 + i * 234;
          const uri = photoDataUris && photoDataUris['p4Ekskul' + (i + 3)];
          const r2D = chamferRectD(tx, y + 275, 224, 92, 0, 12, 0, 0, 8);
          if (uri) {
            out.push(coverPhotoPathSVG(tx, y + 275, 224, 92, r2D, uri, clipDefs, `photo-clip-${id}-${i + 3}`, '#B8D4C5'));
          } else {
            out.push(emptyPhotoWellPathSVG(tx, y + 275, 224, 92, r2D, p));
          }
          out.push(multiPhotoIconSVG(tx + 224 - 23, y + 282, 13, '#FFFFFF'));
        }

        for (let i = 0; i < 2; i++) {
          const tx = x + 14 + i * 234;
          const uri = photoDataUris && photoDataUris['p4Ekskul' + (i + 6)];
          const r3D = chamferRectD(tx, y + 375, 224, 90, 0, 12, 0, 0, 8);
          if (uri) {
            out.push(coverPhotoPathSVG(tx, y + 375, 224, 90, r3D, uri, clipDefs, `photo-clip-${id}-${i + 6}`, '#B8D4C5'));
          } else {
            out.push(emptyPhotoWellPathSVG(tx, y + 375, 224, 90, r3D, p));
          }
          out.push(multiPhotoIconSVG(tx + 224 - 23, y + 382, 13, '#FFFFFF'));
        }
        {
          const cx = x + 482, cy = y + 375, cw = 224, ch = 90;
          const smD = chamferRectD(cx, cy, cw, ch, 14, 0, 14, 0, 8);
          const cid = `clip-${id}-summary`;
          clipDefs.push(`<clipPath id="${cid}"><path d="${smD}" /></clipPath>`);
          out.push(`<path d="${smD}" fill="url(#emerald-header)" />`);
          out.push(`<g clip-path="url(#${cid})">${headerSheenSVG(cx, cy, cw, ch)}${rect(cx, cy, cw, 4, 0, 'fill="url(#ig-grad)"')}</g>`);
          out.push(`<path d="${smD}" fill="none" stroke="url(#gold-rail)" stroke-width="2" />`);
        }
        break;
      }

      case 'ig-story-circle': {
        const m = /^p5-partner-(\d+)$/.exec(id);
        const pUri = m && photoDataUris && photoDataUris['p5Partner' + m[1]];
        out.push(`<circle cx="${fmt(x + w / 2)}" cy="${fmt(y + h / 2)}" r="${fmt(w / 2 + 4.5)}" fill="none" stroke="#F6CF4E" stroke-opacity="0.48" stroke-width="1.6" stroke-dasharray="5 4" />`);
        out.push(storyRingSVG(x + w / 2, y + h / 2, w / 2, 7, 7, !pUri, true));
        if (pUri) {
          const cx = x + w / 2;
          const cy = y + h / 2;
          const logoSize = (w / 2 - 7) * 1.94;
          out.push(`<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(w / 2 - 7)}" fill="#FFFFFF" />`);
          clipDefs.push(`<clipPath id="photo-clip-${id}"><circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(w / 2 - 8)}" /></clipPath>`);
          out.push(`<g clip-path="url(#photo-clip-${id})"><image href="${pUri}" x="${fmt(cx - logoSize / 2)}" y="${fmt(cy - logoSize / 2)}" width="${fmt(logoSize)}" height="${fmt(logoSize)}" preserveAspectRatio="xMidYMid meet" /></g>`);
        }
        break;
      }

      case 'ig-award-post': {
        const awD = chamferRectD(x, y, w, h, 0, 20, 0, 0, 14);
        const awcid = `clip-${id}-top`;
        clipDefs.push(`<clipPath id="${awcid}"><path d="${awD}" /></clipPath>`);
        out.push(`<g filter="url(#card-shadow)"><path d="${awD}" fill="url(#award-card-grad)" stroke="#DFC884" stroke-width="2.2" /></g>`);
        out.push(`<g clip-path="url(#${awcid})">${rect(x, y, w, 4, 0, `fill="url(#gold-rail)"`)}</g>`);
        out.push(miniAvatarSVG(x + 24, y + 17, 10, p, logoDataUri, clipDefs, `logo-clip-${id}`));
        out.push(miniMenuDotsSVG(x + w - 30, y + 17, 2.2, p.igInk));
        const m = /^p5-award-(\d+)$/.exec(id);
        const aUri = m && photoDataUris && photoDataUris['p5Award' + m[1]];
        const apD = chamferRectD(x + 10, y + 32, w - 20, 158, 0, 14, 0, 0, 8);
        if (aUri) {
          out.push(coverPhotoPathSVG(x + 10, y + 32, w - 20, 158, apD, aUri, clipDefs, `photo-clip-${id}`, '#D7BE75'));
        } else {
          out.push(emptyPhotoWellPathSVG(x + 10, y + 32, w - 20, 158, apD, p));
        }
        out.push(igActionBarSVG(x + 12, y + 202, w - 24, 0.72, p, false));
        out.push(rect(x + 12, y + 212, w - 24, 1, 0, `fill="#E8DEC0"`));
        out.push(rect(x + 24, y + 215, w - 48, 21, 10.5, `fill="#0B4633" stroke="#EAB308" stroke-width="1.4"`));
        break;
      }

      case 'ig-alumni-card': {
        const alD = chamferRectD(x, y, w, h, 0, 18, 0, 14, 12);
        const clipId = `clip-${id}`;
        clipDefs.push(`<clipPath id="${clipId}"><path d="${alD}" /></clipPath>`);
        out.push(`<g filter="url(#soft-shadow)"><path d="${alD}" fill="url(#alumni-grad)" stroke="url(#gold-rail)" stroke-width="2.2" /></g>`);
        out.push(`<g clip-path="url(#${clipId})">${rect(x, y, w, 26, 0, `fill="url(#emerald-header)"`)}${headerSheenSVG(x, y, w, 26)}${rect(x, y + 26, w, 3, 0, `fill="url(#gold-rail)"`)}</g>`);
        for (let ai = 0; ai < 4; ai++) {
          const col = ai % 2;
          const row = Math.floor(ai / 2);
          const px = x + 12 + col * 400;
          const py = y + 33 + row * 41;
          const plD = asymRectD(px, py, 388, 36, 10, 4, 10, 4);
          const pcid = `clip-${id}-pl-${ai}`;
          clipDefs.push(`<clipPath id="${pcid}"><path d="${plD}" /></clipPath>`);
          out.push(`<path d="${plD}" fill="#FFFFFF" fill-opacity="0.72" />`);
          out.push(`<g clip-path="url(#${pcid})">${rect(px, py, 3.5, 36, 0, `fill="#0B4633"`)}</g>`);
          out.push(`<path d="${plD}" fill="none" stroke="#DFC87C" stroke-width="1.2" />`);
        }
        break;
      }

      case 'ig-kegiatan-grid': {
        const kgD = chamferRectD(x, y, w, h, 18, 0, 18, 0, 12);
        const kgcid = `clip-${id}-top`;
        clipDefs.push(`<clipPath id="${kgcid}"><path d="${kgD}" /></clipPath>`);
        out.push(`<g filter="url(#card-shadow)"><path d="${kgD}" fill="url(#keg-deck-grad)" stroke="#9FC5B3" stroke-width="2.2" /></g>`);
        out.push(`<g clip-path="url(#${kgcid})">${rect(x, y, w, 3.5, 0, `fill="url(#gold-rail)"`)}</g>`);
        for (let idx = 0; idx < 8; idx++) {
          const row = Math.floor(idx / 4);
          const col = idx % 4;
          const tx = x + 10 + col * 200;
          const ty = y + 9 + row * 86;
          const tw = 192;
          const th = 80;
          const tD = asymRectD(tx, ty, tw, th, 11, 3, 11, 3);
          const kUri = photoDataUris && photoDataUris['p5Kegiatan' + (idx + 1)];
          if (kUri) {
            out.push(coverPhotoPathSVG(tx, ty, tw, th, tD, kUri, clipDefs, `photo-clip-${id}-${idx + 1}`, '#9EC3B1'));
          } else {
            out.push(emptyPhotoWellPathSVG(tx, ty, tw, th, tD, p));
          }
          out.push(multiPhotoIconSVG(tx + tw - 21, ty + 7, 13, '#FFFFFF'));
        }
        break;
      }

      case 'ig-feed-thumb':
        out.push(floatingCardSVG(x, y, w, h, r, '#DDE6E1', 2.2));
        out.push(emptyPhotoWellSVG(x + 8, y + 8, w - 16, h - 16, 10, p, 0));
        out.push(multiPhotoIconSVG(x + w - 36, y + 18, 18, '#FFFFFF'));
        break;

      default:
        break;
    }

    if (showText && copy) {
      const txt = renderSlotTextSVG(slot, p, copy);
      if (txt) out.push(txt);
    }

    return out.join('\n    ');
  }

  function renderSlotTextSVG(slot, p, copy) {
    const { id, x, y, w, h } = slot;
    const t = [];

    switch (id) {
      case 'p1-kicker':
        t.push(textEl(copy.p1Kicker, x + w / 2, y + 30, { size: 19, weight: 900, color: p.white, align: 'center' }));
        break;
      case 'p1-handle-chip':
        t.push(textEl(copy.p3Handle, x + 52, y + 30, { size: 18, weight: 800, color: p.igInk }));
        break;
      case 'p1-spmb-title':
        t.push(textEl(copy.p1MainTitle, x + 49, y + 95, { size: 94, weight: 900, color: '#EAB308' }).replace('fill="#EAB308"', 'fill="#EAB308" opacity="0.5"'));
        t.push(textEl(copy.p1MainTitle, x + 46, y + 92, { size: 94, weight: 900, color: 'url(#spmb-text-grad)' }));
        t.push(rect(x + 382, y + 24, 6, 74, 3, `fill="url(#gold-rail-v)"`));
        t.push(textEl(copy.p1MainSub1, x + 408, y + 54, { size: 27, weight: 900, color: p.goldDeep }));
        t.push(textEl(copy.p1MainSub2, x + 408, y + 89, { size: 31, weight: 900, color: p.bgLight }));
        t.push(textEl(copy.p1SchoolTag, x + w / 2, y + h - 13, { size: 18.5, weight: 800, color: p.goldBright, align: 'center' }));
        break;
      case 'p1-feed-post':
        t.push(textEl(copy.p3Handle, x + 54, y + 22, { size: 15, weight: 800, color: p.igInk }));
        t.push(verifiedBadgeSVG(x + 168, y + 17, 7.5, p));
        t.push(textEl(copy.p1Location, x + 54, y + 39, { size: 12.5, weight: 600, color: p.igMuted }));
        t.push(textEl('1 / 3', x + w - 46, y + 82, { size: 12.5, weight: 700, color: p.white, align: 'center' }));
        t.push(textEl(copy.p1ChampionsLabel, x + w / 2, y + 331, { size: 20, weight: 900, italic: true, color: p.bgPrimary, align: 'center' }));
        t.push(textEl(copy.p3Handle, x + 20, y + 414, { size: 14, weight: 800, color: p.igInk }));
        t.push(textEl(copy.p1Hashtags, x + 132, y + 414, { size: 14, weight: 700, color: p.igBlue }));
        break;
      case 'p1-reel-1':
      case 'p1-reel-2':
      case 'p1-reel-3':
      case 'p1-reel-4': {
        const idx = Number(id.split('-').pop()) - 1;
        const tag = (copy.p1ReelTags || [])[idx] || '';
        t.push(textEl('MHC', x + 12, y + 157, { size: 11.5, weight: 800, color: p.igInk }));
        if (tag) {
          t.push(textEl(tag, x + 44, y + 157, { size: 11.5, weight: 700, color: p.igBlue }));
        }
        break;
      }
      case 'p2-bio-card': {
        t.push(textEl(copy.p3Handle, x + 62, y + 43, { size: 14.5, weight: 800, color: p.igInk }));
        t.push(verifiedBadgeSVG(x + 174, y + 37, 8, p));
        t.push(textEl(copy.p2ReasonsTitle, x + w - 145, y + 43, { size: 13.5, weight: 800, color: p.goldBright, align: 'center' }));
        t.push(textEl(copy.p2VisiLabel || 'VISI', x + 34, y + 96, { size: 13.5, weight: 900, color: p.bgPrimary }));
        const visiLines = copy.p2VisiLines || [];
        if (visiLines[0]) t.push(textEl(visiLines[0], x + 82, y + 96, { size: 14, weight: 600, italic: true, color: '#2E4A40' }));
        if (visiLines[1]) t.push(textEl(visiLines[1], x + 34, y + 118, { size: 14, weight: 600, italic: true, color: '#2E4A40' }));
        t.push(textEl(copy.p2SyaratTitle || 'SYARAT PENDAFTARAN', x + 34, y + 164, { size: 14.5, weight: 900, color: p.goldBright }));
        (copy.p2SyaratList || []).slice(0, 6).forEach((item, idx) => {
          const ly = y + 195 + idx * 23;
          t.push(checkBadgeSVG(x + 36, ly - 4, 5.5, p.bgLight, p.white));
          t.push(textEl(item, x + 49, ly, { size: 13.6, weight: 700, color: '#102F25' }));
        });
        [
          { gy: y + 144, label: copy.p2Gelombang1Label || 'GELOMBANG 1', date: copy.p2Gelombang1Date || '' },
          { gy: y + 240, label: copy.p2Gelombang2Label || 'GELOMBANG 2', date: copy.p2Gelombang2Date || '' },
        ].forEach((gel) => {
          const gx = x + 430, gw = 270;
          t.push(textEl(gel.label, gx + gw / 2, gel.gy + 31, { size: 14.5, weight: 900, color: p.bgPrimary, align: 'center' }));
          t.push(textEl(gel.date, gx + gw / 2, gel.gy + 68, { size: 15.8, weight: 800, color: p.white, align: 'center' }));
        });
        const btnY = y + 336, bw = (w - 60) / 3;
        t.push(textEl('Follow', x + 20 + bw / 2, btnY + 26, { size: 16, weight: 800, color: p.white, align: 'center' }));
        t.push(textEl('Daftar SPMB', x + 30 + bw * 1.5, btnY + 26, { size: 16, weight: 800, color: p.goldBright, align: 'center' }));
        t.push(textEl('Kontak', x + 40 + bw * 2.5, btnY + 26, { size: 16, weight: 800, color: p.igInk, align: 'center' }));
        break;
      }
      case 'p2-majors-title':
        t.push(textEl(copy.p2MajorsTitle, x + 28, y + 30, { size: 21, weight: 900, color: p.white }));
        t.push(textEl(copy.p2MajorsTag, x + w - 22, y + 30, { size: 16, weight: 800, color: p.goldBright, align: 'right' }));
        break;
      case 'p2-major-rpl':
      case 'p2-major-tbsm': {
        const isRpl = id === 'p2-major-rpl';
        t.push(textEl(isRpl ? copy.p2RplHandle : copy.p2TbsmHandle, x + 48, y + 28, { size: 14, weight: 800, color: p.igInk }));
        t.push(verifiedBadgeSVG(x + (isRpl ? 124 : 138), y + 23, 6.5, p));
        t.push(textEl(isRpl ? copy.p2RplCode : copy.p2TbsmCode, x + 66, y + 281, { size: 19, weight: 900, color: p.goldBright, align: 'center' }));
        t.push(textEl(isRpl ? copy.p2RplName : copy.p2TbsmName, x + 26, y + 326, { size: 16.5, weight: 800, color: p.bgPrimary }));
        t.push(textEl(isRpl ? copy.p2RplDesc : copy.p2TbsmDesc, x + 26, y + 349, { size: 13.5, weight: 600, color: '#2E4A40' }));
        break;
      }
      case 'p3-window-frame':
        t.push(textEl('PROFIL RESMI SEKOLAH  •  ' + (copy.p3AcademicYear || 'TAHUN AJARAN 2027 / 2028'), x + w / 2, y + 29, { size: 16.5, weight: 800, color: p.goldBright, align: 'center' }));
        break;
      case 'p3-profile-info':
        t.push(textEl(copy.p3Handle, x + 2, y + 25, { size: 20, weight: 800, color: p.igInk }));
        t.push(verifiedBadgeSVG(x + 154, y + 18, 9, p));
        t.push(textEl(copy.p3SchoolName, x + 2, y + 69, { size: 38.5, weight: 900, color: p.bgDark }));
        t.push(textEl(copy.p3SchoolSub, x + 2, y + 98, { size: 18.5, weight: 800, color: p.bgLight }));
        t.push(textEl('349', x + 2, y + 145, { size: 25, weight: 900, color: p.bgPrimary }));
        t.push(textEl('Postingan', x + 56, y + 143, { size: 15, weight: 700, color: p.igMuted }));
        t.push(textEl('2.034', x + 318, y + 145, { size: 25, weight: 900, color: p.bgPrimary }));
        t.push(textEl('Followers', x + 394, y + 143, { size: 15, weight: 700, color: p.igMuted }));
        t.push(textEl(copy.p3AccGrade, x + 628, y + 145, { size: 25, weight: 900, color: p.goldDeep }));
        t.push(textEl('Terakreditasi', x + 658, y + 143, { size: 15, weight: 700, color: p.igMuted }));
        break;
      case 'p3-accreditation':
        t.push(textEl(copy.p3AccLabel, x + w / 2, y + 27, { size: 16.5, weight: 900, color: p.goldBright, align: 'center' }));
        t.push(textEl(copy.p3AccGrade, x + w / 2 + 3, y + 129, { size: 88, weight: 900, color: '#EAB308', align: 'center' }).replace('fill="#EAB308"', 'fill="#EAB308" opacity="0.48"'));
        t.push(textEl(copy.p3AccGrade, x + w / 2, y + 126, { size: 88, weight: 900, color: 'url(#spmb-text-grad)', align: 'center' }));
        break;
      case 'p3-tabs-bar':
        t.push(textEl('INFORMASI', x + w / 2 + 10, y + 22, { size: 12.5, weight: 800, color: p.bgPrimary, align: 'center' }));
        t.push(textEl('PROGRAM', x + w / 2 - 280, y + 22, { size: 12.5, weight: 700, color: p.igMuted, align: 'center' }));
        t.push(textEl('GALERI', x + w / 2 + 280, y + 22, { size: 12.5, weight: 700, color: p.igMuted, align: 'center' }));
        break;
      case 'p3-box-beasiswa':
        t.push(textEl(copy.p3BeasiswaTitle, x + w / 2, y + 38, { size: 25, weight: 900, color: p.white, align: 'center' }));
        (copy.p3BeasiswaList || []).slice(0, 3).forEach((item, idx) => {
          const ly = y + 91 + idx * 28;
          t.push(checkBadgeSVG(x + 44, ly - 6, 10, p.goldMain, p.bgDark));
          t.push(textEl(item, x + 64, ly, { size: 19, weight: 800, color: p.bgDark }));
        });
        t.push(textEl('%', x + 48, y + 198, { size: 21, weight: 900, color: p.bgDark, align: 'center' }));
        t.push(textEl(copy.p3DiscountTitle, x + 78, y + 198, { size: 19, weight: 900, color: p.goldBright }));
        (copy.p3DiscountList || []).slice(0, 5).forEach((item, idx) => {
          const ly = y + 226 + idx * 21.5;
          t.push(checkBadgeSVG(x + 38, ly - 5, 6.5, p.goldBright, p.bgDark));
          t.push(textEl(item, x + 53, ly, { size: 14.5, weight: 700, color: p.white }));
        });
        break;
      case 'p3-box-fasilitas':
        t.push(textEl(copy.p3FasilitasTitle, x + w / 2, y + 38, { size: 25, weight: 900, color: p.white, align: 'center' }));
        (copy.p3FasilitasCol1 || []).slice(0, 6).forEach((item, idx) => {
          const ly = y + 109 + idx * 38;
          t.push(checkBadgeSVG(x + 32, ly - 4, 7.2, p.bgLight, p.white));
          t.push(textEl(item, x + 45, ly, { size: 12.0, weight: 700, color: '#102F25' }));
        });
        (copy.p3FasilitasCol2 || []).slice(0, 6).forEach((item, idx) => {
          const ly = y + 109 + idx * 38;
          t.push(checkBadgeSVG(x + 236, ly - 4, 7.2, p.bgLight, p.white));
          t.push(textEl(item, x + 249, ly, { size: 12.0, weight: 700, color: '#102F25' }));
        });
        break;
      case 'p3-box-kegiatan':
        t.push(textEl(copy.p3KegiatanTitle, x + w / 2, y + 38, { size: 25, weight: 900, color: p.white, align: 'center' }));
        (copy.p3KegiatanList || []).slice(0, 9).forEach((item, idx) => {
          const ly = y + 98 + idx * 26.5;
          t.push(checkBadgeSVG(x + 40, ly - 5, 7.5, p.bgLight, p.white));
          t.push(textEl(item, x + 56, ly, { size: 14.5, weight: 700, color: '#102F25' }));
        });
        break;
      case 'p3-info-callout':
        t.push(textEl(copy.p3InfoLine1, x + 4, y + 26, { size: 20, weight: 800, italic: true, color: p.white }));
        t.push(textEl(copy.p3InfoLine2, x + 4, y + 52, { size: 20, weight: 800, italic: true, color: p.goldBright }));
        break;
      case 'p3-qr':
        t.push(textEl(copy.p3ScanLabel, x + w / 2, y + 25, { size: 18, weight: 900, color: p.white, align: 'center' }));
        break;
      case 'p3-contact-title':
        t.push(textEl(copy.p3ContactTitle, x + w / 2, y + 27, { size: 20, weight: 900, color: p.bgDark, align: 'center' }));
        break;
      case 'p3-contact-1':
      case 'p3-contact-2':
      case 'p3-contact-3':
      case 'p3-contact-4':
      case 'p3-contact-5':
      case 'p3-contact-6': {
        const idx = Number(id.split('-').pop()) - 1;
        const item = (copy.p3Contacts || [])[idx];
        if (!item) break;
        t.push(contactBadgeSVG(item.kind, x + 8, y + 7, 38, p));
        t.push(textEl(item.name, x + 56, y + 22, { size: item.kind === 'ig' ? 13.5 : 14.5, weight: 800, color: p.bgLight }));
        t.push(textEl(item.value, x + 56, y + 42, { size: item.kind === 'ig' ? 13.5 : 18.5, weight: 900, color: p.bgDark }));
        break;
      }
      case 'p3-cta-bar': {
        const cx0 = x + 384, cy0 = y;
        t.push(textEl(copy.p3CtaLeft || 'DAFTAR SEKARANG', cx0 + 180, cy0 + 29.5, { size: 18.5, weight: 900, color: p.white, align: 'center' }));
        t.push(textEl(copy.p3CtaRight || 'KUOTA TERBATAS!', cx0 + 492, cy0 + 29.5, { size: 17.5, weight: 900, color: '#B91C1C', align: 'center' }));
        break;
      }
      case 'p4-facilities-card': {
        t.push(textEl(copy.p4FacilitiesTitle, x + 44, y + 31, { size: 17, weight: 900, color: p.bgPrimary }));
        t.push(textEl(copy.p3Handle, x + w - 18, y + 30, { size: 12.5, weight: 700, color: p.igMuted, align: 'right' }));
        t.push(textEl(copy.p4LapanganCaption, x + w / 2, y + 198, { size: 15.5, weight: 800, color: p.goldBright, align: 'center' }));
        const sw = (w - 42) / 2;
        t.push(textEl(copy.p4LabRplCaption, x + 14 + sw / 2, y + 336, { size: 14.5, weight: 800, color: p.goldBright, align: 'center' }));
        t.push(textEl(copy.p4LabTbsmCaption, x + 28 + sw * 1.5, y + 336, { size: 14.5, weight: 800, color: p.goldBright, align: 'center' }));
        break;
      }
      case 'p4-ekskul-card':
        t.push(textEl(copy.p4EkskulTitle, x + 44, y + 31, { size: 17, weight: 900, color: p.bgPrimary }));
        t.push(textEl('REELS  •  POSTS', x + w - 18, y + 30, { size: 12.5, weight: 800, color: p.igMuted, align: 'right' }));
        t.push(textEl(copy.p4EkskulSummaryTitle || '9 EKSTRAKURIKULER', x + 594, y + 405, { size: 16.5, weight: 900, color: p.goldBright, align: 'center' }));
        t.push(textEl(copy.p4EkskulSummaryLine1 || 'Futsal • Volli • Pramuka • Paskibra • PMR', x + 594, y + 426, { size: 10.3, weight: 700, color: p.white, align: 'center' }));
        t.push(textEl(copy.p4EkskulSummaryLine2 || 'Katineung • VOSCH • RPL • IKRIMAZ', x + 594, y + 444, { size: 10.3, weight: 700, color: '#D2EDE0', align: 'center' }));
        break;
      case 'p5-partners-title':
        t.push(textEl(copy.p5PartnersTitle, x + 28, y + 26, { size: 19.5, weight: 900, color: p.white }));
        t.push(textEl(copy.p5PartnersTag, x + w - 22, y + 25, { size: 14, weight: 700, color: p.goldBright, align: 'right' }));
        break;
      case 'p5-awards-title':
        t.push(textEl(copy.p5AwardsTitle, x + 28, y + 26, { size: 19.5, weight: 900, color: p.white }));
        t.push(textEl('HALL OF FAME', x + w - 22, y + 25, { size: 14, weight: 800, color: p.goldBright, align: 'right' }));
        break;
      case 'p5-award-1':
      case 'p5-award-2':
      case 'p5-award-3': {
        const idx = Number(id.split('-').pop()) - 1;
        const item = (copy.p5Awards || [])[idx];
        if (!item) break;
        t.push(textEl('smkmhc_clk', x + 40, y + 21, { size: 11.5, weight: 800, color: p.igInk }));
        t.push(verifiedBadgeSVG(x + 115, y + 17, 5.2, p));
        t.push(textEl(item.rank, x + w / 2, y + 230.5, { size: 14, weight: 900, color: '#FEF08A', align: 'center' }));
        t.push(textEl(item.title, x + w / 2, y + 250, { size: 13, weight: 800, color: p.bgDark, align: 'center' }));
        t.push(textEl(item.level, x + w / 2, y + 266, { size: 11, weight: 600, color: p.igMuted, align: 'center' }));
        break;
      }
      case 'p5-alumni-card': {
        t.push(textEl(copy.p5AlumniTitle || 'ALUMNI & ATLET BERPRESTASI', x + 16, y + 18, { size: 13.5, weight: 900, color: p.white }));
        t.push(textEl(copy.p5AlumniTag || 'PRO FUTSAL & LIGA INDONESIA', x + w - 16, y + 18, { size: 12, weight: 800, color: p.goldBright, align: 'right' }));
        (copy.p5AlumniList || []).slice(0, 4).forEach((item, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const ax = x + 18 + col * 400;
          const ay = y + 48 + row * 40;
          t.push(`<circle cx="${fmt(ax + 4)}" cy="${fmt(ay - 4)}" r="3.5" fill="${p.bgPrimary}" />`);
          t.push(textEl(item.name, ax + 14, ay, { size: 12.5, weight: 900, color: p.bgDark }));
          t.push(textEl(item.desc, ax + 14, ay + 15, { size: 10.6, weight: 700, color: '#1E3D31' }));
        });
        break;
      }
      case 'p5-kegiatan-title':
        t.push(textEl(copy.p5KegiatanTitle, x + 28, y + 26, { size: 19.5, weight: 900, color: p.white }));
        t.push(textEl('LATEST POSTS', x + w - 22, y + 25, { size: 14, weight: 800, color: p.goldBright, align: 'right' }));
        break;
      default:
        break;
    }

    return t.filter(Boolean).join('\n    ');
  }

  function generateBannerSVG(spec, options) {
    const opts = options || {};
    const showText = opts.showText !== false;
    const copy = opts.copy || spec.defaultCopy;
    const logoDataUri = opts.logoDataUri || null;
    const photoDataUris = opts.photoDataUris || {};
    const p = spec.palette;
    const orn = spec.ornaments;
    const clipDefs = [];

    if (logoDataUri) {
      clipDefs.push(
        `<symbol id="school-logo-sym" viewBox="0 0 100 100"><image x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet" href="${logoDataUri}" /></symbol>`
      );
    }

    const panelGroups = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    for (const slot of spec.slots) {
      panelGroups[slot.panel].push(renderSlotSVG(slot, p, clipDefs, showText, copy, logoDataUri, photoDataUris));
    }

    const ornamentLines = [];
    for (const poly of orn.leftPolygons) ornamentLines.push(polygon(poly.points, poly.fill, poly.opacity));
    for (const poly of orn.centerPolygons || []) ornamentLines.push(polygon(poly.points, poly.fill, poly.opacity));
    for (const poly of orn.rightPolygons) ornamentLines.push(polygon(poly.points, poly.fill, poly.opacity));

    // Diagonal architectural prism beams
    const prismBeams = [
      { pts: [[0, 0], [260, 0], [60, 1000], [0, 1000]], fill: '#34D399', op: 0.10 },
      { pts: [[820, 0], [1050, 0], [870, 1000], [660, 1000]], fill: '#FFF4B8', op: 0.08 },
      { pts: [[1590, 0], [1810, 0], [1640, 1000], [1460, 1000]], fill: '#5EEAD4', op: 0.09 },
      { pts: [[3190, 0], [3410, 0], [3540, 1000], [3360, 1000]], fill: '#5EEAD4', op: 0.09 },
      { pts: [[3950, 0], [4180, 0], [4340, 1000], [4130, 1000]], fill: '#FFF4B8', op: 0.08 },
      { pts: [[4740, 0], [5000, 0], [5000, 1000], [4940, 1000]], fill: '#34D399', op: 0.10 },
    ];
    for (const b of prismBeams) ornamentLines.push(polygon(b.pts, b.fill, b.op));

    // Concentric orbital halo arcs behind Panel 3
    ornamentLines.push(`<circle cx="2500" cy="500" r="820" fill="none" stroke="#F6CF4E" stroke-opacity="0.12" stroke-width="2" />`);
    ornamentLines.push(`<circle cx="2500" cy="500" r="910" fill="none" stroke="#F6CF4E" stroke-opacity="0.12" stroke-width="2" stroke-dasharray="10 10" />`);

    // Sweeping twin Bezier energy wave ribbons with double parallel contour strokes
    ornamentLines.push(
      `<path d="M 0 740 C 950 560, 1700 910, 2500 760 C 3300 610, 4050 900, 5000 690 L 5000 940 C 4050 1020, 3250 770, 2500 890 C 1750 1010, 920 700, 0 910 Z" fill="url(#wave-1)" />`
    );
    ornamentLines.push(
      `<path d="M 0 740 C 950 560, 1700 910, 2500 760 C 3300 610, 4050 900, 5000 690" fill="none" stroke="#F6CF4E" stroke-opacity="0.42" stroke-width="2.6" />`
    );
    ornamentLines.push(
      `<path d="M 0 754 C 950 574, 1700 924, 2500 774 C 3300 624, 4050 914, 5000 704" fill="none" stroke="#A7F3D0" stroke-opacity="0.22" stroke-width="1.4" />`
    );
    ornamentLines.push(
      `<path d="M 0 150 C 1100 300, 1850 20, 2500 120 C 3150 220, 3900 10, 5000 170 L 5000 0 L 0 0 Z" fill="url(#wave-2)" />`
    );
    ornamentLines.push(
      `<path d="M 0 150 C 1100 300, 1850 20, 2500 120 C 3150 220, 3900 10, 5000 170" fill="none" stroke="#F6CF4E" stroke-opacity="0.38" stroke-width="2.2" />`
    );
    ornamentLines.push(
      `<path d="M 0 164 C 1100 314, 1850 34, 2500 134 C 3150 234, 3900 24, 5000 184" fill="none" stroke="#A7F3D0" stroke-opacity="0.20" stroke-width="1.4" />`
    );

    for (const line of orn.hairlines) {
      ornamentLines.push(`<line x1="${fmt(line.x1)}" y1="${fmt(line.y1)}" x2="${fmt(line.x2)}" y2="${fmt(line.y2)}" stroke="${line.stroke}" stroke-width="${fmt(line.width)}" stroke-opacity="${fmt(line.opacity)}" />`);
    }

    ornamentLines.push(cornerDotsSVG(16, 180, 4, 6, 11, 2.2, '#F6CF4E', 0.32));
    ornamentLines.push(cornerDotsSVG(16, 720, 4, 6, 11, 2.2, '#F6CF4E', 0.32));
    ornamentLines.push(cornerDotsSVG(4948, 180, 4, 6, 11, 2.2, '#F6CF4E', 0.32));
    ornamentLines.push(cornerDotsSVG(4948, 720, 4, 6, 11, 2.2, '#F6CF4E', 0.32));

    ornamentLines.push(bokehRingSVG(40, 68, 22, '#F6CF4E', 2.0, 0.22));
    ornamentLines.push(bokehRingSVG(46, 935, 26, '#F472B6', 2.0, 0.20));
    ornamentLines.push(bokehRingSVG(934, 118, 18, '#5EEAD4', 1.8, 0.20));
    ornamentLines.push(bokehRingSVG(934, 882, 20, '#F6CF4E', 1.8, 0.22));
    ornamentLines.push(bokehRingSVG(1727, 68, 16, '#F6CF4E', 1.8, 0.20));
    ornamentLines.push(bokehRingSVG(3273, 68, 16, '#F6CF4E', 1.8, 0.20));
    ornamentLines.push(bokehRingSVG(4066, 118, 18, '#5EEAD4', 1.8, 0.20));
    ornamentLines.push(bokehRingSVG(4066, 882, 20, '#F6CF4E', 1.8, 0.22));
    ornamentLines.push(bokehRingSVG(4960, 68, 22, '#F6CF4E', 2.0, 0.22));
    ornamentLines.push(bokehRingSVG(4954, 935, 26, '#5EEAD4', 2.0, 0.20));

    ornamentLines.push(rect(0, 0, spec.width, orn.topEdgeBarHeight, 0, `fill="url(#gold-rail)"`));
    ornamentLines.push(rect(0, spec.height - orn.bottomEdgeBarHeight, spec.width, orn.bottomEdgeBarHeight, 0, `fill="url(#gold-rail)"`));
    ornamentLines.push(rect(0, orn.topEdgeBarHeight - 2, spec.width, 2, 0, `fill="#FFFFFF" fill-opacity="0.55"`));
    ornamentLines.push(rect(0, spec.height - orn.bottomEdgeBarHeight, spec.width, 2, 0, `fill="#FFFFFF" fill-opacity="0.55"`));

    for (const div of orn.gapDividers) {
      const midY = (div.y1 + div.y2) / 2;
      ornamentLines.push(rect(div.x - 7, div.y1, 14, div.y2 - div.y1, 0, `fill="url(#divider-strip-grad)"`));
      ornamentLines.push(`<line x1="${fmt(div.x)}" y1="${fmt(div.y1)}" x2="${fmt(div.x)}" y2="${fmt(div.y2)}" stroke="url(#divider-v-grad)" stroke-width="3" />`);
      ornamentLines.push(`<circle cx="${fmt(div.x)}" cy="${fmt(div.y1)}" r="3.2" fill="#F6CF4E" />`);
      ornamentLines.push(`<circle cx="${fmt(div.x)}" cy="${fmt(div.y2)}" r="3.2" fill="#F6CF4E" />`);
      ornamentLines.push(polygon([[div.x, midY - 14], [div.x + 9, midY], [div.x, midY + 14], [div.x - 9, midY]], '#FFF1A8', 0.96));
      ornamentLines.push(polygon([[div.x, midY - 32], [div.x + 4, midY - 26], [div.x, midY - 20], [div.x - 4, midY - 26]], '#F6CF4E', 0.85));
      ornamentLines.push(polygon([[div.x, midY + 20], [div.x + 4, midY + 26], [div.x, midY + 32], [div.x - 4, midY + 26]], '#F6CF4E', 0.85));
    }

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${spec.printCm.width}cm" height="${spec.printCm.height}cm" viewBox="0 0 ${spec.width} ${spec.height}">
  <defs>
    <filter id="hero-shadow" x="-8%" y="-8%" width="116%" height="120%">
      <feDropShadow dx="0" dy="16" stdDeviation="18" flood-color="#010E09" flood-opacity="0.58" />
    </filter>
    <filter id="card-shadow" x="-8%" y="-8%" width="116%" height="122%">
      <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#02100B" flood-opacity="0.42" />
    </filter>
    <filter id="inner-shadow" x="-8%" y="-8%" width="116%" height="120%">
      <feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#06281D" flood-opacity="0.16" />
    </filter>
    <filter id="soft-shadow" x="-12%" y="-15%" width="124%" height="135%">
      <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#02100B" flood-opacity="0.28" />
    </filter>
    <filter id="team-outer-glow" x="-16%" y="-18%" width="132%" height="136%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="13" result="blurWide" />
      <feFlood flood-color="#FACC15" flood-opacity="0.75" result="colorWide" />
      <feComposite in="colorWide" in2="blurWide" operator="in" result="glowWide" />
      <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="blurTight" />
      <feFlood flood-color="#FFFAD6" flood-opacity="0.92" result="colorTight" />
      <feComposite in="colorTight" in2="blurTight" operator="in" result="glowTight" />
      <feMerge>
        <feMergeNode in="glowWide" />
        <feMergeNode in="glowTight" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <linearGradient id="bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#02140E" />
      <stop offset="22%" stop-color="#073A2A" />
      <stop offset="50%" stop-color="#116C4E" />
      <stop offset="78%" stop-color="#073A2A" />
      <stop offset="100%" stop-color="#02140E" />
    </linearGradient>
    <linearGradient id="gold-rail" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9E6E04" />
      <stop offset="22%" stop-color="#EAB308" />
      <stop offset="50%" stop-color="#FFF1A8" />
      <stop offset="78%" stop-color="#EAB308" />
      <stop offset="100%" stop-color="#9E6E04" />
    </linearGradient>
    <linearGradient id="gold-rail-v" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#9E6E04" />
      <stop offset="50%" stop-color="#FFF1A8" />
      <stop offset="100%" stop-color="#9E6E04" />
    </linearGradient>
    <linearGradient id="ig-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.igGrad1}" />
      <stop offset="28%" stop-color="${p.igGrad2}" />
      <stop offset="55%" stop-color="${p.igGrad3}" />
      <stop offset="80%" stop-color="${p.igGrad4}" />
      <stop offset="100%" stop-color="${p.igGrad5}" />
    </linearGradient>
    <linearGradient id="ig-grad-diag" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.igGrad1}" />
      <stop offset="28%" stop-color="${p.igGrad2}" />
      <stop offset="55%" stop-color="${p.igGrad3}" />
      <stop offset="80%" stop-color="${p.igGrad4}" />
      <stop offset="100%" stop-color="${p.igGrad5}" />
    </linearGradient>
    <linearGradient id="ig-grad-v" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="${p.igGrad1}" />
      <stop offset="28%" stop-color="${p.igGrad2}" />
      <stop offset="55%" stop-color="${p.igGrad3}" />
      <stop offset="80%" stop-color="${p.igGrad4}" />
      <stop offset="100%" stop-color="${p.igGrad5}" />
    </linearGradient>
    <linearGradient id="alumni-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF8DF" />
      <stop offset="100%" stop-color="#F7E39C" />
    </linearGradient>
    <linearGradient id="emerald-header" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#157051" />
      <stop offset="50%" stop-color="#0B4633" />
      <stop offset="100%" stop-color="#06281D" />
    </linearGradient>
    <linearGradient id="emerald-inset" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0D4D38" />
      <stop offset="100%" stop-color="#041F16" />
    </linearGradient>
    <linearGradient id="spmb-text-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#146E50" />
      <stop offset="100%" stop-color="#05241A" />
    </linearGradient>
    <linearGradient id="cta-right-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF2" />
      <stop offset="100%" stop-color="#FEF0C7" />
    </linearGradient>
    <linearGradient id="cta-left-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#188A63" />
      <stop offset="55%" stop-color="#0B4A35" />
      <stop offset="100%" stop-color="#06281D" />
    </linearGradient>
    <linearGradient id="cta-icon-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFE588" />
      <stop offset="100%" stop-color="#D99B06" />
    </linearGradient>
    <linearGradient id="card-surface" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#F2F7F4" />
    </linearGradient>
    <linearGradient id="spmb-card-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#EFF8F3" />
    </linearGradient>
    <linearGradient id="hero-post-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#F6FBF8" />
    </linearGradient>
    <linearGradient id="ribbon-cream-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF5" />
      <stop offset="100%" stop-color="#FBF0C9" />
    </linearGradient>
    <linearGradient id="reel-mint-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#E8F5EE" />
    </linearGradient>
    <linearGradient id="reel-cream-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#FCF6E3" />
    </linearGradient>
    <linearGradient id="rpl-card-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#E6F6EE" />
    </linearGradient>
    <linearGradient id="tbsm-card-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#FCF5DF" />
    </linearGradient>
    <linearGradient id="bea-card-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF5" />
      <stop offset="100%" stop-color="#FBF3DC" />
    </linearGradient>
    <linearGradient id="fas-card-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#F0F8F4" />
    </linearGradient>
    <linearGradient id="fas-header-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#17805C" />
      <stop offset="100%" stop-color="#0B4A35" />
    </linearGradient>
    <linearGradient id="keg-card-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#EDF6F1" />
    </linearGradient>
    <linearGradient id="contact-wa-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#ECF6F1" />
    </linearGradient>
    <linearGradient id="contact-ig-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#FCF0F6" />
    </linearGradient>
    <linearGradient id="award-card-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#FBF4DF" />
    </linearGradient>
    <linearGradient id="keg-deck-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#EDF7F1" />
      <stop offset="100%" stop-color="#D9EDE3" />
    </linearGradient>
    <linearGradient id="hero-tint" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#F5FAF7" />
      <stop offset="100%" stop-color="#E6F0EB" />
    </linearGradient>
    <linearGradient id="visi-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF8DF" />
      <stop offset="100%" stop-color="#F9EBC0" />
    </linearGradient>
    <linearGradient id="blue-btn" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#29A8FF" />
      <stop offset="100%" stop-color="#0077CC" />
    </linearGradient>
    <linearGradient id="wa-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#22C55E" />
      <stop offset="100%" stop-color="#15803D" />
    </linearGradient>
    <linearGradient id="glass-sheen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="wave-1" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#16B882" stop-opacity="0.14" />
      <stop offset="28%" stop-color="#2DD4BF" stop-opacity="0.28" />
      <stop offset="50%" stop-color="#F6CF4E" stop-opacity="0.24" />
      <stop offset="72%" stop-color="#2DD4BF" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#16B882" stop-opacity="0.14" />
    </linearGradient>
    <linearGradient id="wave-2" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#F6CF4E" stop-opacity="0.14" />
      <stop offset="50%" stop-color="#16B882" stop-opacity="0.30" />
      <stop offset="100%" stop-color="#F6CF4E" stop-opacity="0.14" />
    </linearGradient>
    <radialGradient id="photo-grad" cx="50%" cy="42%" r="72%">
      <stop offset="0%" stop-color="#EFF7F3" />
      <stop offset="100%" stop-color="#CFE2D8" />
    </radialGradient>
    <radialGradient id="ring-inner" cx="50%" cy="35%" r="70%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#ECF4F0" />
    </radialGradient>
    <radialGradient id="acc-grad" cx="50%" cy="56%" r="70%">
      <stop offset="0%" stop-color="#FFFDF3" />
      <stop offset="100%" stop-color="#F7F0D6" />
    </radialGradient>
    <linearGradient id="action-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#041D15" />
      <stop offset="50%" stop-color="#0D4B37" />
      <stop offset="100%" stop-color="#041D15" />
    </linearGradient>
    <linearGradient id="divider-strip-grad" x1="0" y1="80" x2="0" y2="920" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F6CF4E" stop-opacity="0" />
      <stop offset="50%" stop-color="#5EEAD4" stop-opacity="0.13" />
      <stop offset="100%" stop-color="#F6CF4E" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="divider-v-grad" x1="0" y1="80" x2="0" y2="920" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#EAB308" stop-opacity="0" />
      <stop offset="18%" stop-color="#EAB308" stop-opacity="0.70" />
      <stop offset="50%" stop-color="#FFF1A8" stop-opacity="0.98" />
      <stop offset="82%" stop-color="#EAB308" stop-opacity="0.70" />
      <stop offset="100%" stop-color="#EAB308" stop-opacity="0" />
    </linearGradient>

    <radialGradient id="rad-center" cx="2500" cy="480" r="1350" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#16B882" stop-opacity="0.42" />
      <stop offset="100%" stop-color="#16B882" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="rad-gold-center" cx="2500" cy="460" r="960" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FACC15" stop-opacity="0.24" />
      <stop offset="100%" stop-color="#FACC15" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="rad-gold-l" cx="360" cy="150" r="720" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.24" />
      <stop offset="100%" stop-color="#F59E0B" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="rad-gold-r" cx="4640" cy="150" r="720" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.24" />
      <stop offset="100%" stop-color="#F59E0B" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="rad-ig-l" cx="140" cy="880" r="720" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#E1306C" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#E1306C" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="rad-ig-r" cx="4860" cy="880" r="720" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#5B51D8" stop-opacity="0.24" />
      <stop offset="100%" stop-color="#5B51D8" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="rad-gap-1" cx="934" cy="500" r="360" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.15" />
      <stop offset="100%" stop-color="#2DD4BF" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="rad-gap-2" cx="1727" cy="500" r="360" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.15" />
      <stop offset="100%" stop-color="#2DD4BF" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="rad-gap-3" cx="3273" cy="500" r="360" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.15" />
      <stop offset="100%" stop-color="#2DD4BF" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="rad-gap-4" cx="4066" cy="500" r="360" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.15" />
      <stop offset="100%" stop-color="#2DD4BF" stop-opacity="0" />
    </radialGradient>

    ${clipDefs.join('\n    ')}
  </defs>

  <g id="background">
    <rect x="0" y="0" width="${spec.width}" height="${spec.height}" fill="url(#bg-grad)" />
    <rect x="0" y="0" width="${spec.width}" height="${spec.height}" fill="url(#rad-center)" />
    <rect x="0" y="0" width="${spec.width}" height="${spec.height}" fill="url(#rad-gold-center)" />
    <rect x="0" y="0" width="${spec.width}" height="${spec.height}" fill="url(#rad-gold-l)" />
    <rect x="0" y="0" width="${spec.width}" height="${spec.height}" fill="url(#rad-gold-r)" />
    <rect x="0" y="0" width="${spec.width}" height="${spec.height}" fill="url(#rad-ig-l)" />
    <rect x="0" y="0" width="${spec.width}" height="${spec.height}" fill="url(#rad-ig-r)" />
    <rect x="0" y="0" width="${spec.width}" height="${spec.height}" fill="url(#rad-gap-1)" />
    <rect x="0" y="0" width="${spec.width}" height="${spec.height}" fill="url(#rad-gap-2)" />
    <rect x="0" y="0" width="${spec.width}" height="${spec.height}" fill="url(#rad-gap-3)" />
    <rect x="0" y="0" width="${spec.width}" height="${spec.height}" fill="url(#rad-gap-4)" />
  </g>

  <g id="geometric-ornaments">
    ${ornamentLines.join('\n    ')}
  </g>

  <g id="panel-1-pembuka">
    ${panelGroups[1].join('\n    ')}
  </g>

  <g id="panel-2-profil">
    ${panelGroups[2].join('\n    ')}
  </g>

  <g id="panel-3-tengah">
    ${panelGroups[3].join('\n    ')}
  </g>

  <g id="panel-4-galeri">
    ${panelGroups[4].join('\n    ')}
  </g>

  <g id="panel-5-penutup">
    ${panelGroups[5].join('\n    ')}
  </g>
</svg>
`;
  }

  return { generateBannerSVG };
});
