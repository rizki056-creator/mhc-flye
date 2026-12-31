(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BannerClassicCanvasRenderer = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const FONT_FAMILY = '"Segoe UI", "Liberation Sans", "DejaVu Sans", Arial, sans-serif';

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r || 0, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function asymRectPath(ctx, x, y, w, h, rTL, rTR, rBR, rBL) {
    ctx.beginPath();
    ctx.moveTo(x + rTL, y);
    ctx.lineTo(x + w - rTR, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rTR);
    ctx.lineTo(x + w, y + h - rBR);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rBR, y + h);
    ctx.lineTo(x + rBL, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rBL);
    ctx.lineTo(x, y + rTL);
    ctx.quadraticCurveTo(x, y, x + rTL, y);
    ctx.closePath();
  }

  function drawScallopedPath(ctx, cx, cy, outerR, innerR, lobes) {
    ctx.beginPath();
    for (let i = 0; i < lobes * 2; i++) {
      const rr = i % 2 === 0 ? outerR : innerR;
      const a = (Math.PI / lobes) * i - Math.PI / 2;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawGradCapEmblem(ctx, cx, cy, scaleFactor) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleFactor, scaleFactor);
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.14;
    // Mortarboard diamond
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(54, -10);
    ctx.lineTo(0, 14);
    ctx.lineTo(-54, -10);
    ctx.closePath();
    ctx.fill();
    // Cap skull base
    ctx.beginPath();
    ctx.moveTo(-30, 8);
    ctx.lineTo(0, 22);
    ctx.lineTo(30, 8);
    ctx.lineTo(30, 28);
    ctx.quadraticCurveTo(0, 44, -30, 28);
    ctx.closePath();
    ctx.fill();
    // Tassel cord & drop
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(50, -8);
    ctx.lineTo(50, 26);
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(50, 28, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function polyPath(ctx, pts) {
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
  }

  function setShadow(ctx, blur, ox, oy, color, scale) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur * scale;
    ctx.shadowOffsetX = ox * scale;
    ctx.shadowOffsetY = oy * scale;
  }

  function clearShadow(ctx) {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  function makeSunnyGoldGrad(ctx, x1, y1, x2, y2) {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, '#EAB308');
    g.addColorStop(0.45, '#FDE047');
    g.addColorStop(1, '#FACC15');
    return g;
  }

  function drawCoverPhoto(ctx, x, y, w, h, r, img, yAlign) {
    if (!img || !img.complete || img.naturalWidth <= 0) {
      ctx.save();
      roundRectPath(ctx, x, y, w, h, r);
      ctx.fillStyle = '#DCEAE3';
      ctx.fill();
      ctx.restore();
      return;
    }
    const ay = typeof yAlign === 'number' ? yAlign : 0.5;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (imgRatio > boxRatio) {
      sw = img.naturalHeight * boxRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / boxRatio;
      sy = (img.naturalHeight - sh) * ay;
    }
    ctx.save();
    roundRectPath(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    ctx.restore();
  }

  function drawSlantedCoverPhoto(ctx, pts, img, yAlign, strokeColor, strokeWidth) {
    const ay = typeof yAlign === 'number' ? yAlign : 0.5;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    pts.forEach(([px, py]) => {
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
    });
    const w = maxX - minX, h = maxY - minY;
    ctx.save();
    polyPath(ctx, pts);
    ctx.clip();
    if (img && img.complete && img.naturalWidth > 0) {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = w / h;
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (imgRatio > boxRatio) {
        sw = img.naturalHeight * boxRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / boxRatio;
        sy = (img.naturalHeight - sh) * ay;
      }
      ctx.drawImage(img, sx, sy, sw, sh, minX, minY, w, h);
    } else {
      ctx.fillStyle = '#DCEAE3';
      ctx.fillRect(minX, minY, w, h);
    }
    ctx.restore();

    ctx.save();
    polyPath(ctx, pts);
    ctx.lineWidth = typeof strokeWidth === 'number' ? strokeWidth : 3.5;
    ctx.strokeStyle = strokeColor || '#FFFFFF';
    ctx.stroke();
    ctx.restore();
  }

  function drawLeafAccent(ctx, cx, cy, scaleFactor, rotDeg, opacity) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rotDeg * Math.PI) / 180);
    ctx.scale(scaleFactor, scaleFactor);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.quadraticCurveTo(36, -12, 0, 48);
    ctx.quadraticCurveTo(-36, -12, 0, -48);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#064E28';
    ctx.globalAlpha = opacity * 0.7;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(0, 42);
    ctx.stroke();
    ctx.restore();
  }

  function drawDotCluster(ctx, startX, startY, cols, rows, spacing, r, color, opacity) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        ctx.beginPath();
        ctx.arc(startX + col * spacing, startY + row * spacing, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawContainImage(ctx, x, y, w, h, img) {
    if (!img || !img.complete || img.naturalWidth <= 0) return;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let dw = w, dh = h;
    if (imgRatio > boxRatio) {
      dh = w / imgRatio;
    } else {
      dw = h * imgRatio;
    }
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function drawCircularLogo(ctx, cx, cy, clipR, imgSize, img) {
    if (!img || !img.complete || img.naturalWidth <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, clipR, 0, Math.PI * 2);
    ctx.clip();
    drawContainImage(ctx, cx - imgSize / 2, cy - imgSize / 2, imgSize, imgSize, img);
    ctx.restore();
  }

  function drawDashedRect(ctx, x, y, w, h, r, stroke, lw, dash) {
    ctx.save();
    roundRectPath(ctx, x, y, w, h, r);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.restore();
  }

  function drawGearIcon(ctx, cx, cy, r) {
    ctx.save();
    ctx.fillStyle = '#064E28';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FEF08A';
    const teeth = 8;
    const ro = r * 0.66;
    const ri = r * 0.44;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (Math.PI / teeth) * i;
      const rr = i % 2 === 0 ? ro : ri;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#064E28';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCodeMonitorIcon(ctx, cx, cy, r) {
    const s = r / 20;
    ctx.save();
    ctx.fillStyle = '#064E28';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, -11, -8, 22, 14, 2.5);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-5, 9);
    ctx.lineTo(5, 9);
    ctx.moveTo(0, 6);
    ctx.lineTo(0, 9);
    ctx.stroke();

    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-3.8, -3.8);
    ctx.lineTo(-6.8, -1);
    ctx.lineTo(-3.8, 1.8);
    ctx.moveTo(3.8, -3.8);
    ctx.lineTo(6.8, -1);
    ctx.lineTo(3.8, 1.8);
    ctx.stroke();
    ctx.restore();
  }

  function drawWhatsAppBadge(ctx, x, y, size) {
    const cx = x + size / 2;
    const cy = y + size / 2;
    const r = size / 2;
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
    ctx.fill();

    const s = size / 60;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.arc(0, -1, 14.5, Math.PI * 0.78, Math.PI * 0.56, false);
    ctx.lineTo(-14.5, 14.5);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-6.2, -7.8);
    ctx.quadraticCurveTo(-4.8, -8.5, -3.5, -7.2);
    ctx.lineTo(-1.8, -4.4);
    ctx.quadraticCurveTo(-1.4, -3.4, -2.2, -2.4);
    ctx.lineTo(-3.4, -1.2);
    ctx.quadraticCurveTo(-1.8, 2.2, 1.5, 3.8);
    ctx.lineTo(2.7, 2.6);
    ctx.quadraticCurveTo(3.7, 1.8, 4.7, 2.2);
    ctx.lineTo(7.4, 3.9);
    ctx.quadraticCurveTo(8.7, 5.2, 8.0, 6.6);
    ctx.quadraticCurveTo(6.6, 9.2, 3.2, 8.8);
    ctx.quadraticCurveTo(-2.2, 8.0, -5.8, 4.4);
    ctx.quadraticCurveTo(-9.4, 0.8, -9.8, -4.4);
    ctx.quadraticCurveTo(-9.8, -7.2, -6.2, -7.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawStarburstBullet(ctx, cx, cy, outerR, innerR, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    const spikes = 10;
    for (let i = 0; i < spikes * 2; i++) {
      const rr = i % 2 === 0 ? outerR : innerR;
      const a = (Math.PI / spikes) * i - Math.PI / 2;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCheckCircle(ctx, cx, cy, r, bgColor, checkColor) {
    ctx.save();
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = checkColor || '#FFFFFF';
    ctx.lineWidth = Math.max(1.5, r * 0.28);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.42, cy + r * 0.04);
    ctx.lineTo(cx - r * 0.10, cy + r * 0.36);
    ctx.lineTo(cx + r * 0.46, cy - r * 0.30);
    ctx.stroke();
    ctx.restore();
  }

  function drawBuildingIcon(ctx, cx, cy, r) {
    ctx.save();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#064E28';
    ctx.fillRect(cx - 6.5, cy - 6.5, 13, 13);
    ctx.fillStyle = '#FEF08A';
    for (let ry = 0; ry < 2; ry++) {
      for (let rx = 0; rx < 2; rx++) {
        ctx.fillRect(cx - 4.5 + rx * 5.2, cy - 4.5 + ry * 4.2, 3.2, 2.6);
      }
    }
    ctx.fillRect(cx - 1.8, cy + 3.2, 3.6, 3.3);
    ctx.restore();
  }

  function drawStarCircleIcon(ctx, cx, cy, r, bg, starColor) {
    ctx.save();
    ctx.fillStyle = bg || '#FACC15';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    drawStarburstBullet(ctx, cx, cy, r * 0.62, r * 0.28, starColor || '#064E28');
    ctx.restore();
  }

  function drawTrophyCircleIcon(ctx, cx, cy, r) {
    ctx.save();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#064E28';
    ctx.beginPath();
    ctx.moveTo(cx - 5.5, cy - 6.5);
    ctx.lineTo(cx + 5.5, cy - 6.5);
    ctx.lineTo(cx + 4.2, cy + 0.5);
    ctx.quadraticCurveTo(cx, cy + 4.5, cx - 4.2, cy + 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - 1.4, cy + 2.5, 2.8, 3.2);
    ctx.fillRect(cx - 4.5, cy + 5.2, 9, 2.2);
    ctx.restore();
  }

  function drawText(ctx, text, x, y, opts) {
    if (!text) return;
    const o = opts || {};
    ctx.save();
    ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 700} ${o.size || 20}px ${FONT_FAMILY}`;
    ctx.fillStyle = o.color || '#10241D';
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'alphabetic';
    if (o.maxWidth) {
      ctx.fillText(String(text), x, y, o.maxWidth);
    } else {
      ctx.fillText(String(text), x, y);
    }
    ctx.restore();
  }

  function drawOutlinedText(ctx, text, x, y, opts) {
    if (!text) return;
    const o = opts || {};
    ctx.save();
    ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 900} ${o.size || 48}px ${FONT_FAMILY}`;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'alphabetic';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.strokeStyle = o.stroke || '#06281D';
    ctx.lineWidth = o.lineWidth || 8;
    if (o.maxWidth) {
      ctx.strokeText(String(text), x, y, o.maxWidth);
      ctx.fillStyle = o.fill || '#FFFFFF';
      ctx.fillText(String(text), x, y, o.maxWidth);
    } else {
      ctx.strokeText(String(text), x, y);
      ctx.fillStyle = o.fill || '#FFFFFF';
      ctx.fillText(String(text), x, y);
    }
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
    ctx.scale(scale, scale);

    // ==================== 1. RICH LAYERED ATMOSPHERIC BACKGROUND ====================
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 5000, 1000);

    // Luminous diagonal base atmospheric gradient (1700..5000)
    const baseBg = ctx.createLinearGradient(1700, 0, 5000, 1000);
    baseBg.addColorStop(0, '#F2FBF6');
    baseBg.addColorStop(0.32, '#FFFFFF');
    baseBg.addColorStop(0.72, '#EDF8F1');
    baseBg.addColorStop(1, '#FEF9E4');
    ctx.fillStyle = baseBg;
    ctx.fillRect(1700, 0, 3300, 1000);

    // 4 Parallel diagonal architectural light ribbons (slope +0.155 echoing Zona 1/2)
    ctx.save();
    polyPath(ctx, [[1920, 0], [2140, 0], [2295, 1000], [2075, 1000]]);
    ctx.fillStyle = 'rgba(22, 163, 74, 0.045)';
    ctx.fill();
    polyPath(ctx, [[2680, 0], [2960, 0], [3115, 1000], [2835, 1000]]);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.075)';
    ctx.fill();
    polyPath(ctx, [[3480, 0], [3720, 0], [3875, 1000], [3635, 1000]]);
    ctx.fillStyle = 'rgba(22, 163, 74, 0.05)';
    ctx.fill();
    polyPath(ctx, [[4260, 0], [4620, 0], [4775, 1000], [4415, 1000]]);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.085)';
    ctx.fill();
    ctx.restore();

    // Sweeping upper emerald-gold ribbon wave + luminous twin curve accents
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1700, 0);
    ctx.lineTo(5000, 0);
    ctx.lineTo(5000, 330);
    ctx.bezierCurveTo(4350, 215, 3450, 385, 2550, 280);
    ctx.bezierCurveTo(2150, 235, 1900, 280, 1700, 250);
    ctx.closePath();
    const waveTop = ctx.createLinearGradient(1700, 0, 5000, 330);
    waveTop.addColorStop(0, 'rgba(22, 163, 74, 0.08)');
    waveTop.addColorStop(0.55, 'rgba(22, 163, 74, 0.04)');
    waveTop.addColorStop(1, 'rgba(250, 204, 21, 0.18)');
    ctx.fillStyle = waveTop;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(1700, 250);
    ctx.bezierCurveTo(1900, 280, 2150, 235, 2550, 280);
    ctx.bezierCurveTo(3450, 385, 4350, 215, 5000, 330);
    ctx.strokeStyle = 'rgba(22, 163, 74, 0.20)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(1700, 260);
    ctx.bezierCurveTo(1900, 290, 2150, 245, 2550, 290);
    ctx.bezierCurveTo(3450, 395, 4350, 225, 5000, 340);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.50)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Sweeping lower silk wave connecting Zona 3 & Zona 4 seamlessly
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1700, 660);
    ctx.bezierCurveTo(2450, 560, 3250, 745, 4120, 620);
    ctx.bezierCurveTo(4520, 565, 4780, 615, 5000, 570);
    ctx.lineTo(5000, 905);
    ctx.lineTo(1700, 905);
    ctx.closePath();
    const waveBot = ctx.createLinearGradient(1700, 570, 5000, 905);
    waveBot.addColorStop(0, 'rgba(250, 204, 21, 0.10)');
    waveBot.addColorStop(0.5, 'rgba(22, 163, 74, 0.07)');
    waveBot.addColorStop(1, 'rgba(250, 204, 21, 0.16)');
    ctx.fillStyle = waveBot;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(1700, 660);
    ctx.bezierCurveTo(2450, 560, 3250, 745, 4120, 620);
    ctx.bezierCurveTo(4520, 565, 4780, 615, 5000, 570);
    ctx.strokeStyle = 'rgba(22, 163, 74, 0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Warm radial halos behind Akreditasi A medallion & Prestasi 2026 showcase
    ctx.save();
    const haloMed = ctx.createRadialGradient(4800, 146, 20, 4800, 146, 270);
    haloMed.addColorStop(0, 'rgba(250, 204, 21, 0.28)');
    haloMed.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = haloMed;
    ctx.beginPath();
    ctx.arc(4800, 146, 270, 0, Math.PI * 2);
    ctx.fill();

    const haloPr = ctx.createRadialGradient(4600, 525, 40, 4600, 525, 390);
    haloPr.addColorStop(0, 'rgba(22, 163, 74, 0.10)');
    haloPr.addColorStop(1, 'rgba(22, 163, 74, 0)');
    ctx.fillStyle = haloPr;
    ctx.beginPath();
    ctx.arc(4600, 525, 390, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Decorative halftone dot clusters
    drawDotCluster(ctx, 3445, 162, 6, 3, 18, 3.2, '#16A34A', 0.18);
    drawDotCluster(ctx, 4164, 304, 4, 6, 18, 3.2, '#16A34A', 0.16);
    drawDotCluster(ctx, 4628, 30, 4, 4, 18, 3.2, '#D97706', 0.22);

    // Subtle translucent emerald leaf accents (modern nod to last year's banner)
    drawLeafAccent(ctx, 1790, 240, 0.85, -28, 0.16);
    drawLeafAccent(ctx, 2474, 282, 0.65, 22, 0.15);
    drawLeafAccent(ctx, 4955, 275, 0.95, 34, 0.18);
    drawLeafAccent(ctx, 4962, 748, 0.80, -32, 0.16);

    // ==================== 2. ZONA 1: SEAMLESS HERO KIRI ====================
    ctx.save();
    polyPath(ctx, [[0, 0], [990, 0], [1145, 1000], [0, 1000]]);
    ctx.clip();

    ctx.fillStyle = '#0B6B35';
    ctx.fillRect(0, 0, 1180, 1000);

    // Extended bright campus photo to y=760 so white mist reaches 100% opaque BEFORE bottom edge (ZERO seam!)
    if (photoImages.p4Lapangan && photoImages.p4Lapangan.complete && photoImages.p4Lapangan.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.94;
      drawCoverPhoto(ctx, 0, 0, 1145, 760, 0, photoImages.p4Lapangan);
      ctx.restore();
    }

    // Light emerald top tint for crisp logo contrast
    const topTint = ctx.createLinearGradient(0, 0, 0, 210);
    topTint.addColorStop(0, 'rgba(6, 78, 40, 0.44)');
    topTint.addColorStop(1, 'rgba(6, 78, 40, 0)');
    ctx.fillStyle = topTint;
    ctx.fillRect(0, 0, 1180, 210);

    // Hero students cutout with two-layer luminous outer glow dissolving cleanly into white mist
    if (photoImages.p1Team && photoImages.p1Team.complete && photoImages.p1Team.naturalWidth > 0) {
      ctx.save();
      setShadow(ctx, 28, 0, 0, 'rgba(254, 240, 138, 0.78)', scale);
      drawContainImage(ctx, 22, 148, 976, 516, photoImages.p1Team);
      setShadow(ctx, 11, 0, 0, 'rgba(255, 255, 255, 0.96)', scale);
      drawContainImage(ctx, 22, 148, 976, 516, photoImages.p1Team);
      clearShadow(ctx);
      ctx.restore();
    }

    // Luminous white mist hits 100% solid white at y=660 (100px above photo edge y=760!)
    const mist = ctx.createLinearGradient(0, 440, 0, 1000);
    mist.addColorStop(0, 'rgba(255, 255, 255, 0)');
    mist.addColorStop(0.24, 'rgba(255, 255, 255, 0.65)');
    mist.addColorStop(0.40, '#FFFFFF');
    mist.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 440, 1180, 560);
    ctx.restore();

    // Soft frosted white capsule holding School Logo + SMK Bisa-Hebat
    ctx.save();
    setShadow(ctx, 10, 0, 3, 'rgba(6, 40, 29, 0.22)', scale);
    roundRectPath(ctx, 20, 18, 304, 104, 52);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fill();
    clearShadow(ctx);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(74, 70, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();
    drawCircularLogo(ctx, 74, 70, 41, 78, logoImage);

    if (photoImages.p3SmkBisa && photoImages.p3SmkBisa.complete && photoImages.p3SmkBisa.naturalWidth > 0) {
      drawContainImage(ctx, 130, 40, 176, 60, photoImages.p3SmkBisa);
    }
    ctx.restore();

    // Slanted cohesive emerald ribbons for school name & year
    ctx.save();
    setShadow(ctx, 8, 0, 3, 'rgba(6, 40, 29, 0.22)', scale);
    polyPath(ctx, [[32, 832], [985, 832], [972, 886], [19, 886]]);
    ctx.fillStyle = '#065F2E';
    ctx.fill();
    clearShadow(ctx);
    polyPath(ctx, [[190, 900], [835, 900], [824, 946], [179, 946]]);
    ctx.fillStyle = '#064E28';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();
    ctx.restore();

    if (showText) {
      // Outlined italic "Telah Dibuka" — NO clunky pill box!
      ctx.save();
      setShadow(ctx, 8, 0, 3, 'rgba(6, 78, 40, 0.22)', scale);
      drawOutlinedText(ctx, 'Telah Dibuka', 495, 604, {
        size: 42, weight: 900, italic: true, fill: '#FFFFFF', stroke: '#065F2E', lineWidth: 10, align: 'center',
      });
      ctx.restore();

      ctx.save();
      setShadow(ctx, 16, 0, 6, 'rgba(6, 78, 40, 0.28)', scale);
      drawOutlinedText(ctx, copy.p1MainTitle || 'SPMB', 495, 760, {
        size: 194, weight: 900, fill: '#FFFFFF', stroke: '#065F2E', lineWidth: 28, align: 'center',
      });
      ctx.restore();

      drawText(ctx, `${copy.p1MainSub1 || 'SISTEM PENERIMAAN'} ${copy.p1MainSub2 || 'MURID BARU'}`, 495, 814, {
        size: 32, weight: 900, color: '#065F2E', align: 'center', maxWidth: 920,
      });
      drawText(ctx, copy.p1SchoolTag || copy.p3SchoolName, 502, 870, {
        size: 32, weight: 900, color: '#FFFFFF', align: 'center', maxWidth: 900,
      });
      drawText(ctx, copy.p3AcademicYear || 'TAHUN AJARAN 2027 / 2028', 507, 932, {
        size: 26, weight: 900, color: '#FEF08A', align: 'center', maxWidth: 600,
      });
    }

    // ==================== 3. ZONA 2: TIGHT COMPACT DIAGONAL GREEN PANEL ====================
    ctx.save();
    polyPath(ctx, [[1035, 0], [1745, 0], [1900, 1000], [1190, 1000]]);
    const z2g = ctx.createLinearGradient(1035, 0, 1900, 1000);
    z2g.addColorStop(0, '#0B5E2B');
    z2g.addColorStop(0.5, '#16A34A');
    z2g.addColorStop(1, '#0D6B30');
    ctx.fillStyle = z2g;
    ctx.fill();
    ctx.restore();

    // Diagonal sunny-gold divider seamlessly joining bottom contact strip at y=892
    ctx.save();
    polyPath(ctx, [[990, 0], [1035, 0], [1190, 1000], [1145, 1000]]);
    ctx.fillStyle = makeSunnyGoldGrad(ctx, 990, 0, 1190, 1000);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(990, 0);
    ctx.lineTo(1145, 1000);
    ctx.stroke();
    ctx.restore();

    // Compact single-line Program Keahlian header bar (y: 44..94)
    ctx.save();
    roundRectPath(ctx, 1076, 87, 230, 3.5, 1.75);
    ctx.fillStyle = '#FACC15';
    ctx.fill();

    roundRectPath(ctx, 1554, 48, 156, 30, 15);
    ctx.fillStyle = '#064E28';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();
    ctx.restore();

    if (showText) {
      drawText(ctx, 'PROGRAM', 1074, 76, { size: 38, weight: 900, italic: true, color: '#FFFFFF' });
      drawText(ctx, 'KEAHLIAN', 1292, 76, { size: 38, weight: 900, italic: true, color: '#FEF08A' });
      drawText(ctx, '2 KOMPETENSI', 1632, 68, { size: 13, weight: 900, color: '#FEF08A', align: 'center' });
    }

    // Unified slanted Jurusan showcase cards (slope +0.155)
    [
      {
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
        img: photoImages.p2MajorTbsm,
      },
      {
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
        img: photoImages.p2MajorRpl,
      },
    ].forEach((mj) => {
      ctx.save();
      setShadow(ctx, 10, 0, 4, 'rgba(0, 0, 0, 0.20)', scale);
      polyPath(ctx, mj.pts);
      const mg = ctx.createLinearGradient(mj.pts[0][0], mj.pts[0][1], mj.pts[2][0], mj.pts[2][1]);
      mg.addColorStop(0, 'rgba(4, 42, 24, 0.74)');
      mg.addColorStop(1, 'rgba(6, 78, 40, 0.56)');
      ctx.fillStyle = mg;
      ctx.fill();
      clearShadow(ctx);

      ctx.save();
      polyPath(ctx, mj.pts);
      ctx.clip();
      polyPath(ctx, mj.sheenPts);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
      ctx.fill();
      polyPath(ctx, mj.accentPts);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.restore();

      polyPath(ctx, mj.pts);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.60)';
      ctx.stroke();

      roundRectPath(ctx, mj.pillX, mj.pillY, 168, 40, 20);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      if (mj.iconType === 'gear') {
        drawGearIcon(ctx, mj.iconCx, mj.iconCy, 14.5);
      } else {
        drawCodeMonitorIcon(ctx, mj.iconCx, mj.iconCy, 14.5);
      }
      ctx.restore();

      drawSlantedCoverPhoto(ctx, mj.photoPts, mj.img, 0.5, 'rgba(254, 240, 138, 0.88)', 2.4);

      if (showText) {
        drawText(ctx, mj.code, mj.codeX, mj.codeY, { size: 27, weight: 900, color: '#064E28', align: 'center' });
        drawText(ctx, mj.line1, mj.textX, mj.line1Y, { size: 18.5, weight: 800, color: '#FFFFFF', maxWidth: 360 });
        drawText(ctx, mj.line2, mj.textX, mj.line2Y, { size: 18.5, weight: 800, color: '#FEF08A', maxWidth: 360 });
        drawText(ctx, mj.feat, mj.textX, mj.featY, { size: 11.8, weight: 700, color: 'rgba(255, 255, 255, 0.86)', maxWidth: 365 });
      }
    });

    // Gelombang 1 & 2 mathematically centered inside Zona 2 (equal 55px L/R margin)
    [
      { x: 1201, y: 678, pillX: 1321, label: copy.p2Gelombang1Label || 'GELOMBANG 1', date: copy.p2Gelombang1Date || '' },
      { x: 1217, y: 780, pillX: 1337, label: copy.p2Gelombang2Label || 'GELOMBANG 2', date: copy.p2Gelombang2Date || '' },
    ].forEach((gel) => {
      drawDashedRect(ctx, gel.x, gel.y, 600, 76, 16, '#FFFFFF', 3.2, [14, 8]);
      ctx.save();
      setShadow(ctx, 6, 0, 2, 'rgba(0,0,0,0.16)', scale);
      roundRectPath(ctx, gel.pillX, gel.y - 18, 360, 36, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      clearShadow(ctx);
      ctx.restore();
      if (showText) {
        drawText(ctx, gel.label, gel.pillX + 180, gel.y + 8, {
          size: 21, weight: 900, color: '#064E28', align: 'center', maxWidth: 330,
        });
        drawText(ctx, gel.date, gel.x + 300, gel.y + 55, {
          size: 26, weight: 800, color: '#FFFFFF', align: 'center', maxWidth: 556,
        });
      }
    });

    if (showText) {
      drawText(ctx, 'SYARAT PENDAFTARAN', 1146, 424, { size: 36, weight: 900, italic: true, color: '#FEF08A', maxWidth: 620 });
      (copy.p2SyaratList || []).slice(0, 6).forEach((item, idx) => {
        const ly = 463 + idx * 31;
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(1172, ly - 7, 5, 0, Math.PI * 2);
        ctx.fill();
        drawText(ctx, item, 1188, ly, { size: 22.5, weight: 700, color: '#FFFFFF', maxWidth: 600 });
      });
    }

    // ==================== 4. ZONA 3 TOP: ZERO-DEAD-SPACE FULL HEADER ====================
    if (showText) {
      ctx.save();
      setShadow(ctx, 10, 0, 4, 'rgba(6, 40, 29, 0.14)', scale);
      drawOutlinedText(ctx, copy.p3SchoolName || 'SMK MUTHIA HARAPAN CICALENGKA', 1792, 124, {
        size: 108, weight: 900, fill: '#FFFFFF', stroke: '#06281D', lineWidth: 16, maxWidth: 2860,
      });
      ctx.restore();
      drawText(ctx, copy.p3SchoolSub || 'MENERIMA PENDAFTARAN MURID BARU', 1804, 202, {
        size: 64, weight: 900, color: '#06281D', maxWidth: 1740,
      });
      drawText(ctx, copy.p3AcademicYear || 'TAHUN AJARAN 2027 / 2028', 1814, 264, {
        size: 46, weight: 900, color: '#0B6B35', maxWidth: 700,
      });
    }

    // Soft mint highlight pill eliminating white gap next to year
    ctx.save();
    roundRectPath(ctx, 2530, 224, 990, 46, 23);
    ctx.fillStyle = '#ECFDF5';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#16A34A';
    ctx.stroke();
    ctx.restore();
    if (showText) {
      drawText(ctx, 'SIAP KERJA  •  SIAP KULIAH  •  UJIKOM INDUSTRI  •  BERKARAKTER', 3025, 255, {
        size: 21, weight: 900, color: '#064E28', align: 'center', maxWidth: 940,
      });
    }

    // CTA Pill: DAFTAR SEKARANG | KUOTA Terbatas!
    ctx.save();
    setShadow(ctx, 10, 0, 4, 'rgba(6,40,29,0.16)', scale);
    roundRectPath(ctx, 3585, 152, 745, 114, 57);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    clearShadow(ctx);
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = '#0B6B35';
    ctx.stroke();
    roundRectPath(ctx, 3594, 161, 368, 96, 48);
    ctx.fillStyle = '#0B6B35';
    ctx.fill();
    ctx.restore();
    if (showText) {
      drawText(ctx, 'DAFTAR', 3778, 204, { size: 30, weight: 900, color: '#FFFFFF', align: 'center' });
      drawText(ctx, 'SEKARANG', 3778, 239, { size: 30, weight: 900, color: '#FFFFFF', align: 'center' });
      drawText(ctx, 'KUOTA', 4145, 204, { size: 33, weight: 900, color: '#DC2626', align: 'center' });
      drawText(ctx, 'Terbatas!', 4145, 239, { size: 31, weight: 800, italic: true, color: '#DC2626', align: 'center' });
    }

    // Sleek horizontal QR SCAN ME pill right beside CTA
    ctx.save();
    setShadow(ctx, 10, 0, 4, 'rgba(6,40,29,0.16)', scale);
    roundRectPath(ctx, 4356, 146, 286, 126, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    clearShadow(ctx);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#0B6B35';
    ctx.stroke();
    if (photoImages.p3Qr && photoImages.p3Qr.complete && photoImages.p3Qr.naturalWidth > 0) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(photoImages.p3Qr, 4370, 158, 102, 102);
      ctx.restore();
    }
    roundRectPath(ctx, 4484, 162, 140, 34, 17);
    ctx.fillStyle = '#0B6B35';
    ctx.fill();
    ctx.restore();
    if (showText) {
      drawText(ctx, copy.p3ScanLabel || 'SCAN ME', 4554, 185, { size: 15.5, weight: 900, color: '#FFFFFF', align: 'center' });
      drawText(ctx, 'Info & Daftar', 4554, 222, { size: 16, weight: 800, color: '#06281D', align: 'center', maxWidth: 146 });
      drawText(ctx, copy.p3Handle || '@smkmhc_clk', 4554, 246, { size: 15, weight: 800, color: '#0B6B35', align: 'center', maxWidth: 146 });
    }

    // Gold Medallion Akreditasi A
    ctx.save();
    polyPath(ctx, [[4735, 215], [4783, 215], [4759, 326], [4735, 298], [4709, 318]]);
    ctx.fillStyle = '#B91C1C';
    ctx.fill();
    polyPath(ctx, [[4817, 215], [4865, 215], [4891, 318], [4865, 298], [4841, 326]]);
    ctx.fillStyle = '#991B1B';
    ctx.fill();

    setShadow(ctx, 16, 0, 6, 'rgba(6,40,29,0.26)', scale);
    const medGrad = ctx.createRadialGradient(4770, 110, 14, 4800, 146, 112);
    medGrad.addColorStop(0, '#FEF9C3');
    medGrad.addColorStop(0.58, '#FACC15');
    medGrad.addColorStop(1, '#D97706');
    ctx.fillStyle = medGrad;
    ctx.beginPath();
    ctx.arc(4800, 146, 108, 0, Math.PI * 2);
    ctx.fill();
    clearShadow(ctx);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#B45309';
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(4800, 146, 93, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    if (showText) {
      drawText(ctx, copy.p3AccLabel || 'TERAKREDITASI', 4800, 112, { size: 15.5, weight: 900, color: '#06281D', align: 'center' });
      drawText(ctx, copy.p3AccGrade || 'A', 4800, 210, { size: 108, weight: 900, color: '#06281D', align: 'center' });
    }

    // ==================== 5. ZONA 3 LOWER: 3 VARIED INTERLOCKING CONTAINERS ====================
    // --- CONTAINER 1: BEASISWA (Chamfered 45° top-right vibrant leaf-green card) ---
    ctx.save();
    setShadow(ctx, 10, 0, 4, 'rgba(6, 40, 29, 0.14)', scale);
    polyPath(ctx, [[1819, 294], [2416, 294], [2458, 336], [2458, 456], [1844, 456]]);
    const beaGrad = ctx.createLinearGradient(1819, 294, 2458, 456);
    beaGrad.addColorStop(0, '#22C55E');
    beaGrad.addColorStop(1, '#15803D');
    ctx.fillStyle = beaGrad;
    ctx.fill();
    clearShadow(ctx);

    // Subtle diagonal gloss highlight inside Beasiswa card
    ctx.save();
    polyPath(ctx, [[1819, 294], [2416, 294], [2458, 336], [2458, 456], [1844, 456]]);
    ctx.clip();
    polyPath(ctx, [[2150, 294], [2340, 294], [2250, 456], [2060, 456]]);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    drawGradCapEmblem(ctx, 2356, 388, 1.05);
    ctx.restore();

    // Sunny-gold 5px accent bevel along top & 45° chamfered corner
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(1821, 296.5);
    ctx.lineTo(2415, 296.5);
    ctx.lineTo(2455.5, 337);
    ctx.stroke();

    // Slanted dark-emerald BEASISWA header ribbon
    polyPath(ctx, [[1852, 310], [2130, 310], [2120, 354], [1858, 354]]);
    ctx.fillStyle = '#064E28';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();
    ctx.restore();

    if (showText) {
      drawText(ctx, copy.p3BeasiswaTitle || 'BEASISWA', 1872, 342, { size: 30, weight: 900, italic: true, color: '#FEF08A' });
      (copy.p3BeasiswaList || []).slice(0, 3).forEach((item, idx) => {
        const ly = 384 + idx * 28;
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(1874, ly - 6, 4.8, 0, Math.PI * 2);
        ctx.fill();
        drawText(ctx, item, 1890, ly, { size: 21.5, weight: 800, color: '#FFFFFF', maxWidth: 360 });
      });
    }

    // --- CONTAINER 2: POTONGAN BIAYA (Deep forest-emerald gold-framed card, rounded right corners) ---
    ctx.save();
    setShadow(ctx, 12, 0, 4, 'rgba(4, 33, 22, 0.22)', scale);
    ctx.beginPath();
    ctx.moveTo(1846, 466);
    ctx.lineTo(2440, 466);
    ctx.quadraticCurveTo(2458, 466, 2458, 484);
    ctx.lineTo(2458, 650);
    ctx.quadraticCurveTo(2458, 668, 2440, 668);
    ctx.lineTo(1877, 668);
    ctx.closePath();
    const potGrad = ctx.createLinearGradient(1846, 466, 2458, 668);
    potGrad.addColorStop(0, '#05331E');
    potGrad.addColorStop(1, '#0B5E2B');
    ctx.fillStyle = potGrad;
    ctx.fill();
    clearShadow(ctx);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();

    // Floating scalloped golden discount crest (%) on the right
    setShadow(ctx, 10, 0, 3, 'rgba(0, 0, 0, 0.28)', scale);
    drawScallopedPath(ctx, 2368, 568, 56, 49, 14);
    const crestGrad = ctx.createRadialGradient(2352, 548, 8, 2368, 568, 58);
    crestGrad.addColorStop(0, '#FEF9C3');
    crestGrad.addColorStop(0.6, '#FDE047');
    crestGrad.addColorStop(1, '#EAB308');
    ctx.fillStyle = crestGrad;
    ctx.fill();
    clearShadow(ctx);

    ctx.save();
    ctx.strokeStyle = '#064E28';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(2368, 568, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    if (showText) {
      drawText(ctx, '%', 2368, 577, { size: 52, weight: 900, italic: true, color: '#064E28', align: 'center' });
      drawText(ctx, 'HEMAT', 2368, 598, { size: 13, weight: 900, color: '#064E28', align: 'center' });

      drawText(ctx, copy.p3DiscountTitle || 'POTONGAN BIAYA', 1884, 506, { size: 34, weight: 900, italic: true, color: '#FEF08A', maxWidth: 420 });
      (copy.p3DiscountList || []).slice(0, 5).forEach((item, idx) => {
        const ly = 536 + idx * 27.5;
        drawStarburstBullet(ctx, 1904, ly - 6, 8.5, 4.6, '#FEF08A');
        drawText(ctx, item, 1922, ly, { size: 19.5, weight: 800, color: '#FFFFFF', maxWidth: 380 });
      });
    }

    // --- CONTAINER 3: OUR PARTNERS (Notched emerald tab + soft pearl-mint deck + leaf-cut logo cards) ---
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1883, 708);
    ctx.lineTo(2442, 708);
    ctx.quadraticCurveTo(2458, 708, 2458, 724);
    ctx.lineTo(2458, 892);
    ctx.lineTo(1911, 892);
    ctx.closePath();
    const deckGrad = ctx.createLinearGradient(1883, 708, 2458, 892);
    deckGrad.addColorStop(0, '#EBF7F0');
    deckGrad.addColorStop(1, '#D5EFE0');
    ctx.fillStyle = deckGrad;
    ctx.fill();

    // Top + right emerald deck border
    ctx.strokeStyle = '#16A34A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1883, 708);
    ctx.lineTo(2442, 708);
    ctx.quadraticCurveTo(2458, 708, 2458, 724);
    ctx.lineTo(2458, 892);
    ctx.stroke();

    // Notched dark-emerald header tab
    polyPath(ctx, [[1879, 678], [2188, 678], [2208, 712], [1884, 712]]);
    ctx.fillStyle = '#064E28';
    ctx.fill();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1879, 679.5);
    ctx.lineTo(2188, 679.5);
    ctx.stroke();

    // Right tag pill resting cleanly in the notched step
    roundRectPath(ctx, 2214, 682, 240, 24, 12);
    ctx.fillStyle = '#16A34A';
    ctx.fill();
    ctx.restore();

    if (showText) {
      drawText(ctx, copy.p5PartnersTitle || 'OUR PARTNERS', 1900, 703, { size: 21.5, weight: 900, italic: true, color: '#FEF08A' });
      drawText(ctx, 'MITRA INDUSTRI & KAMPUS', 2334, 698, { size: 11.2, weight: 800, color: '#FFFFFF', align: 'center' });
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

      ctx.save();
      setShadow(ctx, 8, 0, 3, 'rgba(6, 78, 40, 0.16)', scale);
      asymRectPath(ctx, tx, ty, tw, th, 18, 5, 18, 5);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      clearShadow(ctx);

      ctx.save();
      asymRectPath(ctx, tx, ty, tw, th, 18, 5, 18, 5);
      ctx.clip();
      // Subtle sunny-gold top-left corner accent bar
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(tx, ty, 38, 4);
      const pImg = photoImages['p5Partner' + (i + 1)];
      if (pImg && pImg.complete && pImg.naturalWidth > 0) {
        ctx.drawImage(pImg, cx - s / 2, cy - s / 2, s, s);
      }
      ctx.restore();

      asymRectPath(ctx, tx, ty, tw, th, 18, 5, 18, 5);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#16A34A';
      ctx.stroke();
      ctx.restore();
    }

    // ==================== 5B. 3 DISTINCT ARCHITECTURAL INFO CARDS ====================
    // --- Card A: FASILITAS SEKOLAH (Chamfered top-right 22px bevel) ---
    {
      const fasPts = [[2490, 294], [3016, 294], [3038, 316], [3038, 620], [2490, 620]];
      ctx.save();
      setShadow(ctx, 10, 0, 4, 'rgba(6, 40, 29, 0.09)', scale);
      polyPath(ctx, fasPts);
      const cg = ctx.createLinearGradient(0, 294, 0, 620);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.90)');
      cg.addColorStop(1, 'rgba(240, 250, 244, 0.86)');
      ctx.fillStyle = cg;
      ctx.fill();
      clearShadow(ctx);

      ctx.save();
      polyPath(ctx, fasPts);
      ctx.clip();
      const hg = ctx.createLinearGradient(2490, 294, 3038, 338);
      hg.addColorStop(0, '#064E28');
      hg.addColorStop(1, '#0B6B35');
      ctx.fillStyle = hg;
      ctx.fillRect(2490, 294, 548, 44);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(2490, 338, 548, 3.5);
      ctx.restore();

      polyPath(ctx, fasPts);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(22, 163, 74, 0.28)';
      ctx.stroke();

      drawBuildingIcon(ctx, 2518, 316, 14);
      ctx.restore();

      if (showText) {
        drawText(ctx, 'FASILITAS SEKOLAH', 2542, 323, { size: 20, weight: 900, color: '#FFFFFF' });
        drawText(ctx, '12 ITEM', 3002, 322, { size: 12, weight: 800, color: '#FEF08A', align: 'right' });
      }
      const allFas = (copy.p3FasilitasCol1 || []).concat(copy.p3FasilitasCol2 || []).slice(0, 12);
      allFas.forEach((item, idx) => {
        const ly = 364 + idx * 21.5;
        if (idx % 2 === 1) {
          ctx.fillStyle = 'rgba(22, 163, 74, 0.08)';
          ctx.fillRect(2498, ly - 14.5, 532, 20);
        }
        drawCheckCircle(ctx, 2512, ly - 5, 6, '#16A34A', '#FFFFFF');
        if (showText) {
          drawText(ctx, item, 2526, ly, { size: 16.2, weight: 700, color: '#06281D', maxWidth: 496 });
        }
      });
    }

    // --- Card B: KEGIATAN SEKOLAH (Rounded-top elevated card) ---
    {
      ctx.save();
      setShadow(ctx, 10, 0, 4, 'rgba(6, 40, 29, 0.09)', scale);
      roundRectPath(ctx, 3060, 294, 590, 326, 16);
      const cg = ctx.createLinearGradient(0, 294, 0, 620);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.90)');
      cg.addColorStop(1, 'rgba(240, 250, 244, 0.86)');
      ctx.fillStyle = cg;
      ctx.fill();
      clearShadow(ctx);

      ctx.save();
      roundRectPath(ctx, 3060, 294, 590, 326, 16);
      ctx.clip();
      const hg = ctx.createLinearGradient(3060, 294, 3650, 338);
      hg.addColorStop(0, '#0B6B35');
      hg.addColorStop(1, '#16A34A');
      ctx.fillStyle = hg;
      ctx.fillRect(3060, 294, 590, 44);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(3060, 338, 590, 3.5);
      ctx.restore();

      roundRectPath(ctx, 3060, 294, 590, 326, 16);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(22, 163, 74, 0.28)';
      ctx.stroke();

      drawStarCircleIcon(ctx, 3088, 316, 14, '#FACC15', '#064E28');
      ctx.restore();

      if (showText) {
        drawText(ctx, 'KEGIATAN SEKOLAH', 3112, 323, { size: 20, weight: 900, color: '#FFFFFF' });
        drawText(ctx, '9 PROGRAM', 3632, 322, { size: 12, weight: 800, color: '#FEF08A', align: 'right' });
      }
      (copy.p3KegiatanList || []).slice(0, 9).forEach((item, idx) => {
        const ly = 370 + idx * 28.5;
        if (idx % 2 === 1) {
          roundRectPath(ctx, 3070, ly - 17, 570, 24, 6);
          ctx.fillStyle = 'rgba(22, 163, 74, 0.08)';
          ctx.fill();
        }
        drawCheckCircle(ctx, 3084, ly - 5, 7, '#16A34A', '#FFFFFF');
        if (showText) {
          drawText(ctx, item, 3100, ly, { size: 17.6, weight: 700, color: '#06281D', maxWidth: 530 });
        }
      });
    }

    // --- Card C: EKSTRAKURIKULER (Leaf-cut asymmetric card + 2x5 Pill-Tag Grid) ---
    {
      ctx.save();
      setShadow(ctx, 10, 0, 4, 'rgba(6, 40, 29, 0.09)', scale);
      asymRectPath(ctx, 3672, 294, 523, 326, 20, 6, 20, 6);
      const cg = ctx.createLinearGradient(0, 294, 0, 620);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.90)');
      cg.addColorStop(1, 'rgba(240, 250, 244, 0.86)');
      ctx.fillStyle = cg;
      ctx.fill();
      clearShadow(ctx);

      ctx.save();
      asymRectPath(ctx, 3672, 294, 523, 326, 20, 6, 20, 6);
      ctx.clip();
      ctx.fillStyle = '#064E28';
      ctx.fillRect(3672, 294, 523, 44);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(3672, 338, 523, 3.5);
      ctx.restore();

      asymRectPath(ctx, 3672, 294, 523, 326, 20, 6, 20, 6);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(22, 163, 74, 0.28)';
      ctx.stroke();

      drawTrophyCircleIcon(ctx, 3700, 316, 14);
      ctx.restore();

      if (showText) {
        drawText(ctx, 'EKSTRAKURIKULER', 3724, 323, { size: 20, weight: 900, color: '#FFFFFF' });
        drawText(ctx, '9 AKTIF', 4176, 322, { size: 12, weight: 800, color: '#FEF08A', align: 'right' });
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
        ctx.save();
        roundRectPath(ctx, px, py, 240, 42, 10);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.fill();
        ctx.save();
        roundRectPath(ctx, px, py, 240, 42, 10);
        ctx.clip();
        ctx.fillStyle = '#16A34A';
        ctx.fillRect(px, py, 5, 42);
        ctx.restore();
        roundRectPath(ctx, px, py, 240, 42, 10);
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = 'rgba(22, 163, 74, 0.28)';
        ctx.stroke();
        ctx.restore();
        if (showText) {
          drawText(ctx, item, px + 18, py + 27, { size: 16.5, weight: 800, color: '#06281D', maxWidth: 212 });
        }
      });
      // Slot 10: dark-emerald summary pill
      ctx.save();
      roundRectPath(ctx, 3940, 558, 240, 42, 10);
      ctx.fillStyle = '#064E28';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      ctx.restore();
      if (showText) {
        drawText(ctx, '9 EKSKUL RESMI', 4060, 584, { size: 15, weight: 900, color: '#FEF08A', align: 'center' });
      }
    }

    // ==================== 5C. NOTCHED 2x6 PHOTO GALLERY SHOWCASE DECK ====================
    ctx.save();
    roundRectPath(ctx, 2490, 652, 1705, 228, 14);
    const trayGrad = ctx.createLinearGradient(0, 652, 0, 880);
    trayGrad.addColorStop(0, 'rgba(232, 247, 238, 0.78)');
    trayGrad.addColorStop(1, 'rgba(218, 241, 228, 0.84)');
    ctx.fillStyle = trayGrad;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(22, 163, 74, 0.30)';
    ctx.stroke();

    // Top-left notched emerald folder tab
    polyPath(ctx, [[2490, 632], [2885, 632], [2905, 656], [2490, 656]]);
    ctx.fillStyle = '#064E28';
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(2490, 632, 395, 3);

    // Right micro-pill
    roundRectPath(ctx, 4030, 634, 165, 20, 10);
    ctx.fillStyle = '#16A34A';
    ctx.fill();
    ctx.restore();

    if (showText) {
      drawText(ctx, 'GALERI FASILITAS & KEGIATAN', 2508, 649, { size: 14.5, weight: 900, italic: true, color: '#FEF08A' });
      drawText(ctx, '12 DOKUMENTASI', 4112.5, 648, { size: 10.5, weight: 800, color: '#FFFFFF', align: 'center' });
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
      const yAlign = TOP_ALIGN_GALLERY.has(key) ? 0 : 0.5;
      ctx.save();
      setShadow(ctx, 6, 0, 2, 'rgba(6, 40, 29, 0.11)', scale);
      asymRectPath(ctx, gx, gy, gw, gh, 14, 4, 14, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      clearShadow(ctx);

      const img = photoImages[key];
      ctx.save();
      asymRectPath(ctx, gx + 3, gy + 3, gw - 6, gh - 6, 11, 2, 11, 2);
      ctx.clip();
      if (img && img.complete && img.naturalWidth > 0) {
        const ir = img.naturalWidth / img.naturalHeight;
        const br = (gw - 6) / (gh - 6);
        let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
        if (ir > br) {
          sw = img.naturalHeight * br;
          sx = (img.naturalWidth - sw) / 2;
        } else {
          sh = img.naturalWidth / br;
          sy = (img.naturalHeight - sh) * yAlign;
        }
        ctx.drawImage(img, sx, sy, sw, sh, gx + 3, gy + 3, gw - 6, gh - 6);
      } else {
        ctx.fillStyle = '#DCEAE3';
        ctx.fillRect(gx + 3, gy + 3, gw - 6, gh - 6);
      }
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(gx + 3, gy + 3, 22, 3);
      ctx.restore();

      asymRectPath(ctx, gx, gy, gw, gh, 14, 4, 14, 4);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(22, 163, 74, 0.28)';
      ctx.stroke();
      ctx.restore();
    });

    // ==================== 6. ZONA 4: BLENDED PRESTASI 2026 & SPLIT STUDENT SPOTLIGHTS ====================
    // Softly blended frosted-glass outer showcase frame (NO harsh vertical wall at x=4225!)
    ctx.save();
    roundRectPath(ctx, 4228, 294, 758, 486, 18);
    const z4Glass = ctx.createLinearGradient(4228, 294, 4986, 780);
    z4Glass.addColorStop(0, 'rgba(255, 255, 255, 0.48)');
    z4Glass.addColorStop(1, 'rgba(235, 248, 240, 0.52)');
    ctx.fillStyle = z4Glass;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(22, 163, 74, 0.22)';
    ctx.stroke();
    ctx.restore();

    // Chamfered Emerald Header Bar
    {
      const prPts = [[4242, 304], [4952, 304], [4974, 326], [4974, 346], [4242, 346]];
      ctx.save();
      polyPath(ctx, prPts);
      const hg = ctx.createLinearGradient(4242, 304, 4974, 346);
      hg.addColorStop(0, '#064E28');
      hg.addColorStop(1, '#0B6B35');
      ctx.fillStyle = hg;
      ctx.fill();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(4242, 305.75);
      ctx.lineTo(4951.5, 305.75);
      ctx.lineTo(4972.5, 326.75);
      ctx.stroke();
      drawTrophyCircleIcon(ctx, 4268, 325, 14);
      ctx.restore();
    }
    if (showText) {
      drawText(ctx, 'PRESTASI 2026 & SISWA BERPRESTASI', 4292, 332, { size: 19, weight: 900, color: '#FEF08A' });
      drawText(ctx, 'HALL OF FAME', 4944, 331, { size: 12, weight: 800, color: '#FFFFFF', align: 'right' });
    }

    // 3 Blended Framed Award Cards (contain inside soft-mint mat = ZERO poster clipping/distortion!)
    for (let i = 0; i < 3; i++) {
      const ax = 4242 + i * 248;
      const ay = 356, aw = 236, ah = 242;
      ctx.save();
      setShadow(ctx, 8, 0, 3, 'rgba(6, 40, 29, 0.10)', scale);
      roundRectPath(ctx, ax, ay, aw, ah, 14);
      const awGrad = ctx.createLinearGradient(0, ay, 0, ay + ah);
      awGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      awGrad.addColorStop(1, 'rgba(242, 250, 245, 0.88)');
      ctx.fillStyle = awGrad;
      ctx.fill();
      clearShadow(ctx);

      ctx.save();
      roundRectPath(ctx, ax, ay, aw, ah, 14);
      ctx.clip();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(ax, ay, aw, 3);
      ctx.restore();

      // Soft-mint poster mat preserving exact native aspect (714x612 = 1.17:1)
      roundRectPath(ctx, ax + 8, 366, 220, 170, 9);
      ctx.fillStyle = '#EBF5EF';
      ctx.fill();
      ctx.save();
      roundRectPath(ctx, ax + 8, 366, 220, 170, 9);
      ctx.clip();
      drawContainImage(ctx, ax + 8, 366, 220, 170, photoImages['p5Award' + (i + 1)]);
      ctx.restore();
      roundRectPath(ctx, ax + 8, 366, 220, 170, 9);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(6, 78, 40, 0.12)';
      ctx.stroke();

      // Outer card hairline border
      roundRectPath(ctx, ax, ay, aw, ah, 14);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(22, 163, 74, 0.26)';
      ctx.stroke();

      // Integrated rank pill placed cleanly BELOW poster mat (ZERO overlap!)
      roundRectPath(ctx, ax + 44, 540, 148, 20, 10);
      ctx.fillStyle = '#064E28';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      ctx.restore();

      const item = (copy.p5Awards || [])[i];
      if (showText && item) {
        drawText(ctx, item.rank, ax + 118, 554.5, { size: 11.5, weight: 900, color: '#FEF08A', align: 'center', maxWidth: 136 });
        drawText(ctx, item.title, ax + 118, 576, { size: 12.2, weight: 800, color: '#06281D', align: 'center', maxWidth: 218 });
        drawText(ctx, item.level, ax + 118, 591, { size: 10.2, weight: 600, color: '#4B6158', align: 'center', maxWidth: 218 });
      }
    }

    // 2 Horizontal Split Editorial Student Spotlight Cards (1:1 square photo on left = ZERO squish/face cut!)
    [
      {
        x: 4242, key: 'p1StudentLeft', badge: 'UJIKOM 2026',
        title1: 'UJIKOM RPL & TBSM', title2: 'Kompeten & Siap Kerja',
        sub1: 'Sertifikasi Uji Kompetensi', sub2: 'Standar Dunia Industri',
      },
      {
        x: 4614, key: 'p1StudentRight', badge: 'LULUS PTN',
        title1: 'LULUS PTN 2026', title2: 'UIN Sunan Gunung Djati',
        sub1: 'Siswa Berprestasi MHC', sub2: 'Lolos Seleksi PTN Negeri',
      },
    ].forEach((st) => {
      const sy = 608, sw = 360, sh = 162;
      ctx.save();
      setShadow(ctx, 8, 0, 3, 'rgba(6, 40, 29, 0.11)', scale);
      asymRectPath(ctx, st.x, sy, sw, sh, 18, 6, 18, 6);
      const stGrad = ctx.createLinearGradient(st.x, sy, st.x + sw, sy + sh);
      stGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      stGrad.addColorStop(1, 'rgba(236, 248, 241, 0.90)');
      ctx.fillStyle = stGrad;
      ctx.fill();
      clearShadow(ctx);

      // Subtle 3px top gold accent clipped inside card
      ctx.save();
      asymRectPath(ctx, st.x, sy, sw, sh, 18, 6, 18, 6);
      ctx.clip();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(st.x, sy, sw, 3);
      ctx.restore();

      // Left exact 1:1 square portrait frame matching native 390x396 (0.98:1)
      const px = st.x + 7, py = sy + 7, ps = 148;
      const img = photoImages[st.key];
      ctx.save();
      asymRectPath(ctx, px, py, ps, ps, 14, 4, 14, 4);
      ctx.clip();
      if (img && img.complete && img.naturalWidth > 0) {
        const ir = img.naturalWidth / img.naturalHeight;
        const br = 1;
        let sx = 0, syi = 0, swi = img.naturalWidth, shi = img.naturalHeight;
        if (ir > br) {
          swi = img.naturalHeight * br;
          sx = (img.naturalWidth - swi) / 2;
        } else {
          shi = img.naturalWidth / br;
          syi = (img.naturalHeight - shi) / 2;
        }
        ctx.drawImage(img, sx, syi, swi, shi, px, py, ps, ps);
      } else {
        ctx.fillStyle = '#DCEAE3';
        ctx.fillRect(px, py, ps, ps);
      }
      ctx.restore();
      asymRectPath(ctx, px, py, ps, ps, 14, 4, 14, 4);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(234, 179, 8, 0.65)';
      ctx.stroke();

      // Outer leaf-cut card border
      asymRectPath(ctx, st.x, sy, sw, sh, 18, 6, 18, 6);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(22, 163, 74, 0.34)';
      ctx.stroke();

      // Right editorial badge pill
      roundRectPath(ctx, st.x + 167, sy + 18, 118, 24, 12);
      ctx.fillStyle = '#064E28';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();

      // Gold micro-rule divider
      roundRectPath(ctx, st.x + 169, sy + 101, 52, 3, 1.5);
      ctx.fillStyle = '#EAB308';
      ctx.fill();
      ctx.restore();

      if (showText) {
        drawText(ctx, st.badge, st.x + 226, sy + 34, { size: 11.2, weight: 900, color: '#FEF08A', align: 'center' });
        drawText(ctx, st.title1, st.x + 169, sy + 66, { size: 16.5, weight: 900, color: '#064E28', maxWidth: 180 });
        drawText(ctx, st.title2, st.x + 169, sy + 88, { size: 14.5, weight: 800, color: '#0B6B35', maxWidth: 180 });
        drawText(ctx, st.sub1, st.x + 169, sy + 123, { size: 12, weight: 700, color: '#335246', maxWidth: 180 });
        drawText(ctx, st.sub2, st.x + 169, sy + 141, { size: 12, weight: 700, color: '#335246', maxWidth: 180 });
      }
    });

    // ==================== 7. CONTINUOUS SUNNY-GOLD BASE (CONTACTS + BLENDED ALUMNI DECK) ====================
    ctx.fillStyle = '#FACC15';
    polyPath(ctx, [[1173, 892], [4225, 892], [4225, 990], [1188, 990]]);
    ctx.fill();

    // Seamlessly stepped-up chamfered Alumni Prestige Deck (NO harsh vertical wall!)
    const alumniPts = [[4225, 892], [4246, 788], [5000, 788], [5000, 990], [4225, 990]];
    ctx.save();
    polyPath(ctx, alumniPts);
    const alumniBg = ctx.createLinearGradient(4225, 788, 5000, 990);
    alumniBg.addColorStop(0, '#FACC15');
    alumniBg.addColorStop(0.55, '#FDE047');
    alumniBg.addColorStop(1, '#EAB308');
    ctx.fillStyle = alumniBg;
    ctx.fill();

    // Subtle curved translucent sheen across gold deck
    ctx.save();
    polyPath(ctx, alumniPts);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(4225, 935);
    ctx.quadraticCurveTo(4580, 825, 5000, 900);
    ctx.lineTo(5000, 990);
    ctx.lineTo(4225, 990);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fill();
    ctx.restore();

    // Chamfered dark-emerald header strip
    polyPath(ctx, [[4246, 788], [5000, 788], [5000, 822], [4239, 822]]);
    ctx.fillStyle = '#064E28';
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(4239, 822, 761, 2.5);
    drawStarCircleIcon(ctx, 4398, 805, 11, '#FACC15', '#064E28');
    ctx.restore();

    if (showText) {
      drawText(ctx, 'ALUMNI & ATLET PRO FUTSAL • LIGA INDONESIA', 4620, 811, {
        size: 15.5, weight: 900, color: '#FEF08A', align: 'center', maxWidth: 420,
      });
    }

    // 4 Warm Blended Honey-Cream Frosted Alumni Plaques (2x2)
    (copy.p5AlumniList || []).slice(0, 4).forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ax = 4244 + col * 374;
      const ay = 832 + row * 77;
      const aw = 362, ah = 68;
      ctx.save();
      setShadow(ctx, 6, 0, 2, 'rgba(120, 53, 15, 0.12)', scale);
      asymRectPath(ctx, ax, ay, aw, ah, 14, 4, 14, 4);
      const alGrad = ctx.createLinearGradient(ax, ay, ax, ay + ah);
      alGrad.addColorStop(0, 'rgba(255, 251, 235, 0.84)');
      alGrad.addColorStop(1, 'rgba(254, 243, 199, 0.90)');
      ctx.fillStyle = alGrad;
      ctx.fill();
      clearShadow(ctx);

      ctx.save();
      asymRectPath(ctx, ax, ay, aw, ah, 14, 4, 14, 4);
      ctx.clip();
      ctx.fillStyle = '#064E28';
      ctx.fillRect(ax, ay, 4, ah);
      ctx.restore();

      asymRectPath(ctx, ax, ay, aw, ah, 14, 4, 14, 4);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.34)';
      ctx.stroke();

      drawStarCircleIcon(ctx, ax + 26, ay + 34, 12.5, '#064E28', '#FACC15');
      ctx.restore();

      if (showText) {
        drawText(ctx, item.name, ax + 46, ay + 28, { size: 13.5, weight: 900, color: '#06281D', maxWidth: 306 });
        drawText(ctx, item.desc, ax + 46, ay + 47, { size: 10.3, weight: 700, color: '#1E3D31', maxWidth: 306 });
      }
    });

    // Contact strip title badge + 3 WA clusters
    ctx.save();
    roundRectPath(ctx, 1208, 905, 250, 72, 12);
    ctx.fillStyle = '#064E28';
    ctx.fill();
    ctx.restore();
    if (showText) {
      drawText(ctx, 'INFORMASI', 1333, 935, { size: 21, weight: 900, color: '#FEF08A', align: 'center' });
      drawText(ctx, 'PENDAFTARAN', 1333, 963, { size: 21, weight: 900, color: '#FFFFFF', align: 'center' });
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
      drawWhatsAppBadge(ctx, cl.x, 910, 62);
      if (showText) {
        drawText(ctx, formatContact(cl.c1), cl.x + 76, 935, {
          size: 22.5, weight: 800, color: '#06281D', maxWidth: 810,
        });
        drawText(ctx, formatContact(cl.c2), cl.x + 76, 968, {
          size: 21.5, weight: 800, color: '#06281D', maxWidth: 810,
        });
      }
    });

    // Top & bottom sunny-gold edge rails
    ctx.fillStyle = makeSunnyGoldGrad(ctx, 0, 0, 5000, 0);
    ctx.fillRect(0, 0, 5000, 10);
    ctx.fillRect(0, 990, 5000, 10);

    ctx.restore();
  }

  return { renderBannerToCanvas };
});
