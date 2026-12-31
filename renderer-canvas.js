(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BannerCanvasRenderer = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const FONT_FAMILY = '"Segoe UI", "Liberation Sans", "DejaVu Sans", Arial, sans-serif';

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r || 0, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function asymRectPath(ctx, x, y, w, h, rTL, rTR, rBR, rBL) {
    const maxR = Math.min(w / 2, h / 2);
    const tl = Math.min(rTL || 0, maxR);
    const tr = Math.min(rTR || 0, maxR);
    const br = Math.min(rBR || 0, maxR);
    const bl = Math.min(rBL || 0, maxR);
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    if (tr > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br);
    if (br > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h);
    if (bl > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl);
    if (tl > 0) ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
  }

  function chamferRectPath(ctx, x, y, w, h, cTL, cTR, cBR, cBL, r) {
    const maxR = Math.min(w / 2, h / 2);
    const rr = Math.min(r || 0, maxR);
    const ctl = cTL > 0 ? Math.min(cTL, maxR) : 0;
    const ctr = cTR > 0 ? Math.min(cTR, maxR) : 0;
    const cbr = cBR > 0 ? Math.min(cBR, maxR) : 0;
    const cbl = cBL > 0 ? Math.min(cBL, maxR) : 0;
    ctx.beginPath();
    ctx.moveTo(x + (ctl || rr), y);
    ctx.lineTo(x + w - (ctr || rr), y);
    if (ctr > 0) ctx.lineTo(x + w, y + ctr);
    else if (rr > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - (cbr || rr));
    if (cbr > 0) ctx.lineTo(x + w - cbr, y + h);
    else if (rr > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + (cbl || rr), y + h);
    if (cbl > 0) ctx.lineTo(x, y + h - cbl);
    else if (rr > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + (ctl || rr));
    if (ctl === 0 && rr > 0) ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawScallopedBadge(ctx, cx, cy, rOuter, rInner, lobes, fill) {
    ctx.save();
    ctx.beginPath();
    const n = lobes || 12;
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
      if (i === 0) ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(xm, ym, x1, y1);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  }

  function drawGradCapWatermark(ctx, cx, cy, sz, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.07 : alpha;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, sz * 0.055);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Mortarboard diamond
    ctx.beginPath();
    ctx.moveTo(cx, cy - sz * 0.34);
    ctx.lineTo(cx + sz * 0.54, cy - sz * 0.08);
    ctx.lineTo(cx, cy + sz * 0.16);
    ctx.lineTo(cx - sz * 0.54, cy - sz * 0.08);
    ctx.closePath();
    ctx.fill();
    // Cap base
    ctx.beginPath();
    ctx.moveTo(cx - sz * 0.28, cy + sz * 0.08);
    ctx.lineTo(cx - sz * 0.28, cy + sz * 0.28);
    ctx.quadraticCurveTo(cx, cy + sz * 0.42, cx + sz * 0.28, cy + sz * 0.28);
    ctx.lineTo(cx + sz * 0.28, cy + sz * 0.08);
    ctx.lineTo(cx, cy + sz * 0.22);
    ctx.closePath();
    ctx.fill();
    // Tassel
    ctx.beginPath();
    ctx.moveTo(cx + sz * 0.44, cy - sz * 0.03);
    ctx.lineTo(cx + sz * 0.44, cy + sz * 0.26);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + sz * 0.44, cy + sz * 0.29, sz * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSunburstRays(ctx, cx, cy, rInner, rOuter, count, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.16 : alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      ctx.moveTo(cx + rInner * Math.cos(a), cy + rInner * Math.sin(a));
      ctx.lineTo(cx + rOuter * Math.cos(a), cy + rOuter * Math.sin(a));
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawCoverPhotoPath(ctx, x, y, w, h, pathFn, img, strokeCol) {
    ctx.save();
    pathFn(ctx);
    ctx.clip();
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();

    ctx.save();
    pathFn(ctx);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = strokeCol || '#BDD4C8';
    ctx.stroke();
    ctx.restore();
  }

  function drawEmptyPhotoWellPath(ctx, x, y, w, h, pathFn, p) {
    ctx.save();
    pathFn(ctx);
    const rg = ctx.createRadialGradient(x + w / 2, y + h * 0.42, 10, x + w / 2, y + h / 2, Math.max(w, h) * 0.72);
    rg.addColorStop(0, '#EFF7F3');
    rg.addColorStop(1, '#CFE2D8');
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#BDD4C8';
    ctx.stroke();
    const wmSz = Math.min(54, Math.min(w, h) * 0.36);
    if (wmSz >= 22) drawCameraWatermark(ctx, x + w / 2, y + h / 2, wmSz, p.bgPrimary);
    ctx.restore();
  }

  function drawFloatingShapeCard(ctx, pathFn, fill, scale, borderCol, borderW) {
    ctx.save();
    setShadow(ctx, 22, 0, 10, 'rgba(2, 16, 11, 0.42)', scale);
    pathFn(ctx);
    ctx.fillStyle = fill;
    ctx.fill();
    clearShadow(ctx);
    ctx.lineWidth = borderW || 2.5;
    ctx.strokeStyle = borderCol || '#DDE6E1';
    ctx.stroke();
    ctx.restore();
  }

  function makeLinearVGrad(ctx, y0, y1, c0, c1) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    return g;
  }

  function setShadow(ctx, blur, offX, offY, color, scale) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur * scale;
    ctx.shadowOffsetX = offX * scale;
    ctx.shadowOffsetY = offY * scale;
  }

  function clearShadow(ctx) {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  function makeIgGrad(ctx, x0, y0, x1, y1, p) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, p.igGrad1);
    g.addColorStop(0.28, p.igGrad2);
    g.addColorStop(0.55, p.igGrad3);
    g.addColorStop(0.8, p.igGrad4);
    g.addColorStop(1, p.igGrad5);
    return g;
  }

  function makeGoldMetalGrad(ctx, x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#9E6E04');
    g.addColorStop(0.22, '#EAB308');
    g.addColorStop(0.5, '#FFF1A8');
    g.addColorStop(0.78, '#EAB308');
    g.addColorStop(1, '#9E6E04');
    return g;
  }

  function makeEmeraldHeaderGrad(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#157051');
    g.addColorStop(0.5, '#0B4633');
    g.addColorStop(1, '#06281D');
    return g;
  }

  function makeCardSurfaceGrad(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(1, '#F2F7F4');
    return g;
  }

  function fillPolygon(ctx, points, fill, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity == null ? 1 : opacity;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawGlassSheen(ctx, x, y, w, h, r) {
    ctx.save();
    roundRectPath(ctx, x, y, w, h, r);
    ctx.clip();
    const g = ctx.createLinearGradient(x, y, x, y + h * 0.55);
    g.addColorStop(0, 'rgba(255,255,255,0.28)');
    g.addColorStop(1, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h * 0.52);
    ctx.restore();
  }

  function drawHeaderGlassSheen(ctx, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w * 0.62, y);
    ctx.lineTo(x + w * 0.44, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCornerBrackets(ctx, x, y, w, h, pad, len, color, lineWidth) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const lx = x + pad, ty = y + pad, rx = x + w - pad, by = y + h - pad;
    ctx.beginPath();
    ctx.moveTo(lx, ty + len); ctx.lineTo(lx, ty); ctx.lineTo(lx + len, ty);
    ctx.moveTo(rx - len, ty); ctx.lineTo(rx, ty); ctx.lineTo(rx, ty + len);
    ctx.moveTo(rx, by - len); ctx.lineTo(rx, by); ctx.lineTo(rx - len, by);
    ctx.moveTo(lx + len, by); ctx.lineTo(lx, by); ctx.lineTo(lx, by - len);
    ctx.stroke();
    ctx.restore();
  }

  function drawDashedRect(ctx, x, y, w, h, r, stroke, lineWidth, dash) {
    ctx.save();
    roundRectPath(ctx, x, y, w, h, r);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.restore();
  }

  function drawText(ctx, text, x, y, opts) {
    const str = text == null ? '' : String(text);
    if (!str) return;
    const weight = opts.weight || 600;
    let size = opts.size || 18;
    const color = opts.color || '#262626';
    const align = opts.align || 'left';
    const italic = opts.italic ? 'italic ' : '';
    const maxWidth = opts.maxWidth;

    ctx.save();
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.font = `${italic}${weight} ${size}px ${FONT_FAMILY}`;
    if (maxWidth && maxWidth > 0) {
      const m = ctx.measureText(str).width;
      if (m > maxWidth) {
        size = Math.max(9, size * (maxWidth / m));
        ctx.font = `${italic}${weight} ${size.toFixed(1)}px ${FONT_FAMILY}`;
      }
    }
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  function drawVerifiedBadge(ctx, cx, cy, r, p) {
    ctx.save();
    ctx.fillStyle = p.igBlue;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(1.6, r * 0.28);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.42, cy + r * 0.02);
    ctx.lineTo(cx - r * 0.1, cy + r * 0.36);
    ctx.lineTo(cx + r * 0.44, cy - r * 0.3);
    ctx.stroke();
    ctx.restore();
  }

  function drawCheckBadge(ctx, cx, cy, r, bgColor, checkColor) {
    ctx.save();
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = checkColor;
    ctx.lineWidth = Math.max(1.6, r * 0.28);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.42, cy + r * 0.02);
    ctx.lineTo(cx - r * 0.1, cy + r * 0.36);
    ctx.lineTo(cx + r * 0.45, cy - r * 0.3);
    ctx.stroke();
    ctx.restore();
  }

  function drawStoryRing(ctx, cx, cy, outerR, ringW, gapW, p, emptyDashed, scale) {
    ctx.save();
    setShadow(ctx, 14, 0, 6, 'rgba(2, 16, 11, 0.35)', scale || 1);
    ctx.fillStyle = makeIgGrad(ctx, cx - outerR, cy + outerR, cx + outerR, cy - outerR, p);
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fill();
    clearShadow(ctx);

    const whiteR = outerR - ringW;
    const wg = ctx.createRadialGradient(cx, cy - whiteR * 0.25, 4, cx, cy, whiteR);
    wg.addColorStop(0, '#FFFFFF');
    wg.addColorStop(1, '#ECF4F0');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(cx, cy, whiteR, 0, Math.PI * 2);
    ctx.fill();

    if (emptyDashed) {
      ctx.strokeStyle = '#B8CFC4';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(cx, cy, whiteR - gapW, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMiniMenuDots(ctx, x, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(x + i * r * 2.6, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHeartPath(ctx, hx, cy, hr) {
    ctx.beginPath();
    ctx.moveTo(hx, cy + hr * 0.85);
    ctx.bezierCurveTo(hx - hr * 1.45, cy + hr * 0.1, hx - hr * 1.2, cy - hr * 1.15, hx, cy - hr * 0.35);
    ctx.bezierCurveTo(hx + hr * 1.2, cy - hr * 1.15, hx + hr * 1.45, cy + hr * 0.1, hx, cy + hr * 0.85);
  }

  function drawIgActionBar(ctx, x, cy, w, scale, p, showDots) {
    const s = scale || 1;
    const lw = Math.max(1.8, 2.2 * s);
    ctx.save();
    const hx = x + 12 * s, hr = 10 * s;
    ctx.fillStyle = p.igRed;
    drawHeartPath(ctx, hx, cy, hr);
    ctx.fill();

    // Comment bubble with clean bottom-right tail (no crossing line)
    const cx = hx + 32 * s;
    const cyB = cy - 0.5 * s;
    const rB = 9.2 * s;
    ctx.strokeStyle = p.igInk;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.arc(cx, cyB, rB, 1.05, Math.PI * 2 + 0.52);
    ctx.lineTo(cx + 8.8 * s, cy + 8.6 * s);
    ctx.closePath();
    ctx.stroke();

    const sx = cx + 32 * s;
    ctx.beginPath();
    ctx.moveTo(sx - 9 * s, cy - 7 * s);
    ctx.lineTo(sx + 10 * s, cy - 7 * s);
    ctx.lineTo(sx + 1 * s, cy + 9 * s);
    ctx.lineTo(sx - 1 * s, cy + 0.5 * s);
    ctx.closePath();
    ctx.stroke();

    if (showDots) {
      const mx = x + w / 2;
      for (let i = -1; i <= 1; i++) {
        ctx.fillStyle = i === -1 ? p.igBlue : '#CBD5E1';
        ctx.beginPath();
        ctx.arc(mx + i * 9 * s, cy, (i === -1 ? 3.8 : 3.0) * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const bx = x + w - 12 * s;
    ctx.beginPath();
    ctx.moveTo(bx - 7.5 * s, cy - 9 * s);
    ctx.lineTo(bx + 7.5 * s, cy - 9 * s);
    ctx.lineTo(bx + 7.5 * s, cy + 9 * s);
    ctx.lineTo(bx, cy + 3 * s);
    ctx.lineTo(bx - 7.5 * s, cy + 9 * s);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function drawReelsIcon(ctx, x, y, s, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = 'rgba(6, 40, 29, 0.48)';
    ctx.lineWidth = 2;
    roundRectPath(ctx, x, y, s, s, s * 0.24);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.34); ctx.lineTo(x + s, y + s * 0.34);
    ctx.moveTo(x + s * 0.28, y); ctx.lineTo(x + s * 0.44, y + s * 0.34);
    ctx.moveTo(x + s * 0.62, y); ctx.lineTo(x + s * 0.78, y + s * 0.34);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.4, y + s * 0.48);
    ctx.lineTo(x + s * 0.7, y + s * 0.67);
    ctx.lineTo(x + s * 0.4, y + s * 0.84);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawMultiPhotoIcon(ctx, x, y, s, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    roundRectPath(ctx, x + s * 0.22, y, s * 0.78, s * 0.78, s * 0.16);
    ctx.stroke();
    ctx.fillStyle = 'rgba(6, 40, 29, 0.42)';
    roundRectPath(ctx, x, y + s * 0.22, s * 0.78, s * 0.78, s * 0.16);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawGridIcon(ctx, x, y, s, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    const cell = s / 3;
    ctx.strokeRect(x, y, s, s);
    ctx.beginPath();
    ctx.moveTo(x + cell, y); ctx.lineTo(x + cell, y + s);
    ctx.moveTo(x + cell * 2, y); ctx.lineTo(x + cell * 2, y + s);
    ctx.moveTo(x, y + cell); ctx.lineTo(x + s, y + cell);
    ctx.moveTo(x, y + cell * 2); ctx.lineTo(x + s, y + cell * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawCameraWatermark(ctx, cx, cy, sz, color) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(2, sz * 0.08);
    ctx.lineJoin = 'round';
    roundRectPath(ctx, cx - sz / 2, cy - sz * 0.36, sz, sz * 0.72, sz * 0.16);
    ctx.stroke();
    // Tiny sun dot
    ctx.beginPath();
    ctx.arc(cx - sz * 0.22, cy - sz * 0.12, sz * 0.08, 0, Math.PI * 2);
    ctx.fill();
    // Minimal mountain silhouette line
    ctx.beginPath();
    ctx.moveTo(cx - sz * 0.38, cy + sz * 0.24);
    ctx.lineTo(cx - sz * 0.06, cy - sz * 0.04);
    ctx.lineTo(cx + sz * 0.14, cy + sz * 0.14);
    ctx.lineTo(cx + sz * 0.28, cy + sz * 0.02);
    ctx.lineTo(cx + sz * 0.4, cy + sz * 0.24);
    ctx.stroke();
    ctx.restore();
  }

  function drawContactBadge(ctx, kind, x, y, size, p) {
    const cx = x + size / 2, cy = y + size / 2;
    ctx.save();
    roundRectPath(ctx, x, y, size, size, 9);
    if (kind === 'wa') {
      const wg = ctx.createLinearGradient(x, y, x, y + size);
      wg.addColorStop(0, '#22C55E');
      wg.addColorStop(1, '#15803D');
      ctx.fillStyle = wg;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Clean WhatsApp bubble with bottom-left tail (~7:30 o'clock), no crossing line
      const by = cy - 0.5;
      const br = 9.2;
      ctx.beginPath();
      ctx.arc(cx, by, br, 2.6, Math.PI * 2 + 2.02);
      ctx.lineTo(cx - 9.4, cy + 9.2);
      ctx.closePath();
      ctx.stroke();
      // Crisp curved phone handset inside bubble
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cx - 4.2, by - 4.1);
      ctx.quadraticCurveTo(cx - 2.6, by - 5.2, cx - 1.5, by - 3.6);
      ctx.lineTo(cx - 0.9, by - 2.1);
      ctx.quadraticCurveTo(cx - 0.8, by - 1.4, cx - 1.5, by - 0.9);
      ctx.quadraticCurveTo(cx - 0.8, by + 1.1, cx + 1.1, by + 1.8);
      ctx.quadraticCurveTo(cx + 1.6, by + 1.1, cx + 2.3, by + 1.2);
      ctx.lineTo(cx + 3.8, by + 1.9);
      ctx.quadraticCurveTo(cx + 5.2, by + 2.9, cx + 4.0, by + 4.4);
      ctx.quadraticCurveTo(cx + 2.2, by + 5.7, cx - 0.8, by + 3.8);
      ctx.quadraticCurveTo(cx - 3.6, by + 1.8, cx - 4.5, by - 1.2);
      ctx.quadraticCurveTo(cx - 5.1, by - 2.9, cx - 4.2, by - 4.1);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = makeIgGrad(ctx, x, y + size, x + size, y, p);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, cx - 9.5, cy - 9.5, 19, 19, 5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 4.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + 5.2, cy - 5.2, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    drawGlassSheen(ctx, x, y, size, size, 9);
    ctx.restore();
  }

  function drawEmptyPhotoWell(ctx, x, y, w, h, r, p, inset) {
    const ix = x + inset, iy = y + inset, iw = w - inset * 2, ih = h - inset * 2;
    const ir = Math.max(6, r - 6);
    roundRectPath(ctx, ix, iy, iw, ih, ir);
    const rg = ctx.createRadialGradient(ix + iw / 2, iy + ih * 0.42, 10, ix + iw / 2, iy + ih / 2, Math.max(iw, ih) * 0.72);
    rg.addColorStop(0, '#EFF7F3');
    rg.addColorStop(1, '#CFE2D8');
    ctx.fillStyle = rg;
    ctx.fill();

    // Subtle recessed inner top-left shadow lip
    ctx.save();
    roundRectPath(ctx, ix, iy, iw, ih, ir);
    ctx.clip();
    ctx.strokeStyle = 'rgba(6, 40, 29, 0.14)';
    ctx.lineWidth = 6;
    roundRectPath(ctx, ix + 1, iy + 2, iw, ih, ir);
    ctx.stroke();
    ctx.restore();

    roundRectPath(ctx, ix, iy, iw, ih, ir);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#BDD4C8';
    ctx.stroke();

    const tick = Math.min(26, Math.floor(Math.min(iw, ih) * 0.18));
    drawCornerBrackets(ctx, ix, iy, iw, ih, 11, tick, p.bgLight, 2.8);

    // Subtle minimal image placeholder icon in center (no text)
    const wmSz = Math.min(54, Math.min(iw, ih) * 0.36);
    if (wmSz >= 22) drawCameraWatermark(ctx, ix + iw / 2, iy + ih / 2, wmSz, p.bgPrimary);
  }

  function drawCircularLogo(ctx, cx, cy, clipR, logoSize, logoImage) {
    if (!logoImage || !logoImage.complete || !logoImage.naturalWidth) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, clipR, 0, Math.PI * 2);
    ctx.clip();
    const nw = logoImage.naturalWidth;
    const nh = logoImage.naturalHeight;
    const ratio = Math.min(logoSize / nw, logoSize / nh);
    const dw = nw * ratio;
    const dh = nh * ratio;
    ctx.drawImage(logoImage, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
  }

  function drawMiniAvatar(ctx, cx, cy, outerR, p, logoImage) {
    drawStoryRing(ctx, cx, cy, outerR, Math.max(2.2, outerR * 0.16), 2, p, false, 0);
    if (logoImage && logoImage.complete && logoImage.naturalWidth > 0) {
      const innerR = outerR - Math.max(2.5, outerR * 0.18);
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawCircularLogo(ctx, cx, cy, innerR - 0.6, innerR * 1.78, logoImage);
    } else {
      ctx.save();
      ctx.fillStyle = makeEmeraldHeaderGrad(ctx, cx - outerR, cy - outerR, outerR * 2, outerR * 2);
      ctx.beginPath();
      ctx.arc(cx, cy, outerR - Math.max(4, outerR * 0.28), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawFloatingCard(ctx, x, y, w, h, r, scale, borderCol, borderW) {
    ctx.save();
    setShadow(ctx, 22, 0, 10, 'rgba(2, 16, 11, 0.42)', scale);
    roundRectPath(ctx, x, y, w, h, r);
    ctx.fillStyle = makeCardSurfaceGrad(ctx, x, y, w, h);
    ctx.fill();
    clearShadow(ctx);
    ctx.lineWidth = borderW || 2.5;
    ctx.strokeStyle = borderCol || '#DDE6E1';
    ctx.stroke();
    // Subtle bright inner top rim highlight
    ctx.save();
    roundRectPath(ctx, x + 1.5, y + 1.5, w - 3, h - 3, Math.max(4, r - 1.5));
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(x, y + 1, w, 2);
    ctx.restore();
    ctx.restore();
  }

  function drawCoverPhoto(ctx, x, y, w, h, r, img) {
    ctx.save();
    roundRectPath(ctx, x, y, w, h, r);
    ctx.clip();
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, x, y, w, h, r);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#BDD4C8';
    ctx.stroke();
    ctx.restore();
  }

  function drawTiltedPolaroid(ctx, cx, cy, angleDeg, img, caption, showText, p, scale) {
    if (!img || !img.complete || !img.naturalWidth) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angleDeg * Math.PI) / 180);

    const pw = 122, ph = 144, pr = 7;
    setShadow(ctx, 14, 0, 6, 'rgba(2, 14, 10, 0.45)', scale || 1);
    roundRectPath(ctx, -pw / 2, -ph / 2, pw, ph, pr);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    clearShadow(ctx);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#DDE6E1';
    ctx.stroke();

    // Inner rounded photo
    const ix = -55, iy = -66, iw = 110, ih = 112, ir = 4.5;
    ctx.save();
    roundRectPath(ctx, ix, iy, iw, ih, ir);
    ctx.clip();
    const sc = Math.max(iw / img.naturalWidth, ih / img.naturalHeight);
    const dw = img.naturalWidth * sc;
    const dh = img.naturalHeight * sc;
    ctx.drawImage(img, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh);
    ctx.restore();

    if (showText && caption) {
      drawText(ctx, caption, 0, 62, { size: 9.2, weight: 800, color: p.bgDark, align: 'center', maxWidth: 110 });
    }
    ctx.restore();
  }

  function drawHeroTeamBackdropAndPhoto(ctx, fx, fy, fw, fh, fr, p, teamImage, photoImages, showText, scale) {
    ctx.save();
    roundRectPath(ctx, fx, fy, fw, fh, fr);
    ctx.clip();

    // Rich studio emerald vertical backdrop
    const bg = ctx.createLinearGradient(fx, fy, fx, fy + fh);
    bg.addColorStop(0, '#0D543C');
    bg.addColorStop(0.55, '#06281D');
    bg.addColorStop(1, '#031710');
    ctx.fillStyle = bg;
    ctx.fillRect(fx, fy, fw, fh);

    // Warm golden-emerald stadium spotlight centered behind trophy
    const spot = ctx.createRadialGradient(
      fx + fw / 2,
      fy + fh * 0.44,
      14,
      fx + fw / 2,
      fy + fh * 0.44,
      fw * 0.56
    );
    spot.addColorStop(0, 'rgba(246, 207, 78, 0.36)');
    spot.addColorStop(0.48, 'rgba(29, 152, 112, 0.24)');
    spot.addColorStop(1, 'rgba(6, 40, 29, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(fx, fy, fw, fh);

    // Subtle diagonal spotlight beams converging toward center
    fillPolygon(ctx, [
      [fx + 35, fy],
      [fx + 210, fy],
      [fx + fw * 0.56, fy + fh],
      [fx + fw * 0.30, fy + fh],
    ], 'rgba(255, 248, 210, 0.07)', 1);
    fillPolygon(ctx, [
      [fx + fw - 35, fy],
      [fx + fw - 210, fy],
      [fx + fw * 0.44, fy + fh],
      [fx + fw * 0.70, fy + fh],
    ], 'rgba(255, 248, 210, 0.07)', 1);

    // Subtle geometric side facets on left/right margins to balance wide 788x282 frame
    fillPolygon(ctx, [[fx, fy], [fx + 145, fy], [fx + 65, fy + fh], [fx, fy + fh]], '#EAB308', 0.08);
    fillPolygon(ctx, [[fx, fy + fh * 0.5], [fx + 190, fy + fh], [fx, fy + fh]], '#FFFFFF', 0.04);
    fillPolygon(ctx, [[fx + fw, fy], [fx + fw - 145, fy], [fx + fw - 65, fy + fh], [fx + fw, fy + fh]], '#EAB308', 0.08);
    fillPolygon(ctx, [[fx + fw, fy + fh * 0.5], [fx + fw - 190, fy + fh], [fx + fw, fy + fh]], '#FFFFFF', 0.04);

    // Flanking tilted Polaroid promo student cards positioned cleanly outside central 4-champion cutout
    if (photoImages) {
      if (photoImages.p1StudentLeft) {
        drawTiltedPolaroid(ctx, fx + 74, fy + 124, -6, photoImages.p1StudentLeft, 'UJIKOM RPL & TBSM', showText, p, scale);
      }
      if (photoImages.p1StudentRight) {
        drawTiltedPolaroid(ctx, fx + fw - 74, fy + 124, 6, photoImages.p1StudentRight, 'LULUS PTN • UIN SGD', showText, p, scale);
      }
    }

    // Soft dark ground shadow ellipse near bottom
    ctx.save();
    ctx.fillStyle = 'rgba(2, 14, 10, 0.52)';
    ctx.beginPath();
    ctx.ellipse(fx + fw / 2, fy + fh - 16, 235, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Aspect-preserved team photo with clean 14px headroom + two-layer luminous outer glow
    const dh = fh - 16;
    const dw = dh * (teamImage.naturalWidth / teamImage.naturalHeight);
    const dx = fx + (fw - dw) / 2;
    const dy = fy + 14;
    ctx.save();
    setShadow(ctx, 26, 0, 0, 'rgba(250, 204, 21, 0.72)', scale);
    ctx.drawImage(teamImage, dx, dy, dw, dh);
    setShadow(ctx, 10, 0, 0, 'rgba(255, 250, 214, 0.92)', scale);
    ctx.drawImage(teamImage, dx, dy, dw, dh);
    clearShadow(ctx);
    ctx.restore();

    ctx.restore();

    // Subtle crisp outer border
    ctx.save();
    roundRectPath(ctx, fx, fy, fw, fh, fr);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#BDD4C8';
    ctx.stroke();
    ctx.restore();
  }

  function drawSlotBase(ctx, slot, p, showText, scale, logoImage, photoImages) {
    const { x, y, w, h, r, kind } = slot;

    switch (kind) {
      case 'ig-pill':
        ctx.save();
        setShadow(ctx, 14, 0, 5, 'rgba(2, 16, 11, 0.35)', scale);
        roundRectPath(ctx, x, y, w, h, r);
        ctx.fillStyle = makeIgGrad(ctx, x, y + h, x + w, y, p);
        ctx.fill();
        clearShadow(ctx);
        drawGlassSheen(ctx, x, y, w, h, r);
        roundRectPath(ctx, x, y, w, h, r);
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.stroke();
        ctx.restore();
        break;

      case 'handle-chip':
        drawFloatingCard(ctx, x, y, w, h, r, scale, '#DCE5E0', 1.8);
        drawMiniAvatar(ctx, x + 26, y + h / 2, 16, p, logoImage);
        drawVerifiedBadge(ctx, x + w - 26, y + h / 2, 11, p);
        break;

      case 'spmb-ig-card': {
        const spPath = (c) => chamferRectPath(c, x, y, w, h, 0, 28, 0, 0, 18);
        drawFloatingShapeCard(ctx, spPath, makeLinearVGrad(ctx, y, y + h, '#FFFFFF', '#EFF8F3'), scale, makeGoldMetalGrad(ctx, x, y, x + w, y + h), 2.8);
        ctx.save();
        spPath(ctx);
        ctx.clip();
        ctx.fillStyle = makeIgGrad(ctx, x, y, x + w, y, p);
        ctx.fillRect(x, y, w, 8);
        ctx.fillStyle = makeEmeraldHeaderGrad(ctx, x, y + h - 40, w, 40);
        ctx.fillRect(x, y + h - 40, w, 40);
        drawHeaderGlassSheen(ctx, x, y + h - 40, w, 40);
        ctx.fillStyle = makeGoldMetalGrad(ctx, x, 0, x + w, 0);
        ctx.fillRect(x, y + h - 44, w, 4.5);
        ctx.restore();
        // Diagonal gold bevel accent along top-right chamfer
        ctx.save();
        ctx.strokeStyle = '#FFF1A8';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + w - 34, y + 6);
        ctx.lineTo(x + w - 6, y + 34);
        ctx.stroke();
        // Top-left gold L-bracket
        ctx.strokeStyle = '#EAB308';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x + 10, y + 28);
        ctx.lineTo(x + 10, y + 10);
        ctx.lineTo(x + 28, y + 10);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'ig-hero-post': {
        drawFloatingShapeCard(ctx, (c) => roundRectPath(c, x, y, w, h, r), makeLinearVGrad(ctx, y, y + h, '#FFFFFF', '#F6FBF8'), scale, '#D5E3DC', 2.5);
        ctx.save();
        roundRectPath(ctx, x, y, w, h, r);
        ctx.clip();
        ctx.fillStyle = makeIgGrad(ctx, x, y, x + w, y, p);
        ctx.fillRect(x, y, w, 4);
        ctx.restore();
        ctx.fillStyle = '#E5EFEA';
        ctx.fillRect(x, y + 48, w, 1.5);
        drawMiniAvatar(ctx, x + 30, y + 25, 15, p, logoImage);
        drawMiniMenuDots(ctx, x + w - 38, y + 25, 3, p.igInk);

        const teamImg = photoImages && photoImages.p1Team;
        if (teamImg && teamImg.complete && teamImg.naturalWidth > 0) {
          drawHeroTeamBackdropAndPhoto(ctx, x + 12, y + 54, w - 24, 282, 12, p, teamImg, photoImages, showText, scale);
        } else {
          drawEmptyPhotoWell(ctx, x + 12, y + 54, w - 24, 282, 12, p, 0);
        }
        roundRectPath(ctx, x + w - 68, y + 66, 44, 22, 11);
        ctx.fillStyle = 'rgba(0,0,0,0.62)';
        ctx.fill();

        // Floating tactile red heart reaction badge at bottom-left of hero frame
        ctx.save();
        setShadow(ctx, 10, 0, 4, 'rgba(2, 16, 11, 0.22)', scale);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(x + 42, y + 320, 20, 0, Math.PI * 2);
        ctx.fill();
        clearShadow(ctx);
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#F8D7DA';
        ctx.stroke();
        ctx.fillStyle = p.igRed;
        drawHeartPath(ctx, x + 42, y + 321, 9.5);
        ctx.fill();
        ctx.restore();

        // Chamfered Campus Of Champions ribbon overlapping bottom edge
        const rw = 440, rx = x + (w - rw) / 2;
        ctx.save();
        setShadow(ctx, 12, 0, 5, 'rgba(6, 40, 29, 0.2)', scale);
        chamferRectPath(ctx, rx, y + 304, rw, 40, 12, 12, 12, 12, 0);
        ctx.fillStyle = makeLinearVGrad(ctx, y + 304, y + 344, '#FFFDF5', '#FBF0C9');
        ctx.fill();
        clearShadow(ctx);
        ctx.lineWidth = 3;
        ctx.strokeStyle = makeGoldMetalGrad(ctx, rx, 0, rx + rw, 0);
        ctx.stroke();
        ctx.restore();

        drawIgActionBar(ctx, x + 18, y + 368, w - 36, 1.05, p, true);
        ctx.fillStyle = '#E8EEEB';
        ctx.fillRect(x + 14, y + 390, w - 28, 1);
        break;
      }

      case 'ig-reel-tile': {
        const m = /^p1-reel-(\d+)$/.exec(slot.id);
        const reelIdx = m ? Number(m[1]) : 1;
        const isOdd = reelIdx % 2 === 1;
        const tilePath = (c) => asymRectPath(c, x, y, w, h, 18, 5, 18, 5);
        drawFloatingShapeCard(
          ctx,
          tilePath,
          makeLinearVGrad(ctx, y, y + h, '#FFFFFF', isOdd ? '#E8F5EE' : '#FCF6E3'),
          scale,
          isOdd ? '#BDD8CA' : '#E2CE8C',
          2.2
        );
        ctx.save();
        tilePath(ctx);
        ctx.clip();
        ctx.fillStyle = isOdd ? '#157051' : makeGoldMetalGrad(ctx, x, 0, x + w, 0);
        ctx.fillRect(x, y, w, 3.5);
        ctx.restore();

        const rImg = m && photoImages && photoImages['p1Reel' + m[1]];
        const pPath = (c) => asymRectPath(c, x + 6, y + 8, w - 12, 100, 12, 4, 12, 4);
        if (rImg && rImg.complete && rImg.naturalWidth > 0) {
          drawCoverPhotoPath(ctx, x + 6, y + 8, w - 12, 100, pPath, rImg, isOdd ? '#B4D3C3' : '#DFC780');
          drawReelsIcon(ctx, x + w - 26, y + 13, 15, '#FFFFFF');
          drawIgActionBar(ctx, x + 12, y + 126, w - 24, 0.62, p, false);
          ctx.fillStyle = isOdd ? '#DCEAE2' : '#EAE0BE';
          ctx.fillRect(x + 10, y + 140, w - 20, 1);
        } else {
          drawEmptyPhotoWellPath(ctx, x + 8, y + 10, w - 16, h - 18, (c) => asymRectPath(c, x + 8, y + 10, w - 16, h - 18, 12, 4, 12, 4), p);
          drawReelsIcon(ctx, x + w - 38, y + 20, 22, '#FFFFFF');
        }
        break;
      }

      case 'ig-bio-card': {
        const bioPath = (c) => chamferRectPath(c, x, y, w, h, 0, 26, 0, 18, 18);
        drawFloatingShapeCard(ctx, bioPath, makeCardSurfaceGrad(ctx, x, y, w, h), scale, '#D3E2DA', 2.5);
        ctx.save();
        bioPath(ctx);
        ctx.clip();
        ctx.fillStyle = '#EDF7F2';
        ctx.fillRect(x, y, w, 66);
        ctx.fillStyle = makeIgGrad(ctx, x, y, x + w, y, p);
        ctx.fillRect(x, y, w, 7);
        ctx.restore();

        drawMiniAvatar(ctx, x + 36, y + 38, 18, p, logoImage);
        ctx.fillStyle = '#D6E4DD';
        ctx.fillRect(x + 16, y + 66, w - 32, 1.5);

        ctx.save();
        setShadow(ctx, 8, 0, 3, 'rgba(6, 40, 29, 0.22)', scale);
        roundRectPath(ctx, x + w - 270, y + 20, 250, 34, 17);
        ctx.fillStyle = makeEmeraldHeaderGrad(ctx, x + w - 270, y + 20, 250, 34);
        ctx.fill();
        clearShadow(ctx);
        drawGlassSheen(ctx, x + w - 270, y + 20, 250, 34, 17);
        ctx.restore();

        // Leaf-cut Visi banner with vertical gold left bar
        const visiPath = (c) => asymRectPath(c, x + 20, y + 74, w - 40, 62, 16, 4, 16, 4);
        ctx.save();
        visiPath(ctx);
        const vg = ctx.createLinearGradient(x + 20, y + 74, x + w - 20, y + 136);
        vg.addColorStop(0, '#FFF8DF');
        vg.addColorStop(1, '#F9EBC0');
        ctx.fillStyle = vg;
        ctx.fill();
        ctx.save();
        visiPath(ctx);
        ctx.clip();
        ctx.fillStyle = makeGoldMetalGrad(ctx, 0, y + 74, 0, y + 136);
        ctx.fillRect(x + 20, y + 74, 5, 62);
        ctx.restore();
        visiPath(ctx);
        ctx.lineWidth = 2;
        ctx.strokeStyle = makeGoldMetalGrad(ctx, x + 20, 0, x + w - 20, 0);
        ctx.stroke();
        ctx.restore();

        // Left: Chamfered Syarat Pendaftaran card
        const syPath = (c) => chamferRectPath(c, x + 20, y + 144, 398, 182, 0, 18, 0, 0, 10);
        ctx.save();
        syPath(ctx);
        ctx.fillStyle = '#ECF4F0';
        ctx.fill();
        ctx.save();
        syPath(ctx);
        ctx.clip();
        ctx.fillStyle = makeEmeraldHeaderGrad(ctx, x + 20, y + 144, 398, 30);
        ctx.fillRect(x + 20, y + 144, 398, 30);
        drawHeaderGlassSheen(ctx, x + 20, y + 144, 398, 30);
        ctx.fillStyle = makeGoldMetalGrad(ctx, x + 20, 0, x + 418, 0);
        ctx.fillRect(x + 20, y + 174, 398, 3);
        ctx.restore();
        syPath(ctx);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#C2D9CD';
        ctx.stroke();
        ctx.restore();

        // Right: Leaf-cut Gelombang 1 & Gelombang 2 stacked emerald cards
        [y + 144, y + 240].forEach((gy) => {
          const gx = x + 430, gw = 270, gh = 86;
          ctx.save();
          setShadow(ctx, 8, 0, 3, 'rgba(6, 40, 29, 0.2)', scale);
          asymRectPath(ctx, gx, gy, gw, gh, 16, 5, 16, 5);
          ctx.fillStyle = makeEmeraldHeaderGrad(ctx, gx, gy, gw, gh);
          ctx.fill();
          clearShadow(ctx);
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = makeGoldMetalGrad(ctx, gx, gy, gx + gw, gy + gh);
          ctx.stroke();
          ctx.save();
          asymRectPath(ctx, gx + 6, gy + 6, gw - 12, gh - 12, 11, 3, 11, 3);
          ctx.strokeStyle = '#F6CF4E';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([6, 5]);
          ctx.stroke();
          ctx.restore();
          roundRectPath(ctx, gx + 24, gy + 12, gw - 48, 28, 14);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.restore();
        });

        const btnY = y + 336, btnH = 40, bw = (w - 60) / 3;
        // Follow button (glossy IG Blue)
        ctx.save();
        setShadow(ctx, 8, 0, 3, 'rgba(0, 149, 246, 0.28)', scale);
        roundRectPath(ctx, x + 20, btnY, bw, btnH, 10);
        const bg = ctx.createLinearGradient(x + 20, btnY, x + 20, btnY + btnH);
        bg.addColorStop(0, '#29A8FF');
        bg.addColorStop(1, '#0077CC');
        ctx.fillStyle = bg;
        ctx.fill();
        clearShadow(ctx);
        drawGlassSheen(ctx, x + 20, btnY, bw, btnH, 10);
        ctx.restore();

        // Daftar SPMB button (glossy Emerald + gold bevel)
        ctx.save();
        setShadow(ctx, 8, 0, 3, 'rgba(6, 40, 29, 0.28)', scale);
        roundRectPath(ctx, x + 30 + bw, btnY, bw, btnH, 10);
        ctx.fillStyle = makeEmeraldHeaderGrad(ctx, x + 30 + bw, btnY, bw, btnH);
        ctx.fill();
        clearShadow(ctx);
        drawGlassSheen(ctx, x + 30 + bw, btnY, bw, btnH, 10);
        roundRectPath(ctx, x + 30 + bw, btnY, bw, btnH, 10);
        ctx.lineWidth = 2;
        ctx.strokeStyle = makeGoldMetalGrad(ctx, x + 30 + bw, 0, x + 30 + bw * 2, 0);
        ctx.stroke();
        ctx.restore();

        // Kontak button
        roundRectPath(ctx, x + 40 + bw * 2, btnY, bw, btnH, 10);
        ctx.fillStyle = '#EBF0EE';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#CFDAD5';
        ctx.stroke();
        break;
      }

      case 'ig-section-bar': {
        const barPath = (c) => chamferRectPath(c, x, y, w, h, 0, 16, 0, 12, 10);
        ctx.save();
        setShadow(ctx, 14, 0, 5, 'rgba(2, 16, 11, 0.36)', scale);
        barPath(ctx);
        ctx.fillStyle = makeEmeraldHeaderGrad(ctx, x, y, w, h);
        ctx.fill();
        clearShadow(ctx);
        ctx.save();
        barPath(ctx);
        ctx.clip();
        drawHeaderGlassSheen(ctx, x, y, w, h);
        // Slanted parallelogram IG-gradient left tab
        ctx.fillStyle = makeIgGrad(ctx, x, y + h, x + 16, y, p);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 20, y);
        ctx.lineTo(x + 12, y + h);
        ctx.lineTo(x, y + h);
        ctx.closePath();
        ctx.fill();
        // Subtle golden chevron accents near right edge
        ctx.strokeStyle = 'rgba(246, 207, 78, 0.28)';
        ctx.lineWidth = 2;
        for (let ci = 0; ci < 2; ci++) {
          const cx0 = x + w - 44 + ci * 12;
          ctx.beginPath();
          ctx.moveTo(cx0, y + 6);
          ctx.lineTo(cx0 + 8, y + h / 2);
          ctx.lineTo(cx0, y + h - 6);
          ctx.stroke();
        }
        ctx.restore();
        barPath(ctx);
        ctx.lineWidth = 2;
        ctx.strokeStyle = makeGoldMetalGrad(ctx, x, 0, x + w, 0);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'ig-major-post': {
        const isRpl = slot.id === 'p2-major-rpl';
        const ph = slot.inner.photo;
        const photoKey = isRpl ? 'p2MajorRpl' : slot.id === 'p2-major-tbsm' ? 'p2MajorTbsm' : null;
        const img = photoKey && photoImages && photoImages[photoKey];

        if (isRpl) {
          const cardPath = (c) => chamferRectPath(c, x, y, w, h, 0, 24, 0, 0, 18);
          drawFloatingShapeCard(ctx, cardPath, makeLinearVGrad(ctx, y, y + h, '#FFFFFF', '#E6F6EE'), scale, '#B8D9C8', 2.5);
          ctx.save();
          cardPath(ctx);
          ctx.clip();
          ctx.fillStyle = '#E3F4EC';
          ctx.fillRect(x, y, w, 46);
          ctx.fillStyle = '#157051';
          ctx.fillRect(x, y, w, 4);
          ctx.restore();
          drawMiniAvatar(ctx, x + 28, y + 23, 13, p, logoImage);
          drawMiniMenuDots(ctx, x + w - 34, y + 23, 2.5, p.igInk);
          const phPath = (c) => chamferRectPath(c, ph.x, ph.y, ph.w, ph.h, 0, 14, 0, 0, 10);
          if (img && img.complete && img.naturalWidth > 0) {
            drawCoverPhotoPath(ctx, ph.x, ph.y, ph.w, ph.h, phPath, img, '#A8CFC0');
          } else {
            drawEmptyPhotoWellPath(ctx, ph.x, ph.y, ph.w, ph.h, phPath, p);
          }
          drawMultiPhotoIcon(ctx, ph.x + ph.w - 30, ph.y + 10, 18, '#FFFFFF');
          drawIgActionBar(ctx, x + 16, y + 232, w - 32, 0.88, p, false);

          ctx.save();
          chamferRectPath(ctx, x + 14, y + 258, 104, 34, 0, 10, 0, 0, 6);
          ctx.fillStyle = makeEmeraldHeaderGrad(ctx, x + 14, y + 258, 104, 34);
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = '#6EE7B7';
          ctx.stroke();
          ctx.restore();

          const dPath = (c) => chamferRectPath(c, x + 14, y + 300, w - 28, 64, 0, 0, 12, 0, 8);
          ctx.save();
          dPath(ctx);
          ctx.fillStyle = '#E7F4EE';
          ctx.fill();
          ctx.save();
          dPath(ctx);
          ctx.clip();
          ctx.fillStyle = '#157051';
          ctx.fillRect(x + 14, y + 300, 4, 64);
          ctx.restore();
          dPath(ctx);
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = '#B8D9C8';
          ctx.stroke();
          ctx.restore();
        } else {
          const cardPath = (c) => asymRectPath(c, x, y, w, h, 22, 6, 22, 6);
          drawFloatingShapeCard(ctx, cardPath, makeLinearVGrad(ctx, y, y + h, '#FFFFFF', '#FCF5DF'), scale, '#DFC782', 2.5);
          ctx.save();
          cardPath(ctx);
          ctx.clip();
          ctx.fillStyle = '#FBF2D6';
          ctx.fillRect(x, y, w, 46);
          ctx.fillStyle = makeGoldMetalGrad(ctx, x, 0, x + w, 0);
          ctx.fillRect(x, y, w, 4);
          ctx.restore();
          drawMiniAvatar(ctx, x + 28, y + 23, 13, p, logoImage);
          drawMiniMenuDots(ctx, x + w - 34, y + 23, 2.5, p.igInk);
          const phPath = (c) => asymRectPath(c, ph.x, ph.y, ph.w, ph.h, 14, 4, 14, 4);
          if (img && img.complete && img.naturalWidth > 0) {
            drawCoverPhotoPath(ctx, ph.x, ph.y, ph.w, ph.h, phPath, img, '#D8BC6C');
          } else {
            drawEmptyPhotoWellPath(ctx, ph.x, ph.y, ph.w, ph.h, phPath, p);
          }
          drawMultiPhotoIcon(ctx, ph.x + ph.w - 30, ph.y + 10, 18, '#FFFFFF');
          drawIgActionBar(ctx, x + 16, y + 232, w - 32, 0.88, p, false);

          ctx.save();
          asymRectPath(ctx, x + 14, y + 258, 104, 34, 10, 3, 10, 3);
          ctx.fillStyle = makeEmeraldHeaderGrad(ctx, x + 14, y + 258, 104, 34);
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = makeGoldMetalGrad(ctx, x + 14, 0, x + 118, 0);
          ctx.stroke();
          ctx.restore();
          // Twin subtle slanted gold racing stripes to the right of TBSM badge
          fillPolygon(ctx, [[x + 132, y + 266], [x + 140, y + 266], [x + 135, y + 284], [x + 127, y + 284]], '#EAB308', 0.65);
          fillPolygon(ctx, [[x + 146, y + 266], [x + 154, y + 266], [x + 149, y + 284], [x + 141, y + 284]], '#F6CF4E', 0.45);

          const dPath = (c) => asymRectPath(c, x + 14, y + 300, w - 28, 64, 12, 4, 12, 4);
          ctx.save();
          dPath(ctx);
          ctx.fillStyle = '#F8F1DA';
          ctx.fill();
          ctx.save();
          dPath(ctx);
          ctx.clip();
          ctx.fillStyle = makeGoldMetalGrad(ctx, 0, y + 300, 0, y + 364);
          ctx.fillRect(x + 14, y + 300, 4, 64);
          ctx.restore();
          dPath(ctx);
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = '#DEC67E';
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case 'ig-hero-window': {
        // Warm golden halo behind flagship window
        ctx.save();
        setShadow(ctx, 40, 0, 16, 'rgba(1, 14, 9, 0.58)', scale);
        roundRectPath(ctx, x, y, w, h, r);
        ctx.fillStyle = makeCardSurfaceGrad(ctx, x, y, w, h);
        ctx.fill();
        clearShadow(ctx);

        ctx.save();
        roundRectPath(ctx, x, y, w, h, r);
        ctx.clip();
        const spot = ctx.createRadialGradient(x + w / 2, y + 155, 20, x + w / 2, y + 155, 640);
        spot.addColorStop(0, 'rgba(246, 207, 78, 0.14)');
        spot.addColorStop(1, 'rgba(246, 207, 78, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(x, y + 46, w, 240);
        ctx.fillStyle = makeEmeraldHeaderGrad(ctx, x, y, w, 46);
        ctx.fillRect(x, y, w, 46);
        drawHeaderGlassSheen(ctx, x, y, w, 46);
        ctx.fillStyle = makeIgGrad(ctx, x, y, x + w, y, p);
        ctx.fillRect(x, y + 46, w, 5);
        // Subtle gradient tint in lower content area
        const cg = ctx.createLinearGradient(x, y + 216, x, y + h);
        cg.addColorStop(0, '#F5FAF7');
        cg.addColorStop(1, '#E6F0EB');
        ctx.fillStyle = cg;
        ctx.fillRect(x, y + 216, w, h - 216);
        ctx.restore();

        // Double-bevel metallic gold border + inner gold corner L-brackets
        roundRectPath(ctx, x, y, w, h, r);
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = makeGoldMetalGrad(ctx, x, y, x + w, y + h);
        ctx.stroke();
        roundRectPath(ctx, x + 5, y + 5, w - 10, h - 10, Math.max(8, r - 5));
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = 'rgba(255, 241, 168, 0.45)';
        ctx.stroke();
        drawCornerBrackets(ctx, x, y, w, h, 14, 22, '#EAB308', 2.2);

        // Back chevron + menu dots
        ctx.save();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(x + 36, y + 16);
        ctx.lineTo(x + 28, y + 23);
        ctx.lineTo(x + 36, y + 30);
        ctx.stroke();
        ctx.restore();
        drawMiniMenuDots(ctx, x + w - 44, y + 23, 3, '#FFFFFF');
        ctx.restore();
        break;
      }

      case 'ig-avatar-ring': {
        const hasLogo = !!(logoImage && logoImage.complete && logoImage.naturalWidth > 0);
        drawStoryRing(ctx, x + w / 2, y + h / 2, w / 2, 9, 9, p, !hasLogo, scale);
        if (hasLogo) {
          drawCircularLogo(ctx, x + w / 2, y + h / 2 + 1, w / 2 - 11, (w / 2 - 9) * 1.74, logoImage);
        }
        break;
      }

      case 'ig-profile-info': {
        ctx.fillStyle = '#DFE7E3';
        ctx.fillRect(x, y + 111, w, 1.5);
        ctx.fillRect(x + 290, y + 119, 1.5, 30);
        ctx.fillRect(x + 600, y + 119, 1.5, 30);
        break;
      }

      case 'accreditation-badge': {
        const accPath = (c) => chamferRectPath(c, x, y, w, h, 14, 14, 14, 14, 0);
        ctx.save();
        setShadow(ctx, 16, 0, 6, 'rgba(6, 40, 29, 0.16)', scale);
        accPath(ctx);
        const ag = ctx.createRadialGradient(x + w / 2, y + 98, 8, x + w / 2, y + 98, 110);
        ag.addColorStop(0, '#FFFDF3');
        ag.addColorStop(1, '#F7F0D6');
        ctx.fillStyle = ag;
        ctx.fill();
        clearShadow(ctx);

        ctx.save();
        accPath(ctx);
        ctx.clip();
        ctx.fillStyle = makeEmeraldHeaderGrad(ctx, x, y, w, 40);
        ctx.fillRect(x, y, w, 40);
        drawHeaderGlassSheen(ctx, x, y, w, 40);
        ctx.fillStyle = makeGoldMetalGrad(ctx, x, 0, x + w, 0);
        ctx.fillRect(x, y + 40, w, 5);
        ctx.restore();

        accPath(ctx);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = makeGoldMetalGrad(ctx, x, y, x + w, y + h);
        ctx.stroke();
        chamferRectPath(ctx, x + 5, y + 5, w - 10, h - 10, 11, 11, 11, 11, 0);
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(196, 143, 10, 0.35)';
        ctx.stroke();

        // 16-ray golden sunburst + concentric prestige rings behind huge A
        drawSunburstRays(ctx, x + w / 2, y + 98, 34, 60, 16, '#C48F0A', 0.16);
        ctx.strokeStyle = 'rgba(196, 143, 10, 0.24)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x + w / 2, y + 98, 46, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(10, 62, 45, 0.16)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(x + w / 2, y + 98, 52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'ig-tabs-bar':
        ctx.fillStyle = '#D6DFDA';
        ctx.fillRect(x, y + 2, w, 1.5);
        ctx.fillStyle = p.bgPrimary;
        ctx.fillRect(x + w / 2 - 90, y + 1, 180, 4);
        drawGridIcon(ctx, x + w / 2 - 64, y + 10, 14, p.bgPrimary);
        drawReelsIcon(ctx, x + w / 2 + 236, y + 9, 15, p.igMuted);
        break;

      case 'beasiswa-box': {
        const bPath = (c) => chamferRectPath(c, x, y, w, h, 0, 24, 0, 0, 16);
        ctx.save();
        setShadow(ctx, 16, 0, 6, 'rgba(6, 40, 29, 0.14)', scale);
        bPath(ctx);
        ctx.fillStyle = makeLinearVGrad(ctx, y, y + h, '#FFFDF5', '#FBF3DC');
        ctx.fill();
        clearShadow(ctx);

        ctx.save();
        bPath(ctx);
        ctx.clip();
        ctx.fillStyle = makeEmeraldHeaderGrad(ctx, x, y, w, 56);
        ctx.fillRect(x, y, w, 56);
        drawHeaderGlassSheen(ctx, x, y, w, 56);
        ctx.fillStyle = makeGoldMetalGrad(ctx, x, 0, x + w, 0);
        ctx.fillRect(x, y + 56, w, 6.5);
        ctx.restore();

        bPath(ctx);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#D8C27E';
        ctx.stroke();

        // Academic graduation-cap watermark
        drawGradCapWatermark(ctx, x + w - 58, y + 112, 52, '#0A3E2D', 0.08);

        // Leaf-cut dark emerald POTONGAN BIAYA card
        const insetPath = (c) => asymRectPath(c, x + 16, y + 166, w - 32, 156, 18, 5, 18, 5);
        insetPath(ctx);
        const dg = ctx.createLinearGradient(x + 16, y + 166, x + w - 16, y + 322);
        dg.addColorStop(0, '#0D4D38');
        dg.addColorStop(1, '#041F16');
        ctx.fillStyle = dg;
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = makeGoldMetalGrad(ctx, x + 16, 0, x + w - 16, 0);
        ctx.stroke();

        // 12-lobe scalloped metallic gold seal behind %
        drawScallopedBadge(ctx, x + 48, y + 191, 17, 13.5, 12, makeGoldMetalGrad(ctx, x + 31, y + 174, x + 65, y + 208));
        ctx.restore();
        break;
      }

      case 'fasilitas-box': {
        ctx.save();
        setShadow(ctx, 16, 0, 6, 'rgba(6, 40, 29, 0.14)', scale);
        roundRectPath(ctx, x, y, w, h, 18);
        ctx.fillStyle = makeLinearVGrad(ctx, y, y + h, '#FFFFFF', '#F0F8F4');
        ctx.fill();
        clearShadow(ctx);

        ctx.save();
        roundRectPath(ctx, x, y, w, h, 18);
        ctx.clip();
        const fhGrad = ctx.createLinearGradient(x, y, x, y + 56);
        fhGrad.addColorStop(0, '#17805C');
        fhGrad.addColorStop(1, '#0B4A35');
        ctx.fillStyle = fhGrad;
        ctx.fillRect(x, y, w, 56);
        drawHeaderGlassSheen(ctx, x, y, w, 56);
        ctx.fillStyle = makeGoldMetalGrad(ctx, x, 0, x + w, 0);
        ctx.fillRect(x, y + 56, w, 6.5);
        ctx.restore();

        roundRectPath(ctx, x, y, w, h, 18);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#BBD3C7';
        ctx.stroke();

        roundRectPath(ctx, x + 16, y + 74, w - 32, h - 90, 12);
        ctx.fillStyle = '#ECF4F0';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#C2D9CD';
        ctx.stroke();

        // 6 alternating soft-mint zebra pill strips
        for (let zi = 0; zi < 6; zi++) {
          roundRectPath(ctx, x + 22, y + 91 + zi * 38, w - 44, 28, 7);
          ctx.fillStyle = zi % 2 === 0 ? '#E2F2EA' : '#F4FAF7';
          ctx.fill();
        }
        // Vertical center column divider
        ctx.fillStyle = '#C5DCD0';
        ctx.fillRect(x + 222, y + 84, 1.5, h - 110);
        ctx.restore();
        break;
      }

      case 'kegiatan-box': {
        const kPath = (c) => asymRectPath(c, x, y, w, h, 22, 6, 22, 6);
        ctx.save();
        setShadow(ctx, 16, 0, 6, 'rgba(6, 40, 29, 0.14)', scale);
        kPath(ctx);
        ctx.fillStyle = makeLinearVGrad(ctx, y, y + h, '#FFFFFF', '#EDF6F1');
        ctx.fill();
        clearShadow(ctx);

        ctx.save();
        kPath(ctx);
        ctx.clip();
        ctx.fillStyle = makeEmeraldHeaderGrad(ctx, x, y, w, 56);
        ctx.fillRect(x, y, w, 56);
        drawHeaderGlassSheen(ctx, x, y, w, 56);
        ctx.fillStyle = makeGoldMetalGrad(ctx, x, 0, x + w, 0);
        ctx.fillRect(x, y + 56, w, 6.5);
        ctx.restore();

        kPath(ctx);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#BBD3C7';
        ctx.stroke();

        const kinPath = (c) => asymRectPath(c, x + 16, y + 74, w - 32, h - 90, 16, 5, 16, 5);
        kinPath(ctx);
        ctx.fillStyle = '#ECF5F0';
        ctx.fill();
        ctx.save();
        kinPath(ctx);
        ctx.clip();
        ctx.fillStyle = makeGoldMetalGrad(ctx, 0, y + 74, 0, y + h - 16);
        ctx.fillRect(x + 16, y + 74, 5, h - 90);
        ctx.restore();
        kinPath(ctx);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#C2D9CD';
        ctx.stroke();

        // Delicate row divider hairlines between 9 items
        ctx.fillStyle = '#D4E4DC';
        for (let ri = 0; ri < 8; ri++) {
          ctx.fillRect(x + 34, y + 106 + ri * 26.5, w - 62, 1);
        }
        ctx.restore();
        break;
      }

      case 'action-strip': {
        const asPath = (c) => chamferRectPath(c, x, y, w, h, 0, 0, 18, 18, 18);
        ctx.save();
        setShadow(ctx, 18, 0, 8, 'rgba(3, 20, 14, 0.25)', scale);
        asPath(ctx);
        const g = ctx.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, '#041D15');
        g.addColorStop(0.5, '#0D4B37');
        g.addColorStop(1, '#041D15');
        ctx.fillStyle = g;
        ctx.fill();
        clearShadow(ctx);

        ctx.save();
        asPath(ctx);
        ctx.clip();
        // Subtle diagonal emerald-gold light beams inside dock
        fillPolygon(ctx, [[x + 180, y], [x + 340, y], [x + 210, y + h], [x + 50, y + h]], '#F6CF4E', 0.06);
        fillPolygon(ctx, [[x + 680, y], [x + 860, y], [x + 730, y + h], [x + 550, y + h]], '#34D399', 0.07);
        fillPolygon(ctx, [[x + 1120, y], [x + 1290, y], [x + 1160, y + h], [x + 990, y + h]], '#F6CF4E', 0.06);
        ctx.fillStyle = makeIgGrad(ctx, x, y, x + w, y, p);
        ctx.fillRect(x, y, w, 7);
        drawHeaderGlassSheen(ctx, x, y + 7, w, h * 0.4);
        ctx.restore();

        asPath(ctx);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = makeGoldMetalGrad(ctx, x, 0, x + w, 0);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'info-callout':
        ctx.save();
        ctx.strokeStyle = p.goldBright;
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(x + 4, y + 74); ctx.lineTo(x + w - 8, y + 74);
        ctx.moveTo(x + w - 20, y + 64); ctx.lineTo(x + w - 6, y + 74); ctx.lineTo(x + w - 20, y + 84);
        ctx.stroke();
        ctx.restore();
        break;

      case 'logo-rect':
        ctx.save();
        setShadow(ctx, 10, 0, 4, 'rgba(0,0,0,0.22)', scale);
        roundRectPath(ctx, x, y, w, h, r);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        clearShadow(ctx);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = makeGoldMetalGrad(ctx, x, y, x + w, y + h);
        ctx.stroke();
        if (slot.id === 'p3-smk-bisa' && photoImages && photoImages.p3SmkBisa && photoImages.p3SmkBisa.complete && photoImages.p3SmkBisa.naturalWidth > 0) {
          const bImg = photoImages.p3SmkBisa;
          const maxW = w - 24;
          const maxH = h - 20;
          const imgRatio = bImg.naturalWidth / bImg.naturalHeight;
          const boxRatio = maxW / maxH;
          let dw = maxW, dh = maxH;
          if (imgRatio > boxRatio) {
            dh = maxW / imgRatio;
          } else {
            dw = maxH * imgRatio;
          }
          const dx = x + (w - dw) / 2;
          const dy = y + (h - dh) / 2;
          ctx.drawImage(bImg, dx, dy, dw, dh);
        } else {
          drawDashedRect(ctx, x + 12, y + 12, w - 24, h - 24, 8, '#C8DDD2', 1.8, [8, 6]);
        }
        ctx.restore();
        break;

      case 'ig-qr-nametag': {
        const qrPath = (c) => chamferRectPath(c, x, y, w, h, 0, 0, 18, 0, 14);
        ctx.save();
        setShadow(ctx, 14, 0, 5, 'rgba(0,0,0,0.28)', scale);
        qrPath(ctx);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        clearShadow(ctx);

        ctx.save();
        qrPath(ctx);
        ctx.clip();
        ctx.fillStyle = makeIgGrad(ctx, x, y + 36, x + w, y, p);
        ctx.fillRect(x, y, w, 36);
        drawGlassSheen(ctx, x, y, w, 36, 0);
        ctx.restore();

        qrPath(ctx);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#D8C37D';
        ctx.stroke();

        const qs = 172, qx = x + (w - qs) / 2, qy = y + 44;
        drawCornerBrackets(ctx, qx, qy, qs, qs, 8, 26, p.bgPrimary, 4);
        if (slot.id === 'p3-qr' && photoImages && photoImages.p3Qr && photoImages.p3Qr.complete && photoImages.p3Qr.naturalWidth > 0) {
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(photoImages.p3Qr, qx + 14, qy + 14, qs - 28, qs - 28);
          ctx.restore();
        } else {
          drawDashedRect(ctx, qx + 22, qy + 22, qs - 44, qs - 44, 6, '#C8DDD2', 1.8, [7, 7]);
        }
        ctx.restore();
        break;
      }

      case 'contact-title':
        ctx.save();
        setShadow(ctx, 10, 0, 3, 'rgba(0,0,0,0.2)', scale);
        roundRectPath(ctx, x, y, w, h, r);
        ctx.fillStyle = makeGoldMetalGrad(ctx, x, y, x + w, y);
        ctx.fill();
        clearShadow(ctx);
        drawGlassSheen(ctx, x, y, w, h, r);
        ctx.restore();
        break;

      case 'contact-card': {
        const isIgCard = slot.id === 'p3-contact-6';
        const cPath = (c) => asymRectPath(c, x, y, w, h, 16, 5, 16, 5);
        ctx.save();
        setShadow(ctx, 8, 0, 3, 'rgba(0,0,0,0.16)', scale);
        cPath(ctx);
        ctx.fillStyle = makeLinearVGrad(ctx, y, y + h, '#FFFFFF', isIgCard ? '#FCF0F6' : '#ECF6F1');
        ctx.fill();
        clearShadow(ctx);
        ctx.save();
        cPath(ctx);
        ctx.clip();
        ctx.fillStyle = isIgCard ? makeIgGrad(ctx, x, y + h, x, y, p) : '#157051';
        ctx.fillRect(x + w - 4.5, y, 4.5, h);
        ctx.restore();
        cPath(ctx);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = isIgCard ? '#E6C2D4' : '#C5DCD0';
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'p3-cta-bar': {
        const cx0 = x + 384, cy0 = y, cw = 640, ch = 46, cr = 23;
        const midY = cy0 + ch / 2;

        // Flanking metallic gold ornamental rails & diamonds
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = makeGoldMetalGrad(ctx, x + 14, 0, cx0 - 30, 0);
        ctx.fillRect(x + 14, midY - 1, cx0 - 30 - (x + 14), 2);
        ctx.fillStyle = makeGoldMetalGrad(ctx, cx0 + cw + 30, 0, x + w - 14, 0);
        ctx.fillRect(cx0 + cw + 30, midY - 1, x + w - 14 - (cx0 + cw + 30), 2);
        ctx.restore();
        fillPolygon(ctx, [[cx0 - 20, midY - 5.5], [cx0 - 14.5, midY], [cx0 - 20, midY + 5.5], [cx0 - 25.5, midY]], makeGoldMetalGrad(ctx, cx0 - 25.5, midY - 5.5, cx0 - 14.5, midY + 5.5), 1);
        fillPolygon(ctx, [[cx0 + cw + 20, midY - 5.5], [cx0 + cw + 25.5, midY], [cx0 + cw + 20, midY + 5.5], [cx0 + cw + 14.5, midY]], makeGoldMetalGrad(ctx, cx0 + cw + 14.5, midY - 5.5, cx0 + cw + 25.5, midY + 5.5), 1);

        // Centered grand split-ribbon CTA pill
        ctx.save();
        setShadow(ctx, 12, 0, 4, 'rgba(6, 40, 29, 0.28)', scale);
        roundRectPath(ctx, cx0, cy0, cw, ch, cr);
        ctx.fillStyle = makeLinearVGrad(ctx, cy0, cy0 + ch, '#FFFDF2', '#FEF0C7');
        ctx.fill();
        clearShadow(ctx);

        ctx.save();
        roundRectPath(ctx, cx0, cy0, cw, ch, cr);
        ctx.clip();
        const leftGrad = ctx.createLinearGradient(0, cy0, 0, cy0 + ch);
        leftGrad.addColorStop(0, '#188A63');
        leftGrad.addColorStop(0.55, '#0B4A35');
        leftGrad.addColorStop(1, '#06281D');
        fillPolygon(ctx, [
          [cx0, cy0],
          [cx0 + 332, cy0],
          [cx0 + 314, cy0 + ch],
          [cx0, cy0 + ch],
        ], leftGrad, 1);
        fillPolygon(ctx, [
          [cx0 + 330, cy0],
          [cx0 + 336, cy0],
          [cx0 + 318, cy0 + ch],
          [cx0 + 312, cy0 + ch],
        ], makeGoldMetalGrad(ctx, cx0 + 312, cy0, cx0 + 336, cy0 + ch), 1);
        const sheen = ctx.createLinearGradient(0, cy0, 0, cy0 + 23);
        sheen.addColorStop(0, 'rgba(255,255,255,0.28)');
        sheen.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sheen;
        ctx.fillRect(cx0, cy0, cw, 23);
        ctx.restore();

        roundRectPath(ctx, cx0, cy0, cw, ch, cr);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = makeGoldMetalGrad(ctx, cx0, cy0, cx0 + cw, cy0 + ch);
        ctx.stroke();

        // Left gold arrow-circle CTA icon
        const iconG = ctx.createLinearGradient(0, midY - 12.5, 0, midY + 12.5);
        iconG.addColorStop(0, '#FFE588');
        iconG.addColorStop(1, '#D99B06');
        ctx.fillStyle = iconG;
        ctx.beginPath();
        ctx.arc(cx0 + 28, midY, 12.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#06281D';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(cx0 + 25.5, cy0 + 17.8);
        ctx.lineTo(cx0 + 31.8, midY);
        ctx.lineTo(cx0 + 25.5, cy0 + 28.2);
        ctx.stroke();

        // Right crimson live-urgency dot
        ctx.fillStyle = 'rgba(220, 38, 38, 0.22)';
        ctx.beginPath();
        ctx.arc(cx0 + 349, midY, 8.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.arc(cx0 + 349, midY, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'ig-explore-card': {
        const exPath = (c) => chamferRectPath(c, x, y, w, h, 0, 24, 0, 0, 18);
        drawFloatingShapeCard(ctx, exPath, makeCardSurfaceGrad(ctx, x, y, w, h), scale, '#C7DBD1', 2.5);
        ctx.save();
        exPath(ctx);
        ctx.clip();
        ctx.fillStyle = '#EBF6F0';
        ctx.fillRect(x, y, w, 44);
        ctx.fillStyle = makeGoldMetalGrad(ctx, x, 0, x + w, 0);
        ctx.fillRect(x, y + 43, w, 2);
        ctx.restore();
        drawGridIcon(ctx, x + 20, y + 17, 16, p.bgPrimary);

        const lx = x + 14, ly = y + 54, lw = w - 28, lh = 152;
        const lPath = (c) => chamferRectPath(c, lx, ly, lw, lh, 0, 18, 0, 0, 10);
        const lapImg = photoImages && photoImages.p4Lapangan;
        if (lapImg && lapImg.complete && lapImg.naturalWidth > 0) {
          ctx.save();
          lPath(ctx);
          ctx.clip();
          const visH = lh - 26;
          const sc = Math.max(lw / lapImg.naturalWidth, visH / lapImg.naturalHeight);
          const dw = lapImg.naturalWidth * sc;
          const dh = lapImg.naturalHeight * sc;
          ctx.drawImage(lapImg, lx + (lw - dw) / 2, ly + (visH - dh) / 2, dw, dh);
          ctx.restore();
        } else {
          drawEmptyPhotoWellPath(ctx, lx, ly, lw, lh, lPath, p);
        }
        drawMultiPhotoIcon(ctx, lx + lw - 32, ly + 10, 19, '#FFFFFF');
        ctx.save();
        lPath(ctx);
        ctx.clip();
        ctx.fillStyle = makeEmeraldHeaderGrad(ctx, lx, ly + lh - 28, lw, 28);
        ctx.fillRect(lx, ly + lh - 28, lw, 28);
        ctx.fillStyle = makeGoldMetalGrad(ctx, lx, 0, lx + lw, 0);
        ctx.fillRect(lx, ly + lh - 28, lw, 3.5);
        ctx.restore();
        ctx.save();
        lPath(ctx);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#B8D4C5';
        ctx.stroke();
        ctx.restore();

        const sw = (w - 42) / 2, sy = y + 216, sh = 128;
        for (let i = 0; i < 2; i++) {
          const sx = x + 14 + i * (sw + 14);
          const sPath = (c) => asymRectPath(c, sx, sy, sw, sh, 16, 5, 16, 5);
          const fImg = photoImages && photoImages[i === 0 ? 'p4LabRpl' : 'p4LabTbsm'];
          if (fImg && fImg.complete && fImg.naturalWidth > 0) {
            ctx.save();
            sPath(ctx);
            ctx.clip();
            const visH = sh - 26;
            const sc = Math.max(sw / fImg.naturalWidth, visH / fImg.naturalHeight);
            const dw = fImg.naturalWidth * sc;
            const dh = fImg.naturalHeight * sc;
            ctx.drawImage(fImg, sx + (sw - dw) / 2, sy + (visH - dh) / 2, dw, dh);
            ctx.restore();
          } else {
            drawEmptyPhotoWellPath(ctx, sx, sy, sw, sh, sPath, p);
          }
          drawMultiPhotoIcon(ctx, sx + sw - 30, sy + 10, 17, '#FFFFFF');
          ctx.save();
          sPath(ctx);
          ctx.clip();
          ctx.fillStyle = makeEmeraldHeaderGrad(ctx, sx, sy + sh - 26, sw, 26);
          ctx.fillRect(sx, sy + sh - 26, sw, 26);
          ctx.fillStyle = makeGoldMetalGrad(ctx, sx, 0, sx + sw, 0);
          ctx.fillRect(sx, sy + sh - 26, sw, 3);
          ctx.restore();
          ctx.save();
          sPath(ctx);
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = '#B8D4C5';
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case 'ig-grid-card': {
        const gPath = (c) => asymRectPath(c, x, y, w, h, 22, 6, 22, 6);
        drawFloatingShapeCard(ctx, gPath, makeCardSurfaceGrad(ctx, x, y, w, h), scale, '#C7DBD1', 2.5);
        ctx.save();
        gPath(ctx);
        ctx.clip();
        ctx.fillStyle = '#F6FAF8';
        ctx.fillRect(x, y, w, 44);
        ctx.restore();
        drawGridIcon(ctx, x + 20, y + 17, 16, p.bgPrimary);
        ctx.fillStyle = '#DFEAE4';
        ctx.fillRect(x + 14, y + 44, w - 28, 1.5);

        // Soft mint frosted tray behind 9 Story Highlights rings
        roundRectPath(ctx, x + 10, y + 49, w - 20, 68, 12);
        ctx.fillStyle = '#EAF5EF';
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = '#CDE0D6';
        ctx.stroke();

        // 9-logo Instagram Story Highlights strip (y+52..y+114)
        for (let i = 0; i < 9; i++) {
          const cx = x + 14 + 30 + i * 79;
          const cy = y + 83;
          const lImg = photoImages && photoImages['p4EkskulLogo' + (i + 1)];
          const hasLogo = !!(lImg && lImg.complete && lImg.naturalWidth > 0);
          drawStoryRing(ctx, cx, cy, 30, 3.6, 3, p, !hasLogo, 0);
          if (hasLogo) {
            ctx.save();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(cx, cy, 26.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            drawCircularLogo(ctx, cx, cy, 25.6, 51, lImg);
          }
        }
        ctx.fillStyle = '#E5EEE9';
        ctx.fillRect(x + 14, y + 122, w - 28, 1);

        // Row 1: 2 big leaf-cut photos (y+129, h=138, w=340, gap=12)
        for (let i = 0; i < 2; i++) {
          const sx = x + 14 + i * 352;
          const img = photoImages && photoImages['p4Ekskul' + (i + 1)];
          const r1Path = (c) => asymRectPath(c, sx, y + 129, 340, 138, 16, 5, 16, 5);
          if (img && img.complete && img.naturalWidth > 0) {
            drawCoverPhotoPath(ctx, sx, y + 129, 340, 138, r1Path, img, '#B8D4C5');
          } else {
            drawEmptyPhotoWellPath(ctx, sx, y + 129, 340, 138, r1Path, p);
          }
          drawReelsIcon(ctx, sx + 340 - 26, y + 138, 16, '#FFFFFF');
        }

        // Row 2: 3 chamfered top-right photos (y+275, h=92, w=224, gap=10)
        for (let i = 0; i < 3; i++) {
          const tx = x + 14 + i * 234;
          const img = photoImages && photoImages['p4Ekskul' + (i + 3)];
          const r2Path = (c) => chamferRectPath(c, tx, y + 275, 224, 92, 0, 12, 0, 0, 8);
          if (img && img.complete && img.naturalWidth > 0) {
            drawCoverPhotoPath(ctx, tx, y + 275, 224, 92, r2Path, img, '#B8D4C5');
          } else {
            drawEmptyPhotoWellPath(ctx, tx, y + 275, 224, 92, r2Path, p);
          }
          drawMultiPhotoIcon(ctx, tx + 224 - 23, y + 282, 13, '#FFFFFF');
        }

        // Row 3: 2 chamfered top-right photos + 1 chamfered TL/BR summary card (y+375, h=90, w=224, gap=10)
        for (let i = 0; i < 2; i++) {
          const tx = x + 14 + i * 234;
          const img = photoImages && photoImages['p4Ekskul' + (i + 6)];
          const r3Path = (c) => chamferRectPath(c, tx, y + 375, 224, 90, 0, 12, 0, 0, 8);
          if (img && img.complete && img.naturalWidth > 0) {
            drawCoverPhotoPath(ctx, tx, y + 375, 224, 90, r3Path, img, '#B8D4C5');
          } else {
            drawEmptyPhotoWellPath(ctx, tx, y + 375, 224, 90, r3Path, p);
          }
          drawMultiPhotoIcon(ctx, tx + 224 - 23, y + 382, 13, '#FFFFFF');
        }
        {
          const cx = x + 482, cy = y + 375, cw = 224, ch = 90;
          const smPath = (c) => chamferRectPath(c, cx, cy, cw, ch, 14, 0, 14, 0, 8);
          ctx.save();
          smPath(ctx);
          ctx.fillStyle = makeEmeraldHeaderGrad(ctx, cx, cy, cw, ch);
          ctx.fill();
          ctx.save();
          smPath(ctx);
          ctx.clip();
          drawHeaderGlassSheen(ctx, cx, cy, cw, ch);
          ctx.fillStyle = makeIgGrad(ctx, cx, cy, cx + cw, cy, p);
          ctx.fillRect(cx, cy, cw, 4);
          ctx.restore();
          smPath(ctx);
          ctx.lineWidth = 2;
          ctx.strokeStyle = makeGoldMetalGrad(ctx, cx, cy, cx + cw, cy + ch);
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case 'ig-story-circle': {
        const m = /^p5-partner-(\d+)$/.exec(slot.id);
        const pImg = m && photoImages && photoImages['p5Partner' + m[1]];
        const hasPartner = !!(pImg && pImg.complete && pImg.naturalWidth > 0);
        // Delicate golden dashed outer halo ring
        ctx.save();
        ctx.strokeStyle = '#F6CF4E';
        ctx.globalAlpha = 0.48;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, w / 2 + 4.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        drawStoryRing(ctx, x + w / 2, y + h / 2, w / 2, 7, 7, p, !hasPartner, scale);
        if (hasPartner) {
          ctx.save();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(x + w / 2, y + h / 2, w / 2 - 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          drawCircularLogo(ctx, x + w / 2, y + h / 2, w / 2 - 8, (w / 2 - 7) * 1.94, pImg);
        }
        break;
      }

      case 'ig-award-post': {
        const awPath = (c) => chamferRectPath(c, x, y, w, h, 0, 20, 0, 0, 14);
        drawFloatingShapeCard(ctx, awPath, makeLinearVGrad(ctx, y, y + h, '#FFFFFF', '#FBF4DF'), scale, '#DFC884', 2.2);
        ctx.save();
        awPath(ctx);
        ctx.clip();
        ctx.fillStyle = makeGoldMetalGrad(ctx, x, 0, x + w, 0);
        ctx.fillRect(x, y, w, 4);
        ctx.restore();
        drawMiniAvatar(ctx, x + 24, y + 17, 10, p, logoImage);
        drawMiniMenuDots(ctx, x + w - 30, y + 17, 2.2, p.igInk);
        const m = /^p5-award-(\d+)$/.exec(slot.id);
        const aImg = m && photoImages && photoImages['p5Award' + m[1]];
        const apPath = (c) => chamferRectPath(c, x + 10, y + 32, w - 20, 158, 0, 14, 0, 0, 8);
        if (aImg && aImg.complete && aImg.naturalWidth > 0) {
          drawCoverPhotoPath(ctx, x + 10, y + 32, w - 20, 158, apPath, aImg, '#D7BE75');
        } else {
          drawEmptyPhotoWellPath(ctx, x + 10, y + 32, w - 20, 158, apPath, p);
        }
        drawIgActionBar(ctx, x + 12, y + 202, w - 24, 0.72, p, false);
        ctx.fillStyle = '#E8DEC0';
        ctx.fillRect(x + 12, y + 212, w - 24, 1);

        // Integrated dark-emerald rank pill with gold rim
        ctx.save();
        roundRectPath(ctx, x + 24, y + 215, w - 48, 21, 10.5);
        ctx.fillStyle = '#0B4633';
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = '#EAB308';
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'ig-alumni-card': {
        const alPath = (c) => chamferRectPath(c, x, y, w, h, 0, 18, 0, 14, 12);
        ctx.save();
        setShadow(ctx, 12, 0, 4, 'rgba(2, 16, 11, 0.34)', scale);
        alPath(ctx);
        const alg = ctx.createLinearGradient(x, y, x + w, y + h);
        alg.addColorStop(0, '#FFF8DF');
        alg.addColorStop(1, '#F7E39C');
        ctx.fillStyle = alg;
        ctx.fill();
        clearShadow(ctx);

        ctx.save();
        alPath(ctx);
        ctx.clip();
        ctx.fillStyle = makeEmeraldHeaderGrad(ctx, x, y, w, 26);
        ctx.fillRect(x, y, w, 26);
        drawHeaderGlassSheen(ctx, x, y, w, 26);
        ctx.fillStyle = makeGoldMetalGrad(ctx, x, 0, x + w, 0);
        ctx.fillRect(x, y + 26, w, 3);
        ctx.restore();

        alPath(ctx);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = makeGoldMetalGrad(ctx, x, y, x + w, y + h);
        ctx.stroke();

        // 4 blended frosted ivory mini-plaques (2x2)
        for (let ai = 0; ai < 4; ai++) {
          const col = ai % 2;
          const row = Math.floor(ai / 2);
          const px = x + 12 + col * 400;
          const py = y + 33 + row * 41;
          const plPath = (c) => asymRectPath(c, px, py, 388, 36, 10, 4, 10, 4);
          plPath(ctx);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.fill();
          ctx.save();
          plPath(ctx);
          ctx.clip();
          ctx.fillStyle = '#0B4633';
          ctx.fillRect(px, py, 3.5, 36);
          ctx.restore();
          plPath(ctx);
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = '#DFC87C';
          ctx.stroke();
        }
        ctx.restore();
        break;
      }

      case 'ig-kegiatan-grid': {
        const kgPath = (c) => chamferRectPath(c, x, y, w, h, 18, 0, 18, 0, 12);
        drawFloatingShapeCard(ctx, kgPath, makeLinearVGrad(ctx, y, y + h, '#EDF7F1', '#D9EDE3'), scale, '#9FC5B3', 2.2);
        ctx.save();
        kgPath(ctx);
        ctx.clip();
        ctx.fillStyle = makeGoldMetalGrad(ctx, x, 0, x + w, 0);
        ctx.fillRect(x, y, w, 3.5);
        ctx.restore();
        for (let idx = 0; idx < 8; idx++) {
          const row = Math.floor(idx / 4);
          const col = idx % 4;
          const tx = x + 10 + col * 200;
          const ty = y + 9 + row * 86;
          const tw = 192;
          const th = 80;
          const tPath = (c) => asymRectPath(c, tx, ty, tw, th, 11, 3, 11, 3);
          const kImg = photoImages && photoImages['p5Kegiatan' + (idx + 1)];
          if (kImg && kImg.complete && kImg.naturalWidth > 0) {
            drawCoverPhotoPath(ctx, tx, ty, tw, th, tPath, kImg, '#9EC3B1');
          } else {
            drawEmptyPhotoWellPath(ctx, tx, ty, tw, th, tPath, p);
          }
          drawMultiPhotoIcon(ctx, tx + tw - 21, ty + 7, 13, '#FFFFFF');
        }
        break;
      }

      case 'ig-feed-thumb':
        drawFloatingCard(ctx, x, y, w, h, r, scale, '#DDE6E1', 2.2);
        drawEmptyPhotoWell(ctx, x + 8, y + 8, w - 16, h - 16, 10, p, 0);
        drawMultiPhotoIcon(ctx, x + w - 36, y + 18, 18, '#FFFFFF');
        break;

      default:
        break;
    }
  }

  function drawSlotText(ctx, slot, copy, p) {
    const { id, x, y, w, h } = slot;

    switch (id) {
      case 'p1-kicker':
        drawText(ctx, copy.p1Kicker, x + w / 2, y + 30, { size: 19, weight: 900, color: p.white, align: 'center', maxWidth: w - 24 });
        break;
      case 'p1-handle-chip':
        drawText(ctx, copy.p3Handle, x + 52, y + 30, { size: 18, weight: 800, color: p.igInk, maxWidth: w - 102 });
        break;
      case 'p1-spmb-title': {
        // Dimensional gold offset shadow + vertical emerald gradient on SPMB
        drawText(ctx, copy.p1MainTitle, x + 49, y + 95, { size: 94, weight: 900, color: 'rgba(234, 179, 8, 0.5)', maxWidth: 325 });
        const tg = ctx.createLinearGradient(0, y + 18, 0, y + 96);
        tg.addColorStop(0, '#136B4E');
        tg.addColorStop(1, '#05241A');
        drawText(ctx, copy.p1MainTitle, x + 46, y + 92, { size: 94, weight: 900, color: tg, maxWidth: 325 });
        roundRectPath(ctx, x + 382, y + 24, 6, 74, 3);
        ctx.fillStyle = makeGoldMetalGrad(ctx, 0, y + 24, 0, y + 98);
        ctx.fill();
        drawText(ctx, copy.p1MainSub1, x + 408, y + 54, { size: 27, weight: 900, color: p.goldDeep, maxWidth: 374 });
        drawText(ctx, copy.p1MainSub2, x + 408, y + 89, { size: 31, weight: 900, color: p.bgLight, maxWidth: 374 });
        drawText(ctx, copy.p1SchoolTag, x + w / 2, y + h - 13, { size: 18.5, weight: 800, color: p.goldBright, align: 'center', maxWidth: w - 40 });
        break;
      }
      case 'p1-feed-post':
        drawText(ctx, copy.p3Handle, x + 54, y + 22, { size: 15, weight: 800, color: p.igInk, maxWidth: 360 });
        drawVerifiedBadge(ctx, x + 168, y + 17, 7.5, p);
        drawText(ctx, copy.p1Location, x + 54, y + 39, { size: 12.5, weight: 600, color: p.igMuted, maxWidth: 360 });
        drawText(ctx, '1 / 3', x + w - 46, y + 82, { size: 12.5, weight: 700, color: p.white, align: 'center' });
        drawText(ctx, copy.p1ChampionsLabel, x + w / 2, y + 331, { size: 20, weight: 900, italic: true, color: p.bgPrimary, align: 'center', maxWidth: 410 });
        drawText(ctx, copy.p3Handle, x + 20, y + 414, { size: 14, weight: 800, color: p.igInk, maxWidth: 260 });
        drawText(ctx, copy.p1Hashtags, x + 132, y + 414, { size: 14, weight: 700, color: p.igBlue, maxWidth: 650 });
        break;
      case 'p1-reel-1':
      case 'p1-reel-2':
      case 'p1-reel-3':
      case 'p1-reel-4': {
        const idx = Number(id.split('-').pop()) - 1;
        const tag = (copy.p1ReelTags || [])[idx] || '';
        drawText(ctx, 'MHC', x + 12, y + 157, { size: 11.5, weight: 800, color: p.igInk });
        if (tag) {
          drawText(ctx, tag, x + 44, y + 157, { size: 11.5, weight: 700, color: p.igBlue, maxWidth: w - 56 });
        }
        break;
      }
      case 'p2-bio-card': {
        drawText(ctx, copy.p3Handle, x + 62, y + 43, { size: 14.5, weight: 800, color: p.igInk, maxWidth: 260 });
        drawVerifiedBadge(ctx, x + 174, y + 37, 8, p);
        drawText(ctx, copy.p2ReasonsTitle, x + w - 145, y + 43, { size: 13.5, weight: 800, color: p.goldBright, align: 'center', maxWidth: 230 });
        // Visi band
        drawText(ctx, copy.p2VisiLabel || 'VISI', x + 34, y + 96, { size: 13.5, weight: 900, color: p.bgPrimary });
        const visiLines = copy.p2VisiLines || [];
        if (visiLines[0]) drawText(ctx, visiLines[0], x + 82, y + 96, { size: 14, weight: 600, italic: true, color: '#2E4A40', maxWidth: w - 116 });
        if (visiLines[1]) drawText(ctx, visiLines[1], x + 34, y + 118, { size: 14, weight: 600, italic: true, color: '#2E4A40', maxWidth: w - 68 });
        // Left: Syarat Pendaftaran
        drawText(ctx, copy.p2SyaratTitle || 'SYARAT PENDAFTARAN', x + 34, y + 164, { size: 14.5, weight: 900, color: p.goldBright, maxWidth: 368 });
        (copy.p2SyaratList || []).slice(0, 6).forEach((item, idx) => {
          const ly = y + 195 + idx * 23;
          drawCheckBadge(ctx, x + 36, ly - 4, 5.5, p.bgLight, p.white);
          drawText(ctx, item, x + 49, ly, { size: 13.6, weight: 700, color: '#102F25', maxWidth: 358 });
        });
        // Right: Gelombang 1 & Gelombang 2
        [
          { gy: y + 144, label: copy.p2Gelombang1Label || 'GELOMBANG 1', date: copy.p2Gelombang1Date || '' },
          { gy: y + 240, label: copy.p2Gelombang2Label || 'GELOMBANG 2', date: copy.p2Gelombang2Date || '' },
        ].forEach((gel) => {
          const gx = x + 430, gw = 270;
          drawText(ctx, gel.label, gx + gw / 2, gel.gy + 31, { size: 14.5, weight: 900, color: p.bgPrimary, align: 'center', maxWidth: gw - 60 });
          drawText(ctx, gel.date, gx + gw / 2, gel.gy + 68, { size: 15.8, weight: 800, color: p.white, align: 'center', maxWidth: gw - 28 });
        });
        const btnY = y + 336, bw = (w - 60) / 3;
        drawText(ctx, 'Follow', x + 20 + bw / 2, btnY + 26, { size: 16, weight: 800, color: p.white, align: 'center' });
        drawText(ctx, 'Daftar SPMB', x + 30 + bw * 1.5, btnY + 26, { size: 16, weight: 800, color: p.goldBright, align: 'center' });
        drawText(ctx, 'Kontak', x + 40 + bw * 2.5, btnY + 26, { size: 16, weight: 800, color: p.igInk, align: 'center' });
        break;
      }
      case 'p2-majors-title':
        drawText(ctx, copy.p2MajorsTitle, x + 28, y + 30, { size: 21, weight: 900, color: p.white, maxWidth: 420 });
        drawText(ctx, copy.p2MajorsTag, x + w - 22, y + 30, { size: 16, weight: 800, color: p.goldBright, align: 'right', maxWidth: 260 });
        break;
      case 'p2-major-rpl':
      case 'p2-major-tbsm': {
        const isRpl = id === 'p2-major-rpl';
        drawText(ctx, isRpl ? copy.p2RplHandle : copy.p2TbsmHandle, x + 48, y + 28, { size: 14, weight: 800, color: p.igInk, maxWidth: 160 });
        drawVerifiedBadge(ctx, x + (isRpl ? 124 : 138), y + 23, 6.5, p);
        drawText(ctx, isRpl ? copy.p2RplCode : copy.p2TbsmCode, x + 66, y + 281, { size: 19, weight: 900, color: p.goldBright, align: 'center' });
        drawText(ctx, isRpl ? copy.p2RplName : copy.p2TbsmName, x + 26, y + 326, { size: 16.5, weight: 800, color: p.bgPrimary, maxWidth: w - 52 });
        drawText(ctx, isRpl ? copy.p2RplDesc : copy.p2TbsmDesc, x + 26, y + 349, { size: 13.5, weight: 600, color: '#2E4A40', maxWidth: w - 52 });
        break;
      }
      case 'p3-window-frame':
        drawText(ctx, 'PROFIL RESMI SEKOLAH  •  ' + (copy.p3AcademicYear || 'TAHUN AJARAN 2027 / 2028'), x + w / 2, y + 29, {
          size: 16.5, weight: 800, color: p.goldBright, align: 'center', maxWidth: 820,
        });
        break;
      case 'p3-profile-info':
        drawText(ctx, copy.p3Handle, x + 2, y + 25, { size: 20, weight: 800, color: p.igInk, maxWidth: 480 });
        drawVerifiedBadge(ctx, x + 154, y + 18, 9, p);
        drawText(ctx, copy.p3SchoolName, x + 2, y + 69, { size: 38.5, weight: 900, color: p.bgDark, maxWidth: w - 16 });
        drawText(ctx, copy.p3SchoolSub, x + 2, y + 98, { size: 18.5, weight: 800, color: p.bgLight, maxWidth: w - 16 });
        drawText(ctx, '349', x + 2, y + 145, { size: 25, weight: 900, color: p.bgPrimary });
        drawText(ctx, 'Postingan', x + 56, y + 143, { size: 15, weight: 700, color: p.igMuted });
        drawText(ctx, '2.034', x + 318, y + 145, { size: 25, weight: 900, color: p.bgPrimary });
        drawText(ctx, 'Followers', x + 394, y + 143, { size: 15, weight: 700, color: p.igMuted });
        drawText(ctx, copy.p3AccGrade, x + 628, y + 145, { size: 25, weight: 900, color: p.goldDeep });
        drawText(ctx, 'Terakreditasi', x + 658, y + 143, { size: 15, weight: 700, color: p.igMuted });
        break;
      case 'p3-accreditation': {
        drawText(ctx, copy.p3AccLabel, x + w / 2, y + 27, { size: 16.5, weight: 900, color: p.goldBright, align: 'center', maxWidth: w - 20 });
        drawText(ctx, copy.p3AccGrade, x + w / 2 + 3, y + 129, { size: 88, weight: 900, color: 'rgba(234, 179, 8, 0.48)', align: 'center' });
        const ag = ctx.createLinearGradient(0, y + 54, 0, y + 130);
        ag.addColorStop(0, '#146E50');
        ag.addColorStop(1, '#05241A');
        drawText(ctx, copy.p3AccGrade, x + w / 2, y + 126, { size: 88, weight: 900, color: ag, align: 'center' });
        break;
      }
      case 'p3-tabs-bar':
        drawText(ctx, 'INFORMASI', x + w / 2 + 10, y + 22, { size: 12.5, weight: 800, color: p.bgPrimary, align: 'center' });
        drawText(ctx, 'PROGRAM', x + w / 2 - 280, y + 22, { size: 12.5, weight: 700, color: p.igMuted, align: 'center' });
        drawText(ctx, 'GALERI', x + w / 2 + 280, y + 22, { size: 12.5, weight: 700, color: p.igMuted, align: 'center' });
        break;
      case 'p3-box-beasiswa':
        drawText(ctx, copy.p3BeasiswaTitle, x + w / 2, y + 38, { size: 25, weight: 900, color: p.white, align: 'center', maxWidth: w - 30 });
        (copy.p3BeasiswaList || []).slice(0, 3).forEach((item, idx) => {
          const ly = y + 91 + idx * 28;
          drawCheckBadge(ctx, x + 44, ly - 6, 10, p.goldMain, p.bgDark);
          drawText(ctx, item, x + 64, ly, { size: 19, weight: 800, color: p.bgDark, maxWidth: w - 84 });
        });
        drawText(ctx, '%', x + 48, y + 198, { size: 21, weight: 900, color: p.bgDark, align: 'center' });
        drawText(ctx, copy.p3DiscountTitle, x + 78, y + 198, { size: 19, weight: 900, color: p.goldBright, maxWidth: w - 104 });
        (copy.p3DiscountList || []).slice(0, 5).forEach((item, idx) => {
          const ly = y + 226 + idx * 21.5;
          drawCheckBadge(ctx, x + 38, ly - 5, 6.5, p.goldBright, p.bgDark);
          drawText(ctx, item, x + 53, ly, { size: 14.5, weight: 700, color: p.white, maxWidth: w - 76 });
        });
        break;
      case 'p3-box-fasilitas':
        drawText(ctx, copy.p3FasilitasTitle, x + w / 2, y + 38, { size: 25, weight: 900, color: p.white, align: 'center', maxWidth: w - 30 });
        (copy.p3FasilitasCol1 || []).slice(0, 6).forEach((item, idx) => {
          const ly = y + 109 + idx * 38;
          drawCheckBadge(ctx, x + 32, ly - 4, 7.2, p.bgLight, p.white);
          drawText(ctx, item, x + 45, ly, { size: 12.0, weight: 700, color: '#102F25', maxWidth: 176 });
        });
        (copy.p3FasilitasCol2 || []).slice(0, 6).forEach((item, idx) => {
          const ly = y + 109 + idx * 38;
          drawCheckBadge(ctx, x + 236, ly - 4, 7.2, p.bgLight, p.white);
          drawText(ctx, item, x + 249, ly, { size: 12.0, weight: 700, color: '#102F25', maxWidth: 174 });
        });
        break;
      case 'p3-box-kegiatan':
        drawText(ctx, copy.p3KegiatanTitle, x + w / 2, y + 38, { size: 25, weight: 900, color: p.white, align: 'center', maxWidth: w - 30 });
        (copy.p3KegiatanList || []).slice(0, 9).forEach((item, idx) => {
          const ly = y + 98 + idx * 26.5;
          drawCheckBadge(ctx, x + 40, ly - 5, 7.5, p.bgLight, p.white);
          drawText(ctx, item, x + 56, ly, { size: 14.5, weight: 700, color: '#102F25', maxWidth: w - 78 });
        });
        break;
      case 'p3-info-callout':
        drawText(ctx, copy.p3InfoLine1, x + 4, y + 26, { size: 20, weight: 800, italic: true, color: p.white, maxWidth: w - 8 });
        drawText(ctx, copy.p3InfoLine2, x + 4, y + 52, { size: 20, weight: 800, italic: true, color: p.goldBright, maxWidth: w - 8 });
        break;
      case 'p3-qr':
        drawText(ctx, copy.p3ScanLabel, x + w / 2, y + 25, { size: 18, weight: 900, color: p.white, align: 'center', maxWidth: w - 24 });
        break;
      case 'p3-contact-title':
        drawText(ctx, copy.p3ContactTitle, x + w / 2, y + 27, { size: 20, weight: 900, color: p.bgDark, align: 'center', maxWidth: w - 32 });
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
        drawContactBadge(ctx, item.kind, x + 8, y + 7, 38, p);
        drawText(ctx, item.name, x + 56, y + 22, { size: item.kind === 'ig' ? 14 : 14.5, weight: 800, color: p.bgLight, maxWidth: w - 70 });
        drawText(ctx, item.value, x + 56, y + 42, { size: item.kind === 'ig' ? 14 : 18.5, weight: 900, color: p.bgDark, maxWidth: w - 70 });
        break;
      }
      case 'p3-cta-bar': {
        const cx0 = x + 384, cy0 = y;
        drawText(ctx, copy.p3CtaLeft || 'DAFTAR SEKARANG', cx0 + 180, cy0 + 29.5, { size: 18.5, weight: 900, color: p.white, align: 'center', maxWidth: 230 });
        drawText(ctx, copy.p3CtaRight || 'KUOTA TERBATAS!', cx0 + 492, cy0 + 29.5, { size: 17.5, weight: 900, color: '#B91C1C', align: 'center', maxWidth: 236 });
        break;
      }
      case 'p4-facilities-card':
        drawText(ctx, copy.p4FacilitiesTitle, x + 44, y + 31, { size: 17, weight: 900, color: p.bgPrimary, maxWidth: 320 });
        drawText(ctx, copy.p3Handle, x + w - 18, y + 30, { size: 12.5, weight: 700, color: p.igMuted, align: 'right', maxWidth: 260 });
        drawText(ctx, copy.p4LapanganCaption, x + w / 2, y + 198, { size: 15.5, weight: 800, color: p.goldBright, align: 'center', maxWidth: w - 60 });
        {
          const sw = (w - 42) / 2;
          drawText(ctx, copy.p4LabRplCaption, x + 14 + sw / 2, y + 336, { size: 14.5, weight: 800, color: p.goldBright, align: 'center', maxWidth: sw - 24 });
          drawText(ctx, copy.p4LabTbsmCaption, x + 28 + sw * 1.5, y + 336, { size: 14.5, weight: 800, color: p.goldBright, align: 'center', maxWidth: sw - 24 });
        }
        break;
      case 'p4-ekskul-card':
        drawText(ctx, copy.p4EkskulTitle, x + 44, y + 31, { size: 17, weight: 900, color: p.bgPrimary, maxWidth: 400 });
        drawText(ctx, 'REELS  •  POSTS', x + w - 18, y + 30, { size: 12.5, weight: 800, color: p.igMuted, align: 'right' });
        drawText(ctx, copy.p4EkskulSummaryTitle || '9 EKSTRAKURIKULER', x + 594, y + 405, { size: 16.5, weight: 900, color: p.goldBright, align: 'center', maxWidth: 204 });
        drawText(ctx, copy.p4EkskulSummaryLine1 || 'Futsal • Volli • Pramuka • Paskibra • PMR', x + 594, y + 426, { size: 10.3, weight: 700, color: p.white, align: 'center', maxWidth: 212 });
        drawText(ctx, copy.p4EkskulSummaryLine2 || 'Katineung • VOSCH • RPL • IKRIMAZ', x + 594, y + 444, { size: 10.3, weight: 700, color: '#D2EDE0', align: 'center', maxWidth: 212 });
        break;
      case 'p5-partners-title':
        drawText(ctx, copy.p5PartnersTitle, x + 28, y + 26, { size: 19.5, weight: 900, color: p.white, maxWidth: 380 });
        drawText(ctx, copy.p5PartnersTag, x + w - 22, y + 25, { size: 14, weight: 700, color: p.goldBright, align: 'right', maxWidth: 260 });
        break;
      case 'p5-awards-title':
        drawText(ctx, copy.p5AwardsTitle, x + 28, y + 26, { size: 19.5, weight: 900, color: p.white, maxWidth: 380 });
        drawText(ctx, 'HALL OF FAME', x + w - 22, y + 25, { size: 14, weight: 800, color: p.goldBright, align: 'right' });
        break;
      case 'p5-award-1':
      case 'p5-award-2':
      case 'p5-award-3': {
        const idx = Number(id.split('-').pop()) - 1;
        const item = (copy.p5Awards || [])[idx];
        if (!item) break;
        drawText(ctx, 'smkmhc_clk', x + 40, y + 21, { size: 11.5, weight: 800, color: p.igInk, maxWidth: 150 });
        drawVerifiedBadge(ctx, x + 115, y + 17, 5.2, p);
        drawText(ctx, item.rank, x + w / 2, y + 230.5, { size: 14, weight: 900, color: '#FEF08A', align: 'center', maxWidth: w - 62 });
        drawText(ctx, item.title, x + w / 2, y + 250, { size: 13, weight: 800, color: p.bgDark, align: 'center', maxWidth: w - 24 });
        drawText(ctx, item.level, x + w / 2, y + 266, { size: 11, weight: 600, color: p.igMuted, align: 'center', maxWidth: w - 24 });
        break;
      }
      case 'p5-alumni-card': {
        drawText(ctx, copy.p5AlumniTitle || 'ALUMNI & ATLET BERPRESTASI', x + 16, y + 18, { size: 13.5, weight: 900, color: p.white, maxWidth: 440 });
        drawText(ctx, copy.p5AlumniTag || 'PRO FUTSAL & LIGA INDONESIA', x + w - 16, y + 18, { size: 12, weight: 800, color: p.goldBright, align: 'right', maxWidth: 320 });
        (copy.p5AlumniList || []).slice(0, 4).forEach((item, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const ax = x + 18 + col * 400;
          const ay = y + 48 + row * 40;
          ctx.save();
          ctx.fillStyle = p.bgPrimary;
          ctx.beginPath();
          ctx.arc(ax + 4, ay - 4, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          drawText(ctx, item.name, ax + 14, ay, { size: 12.5, weight: 900, color: p.bgDark, maxWidth: 368 });
          drawText(ctx, item.desc, ax + 14, ay + 15, { size: 10.6, weight: 700, color: '#1E3D31', maxWidth: 368 });
        });
        break;
      }
      case 'p5-kegiatan-title':
        drawText(ctx, copy.p5KegiatanTitle, x + 28, y + 26, { size: 19.5, weight: 900, color: p.white, maxWidth: 380 });
        drawText(ctx, 'LATEST POSTS', x + w - 22, y + 25, { size: 14, weight: 800, color: p.goldBright, align: 'right' });
        break;
      default:
        break;
    }
  }

  function drawCornerDots(ctx, startX, startY, cols, rows, gap, r, color, opacity) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        ctx.beginPath();
        ctx.arc(startX + col * gap, startY + row * gap, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawBokehRing(ctx, cx, cy, r, stroke, lw, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawEnergyWaves(ctx, W, H) {
    // Sweeping luminous emerald-teal-gold wave ribbon 1 across entire 5000px width
    ctx.save();
    const w1 = ctx.createLinearGradient(0, 0, W, 0);
    w1.addColorStop(0, 'rgba(22, 184, 130, 0.14)');
    w1.addColorStop(0.28, 'rgba(45, 212, 191, 0.28)');
    w1.addColorStop(0.5, 'rgba(246, 207, 78, 0.24)');
    w1.addColorStop(0.72, 'rgba(45, 212, 191, 0.28)');
    w1.addColorStop(1, 'rgba(22, 184, 130, 0.14)');
    ctx.fillStyle = w1;
    ctx.beginPath();
    ctx.moveTo(0, 740);
    ctx.bezierCurveTo(950, 560, 1700, 910, 2500, 760);
    ctx.bezierCurveTo(3300, 610, 4050, 900, 5000, 690);
    ctx.lineTo(5000, 940);
    ctx.bezierCurveTo(4050, 1020, 3250, 770, 2500, 890);
    ctx.bezierCurveTo(1750, 1010, 920, 700, 0, 910);
    ctx.closePath();
    ctx.fill();

    // Double parallel contour strokes along wave 1
    ctx.strokeStyle = 'rgba(246, 207, 78, 0.42)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 740);
    ctx.bezierCurveTo(950, 560, 1700, 910, 2500, 760);
    ctx.bezierCurveTo(3300, 610, 4050, 900, 5000, 690);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(167, 243, 208, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 754);
    ctx.bezierCurveTo(950, 574, 1700, 924, 2500, 774);
    ctx.bezierCurveTo(3300, 624, 4050, 914, 5000, 704);
    ctx.stroke();

    // Upper counter-flow wave 2
    const w2 = ctx.createLinearGradient(0, 0, W, 0);
    w2.addColorStop(0, 'rgba(246, 207, 78, 0.14)');
    w2.addColorStop(0.5, 'rgba(22, 184, 130, 0.30)');
    w2.addColorStop(1, 'rgba(246, 207, 78, 0.14)');
    ctx.fillStyle = w2;
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.bezierCurveTo(1100, 300, 1850, 20, 2500, 120);
    ctx.bezierCurveTo(3150, 220, 3900, 10, 5000, 170);
    ctx.lineTo(5000, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(246, 207, 78, 0.38)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.bezierCurveTo(1100, 300, 1850, 20, 2500, 120);
    ctx.bezierCurveTo(3150, 220, 3900, 10, 5000, 170);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(167, 243, 208, 0.20)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 164);
    ctx.bezierCurveTo(1100, 314, 1850, 34, 2500, 134);
    ctx.bezierCurveTo(3150, 234, 3900, 24, 5000, 184);
    ctx.stroke();
    ctx.restore();
  }

  function renderBannerToCanvas(canvas, spec, targetWidth, targetHeight, options) {
    const opts = options || {};
    const showText = opts.showText !== false;
    const copy = opts.copy || spec.defaultCopy;
    const logoImage = opts.logoImage || null;
    const photoImages = opts.photoImages || {};

    const W = targetWidth || spec.width;
    const H = targetHeight || spec.height;
    const scale = W / spec.width;

    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.scale(scale, scale);

    const p = spec.palette;
    const orn = spec.ornaments;

    // 1. Rich emerald-teal aurora backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, spec.width, spec.height);
    bgGrad.addColorStop(0, '#02140E');
    bgGrad.addColorStop(0.22, '#073A2A');
    bgGrad.addColorStop(0.5, '#116C4E');
    bgGrad.addColorStop(0.78, '#073A2A');
    bgGrad.addColorStop(1, '#02140E');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, spec.width, spec.height);

    // Vivid multi-point studio aurora lighting radials
    const rads = [
      { cx: 2500, cy: 480, r: 1350, c0: 'rgba(22, 184, 130, 0.42)', c1: 'rgba(22, 184, 130, 0)' },
      { cx: 2500, cy: 460, r: 960, c0: 'rgba(250, 204, 21, 0.24)', c1: 'rgba(250, 204, 21, 0)' },
      { cx: 360, cy: 150, r: 720, c0: 'rgba(245, 158, 11, 0.24)', c1: 'rgba(245, 158, 11, 0)' },
      { cx: 4640, cy: 150, r: 720, c0: 'rgba(245, 158, 11, 0.24)', c1: 'rgba(245, 158, 11, 0)' },
      { cx: 140, cy: 880, r: 720, c0: 'rgba(225, 48, 108, 0.22)', c1: 'rgba(225, 48, 108, 0)' },
      { cx: 4860, cy: 880, r: 720, c0: 'rgba(91, 81, 216, 0.24)', c1: 'rgba(91, 81, 216, 0)' },
      { cx: 934, cy: 500, r: 360, c0: 'rgba(45, 212, 191, 0.15)', c1: 'rgba(45, 212, 191, 0)' },
      { cx: 1727, cy: 500, r: 360, c0: 'rgba(45, 212, 191, 0.15)', c1: 'rgba(45, 212, 191, 0)' },
      { cx: 3273, cy: 500, r: 360, c0: 'rgba(45, 212, 191, 0.15)', c1: 'rgba(45, 212, 191, 0)' },
      { cx: 4066, cy: 500, r: 360, c0: 'rgba(45, 212, 191, 0.15)', c1: 'rgba(45, 212, 191, 0)' },
    ];
    for (const rd of rads) {
      const g = ctx.createRadialGradient(rd.cx, rd.cy, 40, rd.cx, rd.cy, rd.r);
      g.addColorStop(0, rd.c0);
      g.addColorStop(1, rd.c1);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, spec.width, spec.height);
    }

    // 2. Geometric facets + diagonal prism beams + orbital arcs + twin luminous energy waves
    for (const poly of orn.leftPolygons) fillPolygon(ctx, poly.points, poly.fill, poly.opacity);
    for (const poly of orn.centerPolygons || []) fillPolygon(ctx, poly.points, poly.fill, poly.opacity);
    for (const poly of orn.rightPolygons) fillPolygon(ctx, poly.points, poly.fill, poly.opacity);

    const prismBeams = [
      { pts: [[0, 0], [260, 0], [60, 1000], [0, 1000]], fill: '#34D399', op: 0.10 },
      { pts: [[820, 0], [1050, 0], [870, 1000], [660, 1000]], fill: '#FFF4B8', op: 0.08 },
      { pts: [[1590, 0], [1810, 0], [1640, 1000], [1460, 1000]], fill: '#5EEAD4', op: 0.09 },
      { pts: [[3190, 0], [3410, 0], [3540, 1000], [3360, 1000]], fill: '#5EEAD4', op: 0.09 },
      { pts: [[3950, 0], [4180, 0], [4340, 1000], [4130, 1000]], fill: '#FFF4B8', op: 0.08 },
      { pts: [[4740, 0], [5000, 0], [5000, 1000], [4940, 1000]], fill: '#34D399', op: 0.10 },
    ];
    for (const b of prismBeams) fillPolygon(ctx, b.pts, b.fill, b.op);

    // Concentric orbital halo arcs behind Panel 3
    ctx.save();
    ctx.strokeStyle = '#F6CF4E';
    ctx.globalAlpha = 0.12;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(2500, 500, 820, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.arc(2500, 500, 910, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawEnergyWaves(ctx, spec.width, spec.height);

    for (const line of orn.hairlines) {
      ctx.save();
      ctx.strokeStyle = line.stroke;
      ctx.lineWidth = line.width;
      ctx.globalAlpha = line.opacity;
      ctx.beginPath();
      ctx.moveTo(line.x1, line.y1);
      ctx.lineTo(line.x2, line.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Outer architectural micro-dot matrices in side margins
    drawCornerDots(ctx, 16, 180, 4, 6, 11, 2.2, '#F6CF4E', 0.32);
    drawCornerDots(ctx, 16, 720, 4, 6, 11, 2.2, '#F6CF4E', 0.32);
    drawCornerDots(ctx, 4948, 180, 4, 6, 11, 2.2, '#F6CF4E', 0.32);
    drawCornerDots(ctx, 4948, 720, 4, 6, 11, 2.2, '#F6CF4E', 0.32);

    // Floating hollow bokeh / IG story-ring outlines in margins & gap corridors
    drawBokehRing(ctx, 40, 68, 22, '#F6CF4E', 2.0, 0.22);
    drawBokehRing(ctx, 46, 935, 26, '#F472B6', 2.0, 0.20);
    drawBokehRing(ctx, 934, 118, 18, '#5EEAD4', 1.8, 0.20);
    drawBokehRing(ctx, 934, 882, 20, '#F6CF4E', 1.8, 0.22);
    drawBokehRing(ctx, 1727, 68, 16, '#F6CF4E', 1.8, 0.20);
    drawBokehRing(ctx, 3273, 68, 16, '#F6CF4E', 1.8, 0.20);
    drawBokehRing(ctx, 4066, 118, 18, '#5EEAD4', 1.8, 0.20);
    drawBokehRing(ctx, 4066, 882, 20, '#F6CF4E', 1.8, 0.22);
    drawBokehRing(ctx, 4960, 68, 22, '#F6CF4E', 2.0, 0.22);
    drawBokehRing(ctx, 4954, 935, 26, '#5EEAD4', 2.0, 0.20);

    // Metallic 5-stop gold edge rails + specular inner highlight line
    const railGrad = makeGoldMetalGrad(ctx, 0, 0, spec.width, 0);
    ctx.fillStyle = railGrad;
    ctx.fillRect(0, 0, spec.width, orn.topEdgeBarHeight);
    ctx.fillRect(0, spec.height - orn.bottomEdgeBarHeight, spec.width, orn.bottomEdgeBarHeight);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(0, orn.topEdgeBarHeight - 2, spec.width, 2);
    ctx.fillRect(0, spec.height - orn.bottomEdgeBarHeight, spec.width, 2);

    // Glowing vertical gap light pillars with triple nested diamonds
    for (const div of orn.gapDividers) {
      ctx.save();
      const stripG = ctx.createLinearGradient(div.x, div.y1, div.x, div.y2);
      stripG.addColorStop(0, 'rgba(246, 207, 78, 0)');
      stripG.addColorStop(0.5, 'rgba(94, 234, 212, 0.13)');
      stripG.addColorStop(1, 'rgba(246, 207, 78, 0)');
      ctx.fillStyle = stripG;
      ctx.fillRect(div.x - 7, div.y1, 14, div.y2 - div.y1);

      const dg = ctx.createLinearGradient(div.x, div.y1, div.x, div.y2);
      dg.addColorStop(0, 'rgba(234, 179, 8, 0)');
      dg.addColorStop(0.18, 'rgba(234, 179, 8, 0.70)');
      dg.addColorStop(0.5, 'rgba(255, 241, 168, 0.98)');
      dg.addColorStop(0.82, 'rgba(234, 179, 8, 0.70)');
      dg.addColorStop(1, 'rgba(234, 179, 8, 0)');
      ctx.strokeStyle = dg;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(div.x, div.y1);
      ctx.lineTo(div.x, div.y2);
      ctx.stroke();

      ctx.fillStyle = '#F6CF4E';
      ctx.beginPath();
      ctx.arc(div.x, div.y1, 3.2, 0, Math.PI * 2);
      ctx.arc(div.x, div.y2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const midY = (div.y1 + div.y2) / 2;
      fillPolygon(ctx, [[div.x, midY - 14], [div.x + 9, midY], [div.x, midY + 14], [div.x - 9, midY]], '#FFF1A8', 0.96);
      fillPolygon(ctx, [[div.x, midY - 32], [div.x + 4, midY - 26], [div.x, midY - 20], [div.x - 4, midY - 26]], '#F6CF4E', 0.85);
      fillPolygon(ctx, [[div.x, midY + 20], [div.x + 4, midY + 26], [div.x, midY + 32], [div.x - 4, midY + 26]], '#F6CF4E', 0.85);
    }

    // 3. Dimensional Slots + Crisp Text
    for (const slot of spec.slots) {
      drawSlotBase(ctx, slot, p, showText, scale, logoImage, photoImages);
      if (showText && copy) drawSlotText(ctx, slot, copy, p);
    }

    ctx.restore();
  }

  return { renderBannerToCanvas };
});
