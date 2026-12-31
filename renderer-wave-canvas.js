(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BannerWaveCanvasRenderer = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const FONT_FAMILY = "'Inter', 'Plus Jakarta Sans', 'Segoe UI', Roboto, Arial, sans-serif";

  // ==================== SHARED VARIED SILHOUETTE HELPERS ====================
  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r || 0, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  // 1. Organic leaf-cut asymmetric curves
  function asymRectPath(ctx, x, y, w, h, rTL, rTR, rBR, rBL) {
    const maxR = Math.min(w, h) / 2;
    const tl = Math.min(rTL || 0, maxR);
    const tr = Math.min(rTR || 0, maxR);
    const br = Math.min(rBR || 0, maxR);
    const bl = Math.min(rBL || 0, maxR);
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl);
    ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
  }

  // 2. Architectural chamfered / beveled corners
  function chamferRectPath(ctx, x, y, w, h, cTL, cTR, cBR, cBL, r) {
    const rr = r || 0;
    ctx.beginPath();
    if (cTL > 0) {
      ctx.moveTo(x, y + cTL);
      ctx.lineTo(x + cTL, y);
    } else {
      ctx.moveTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
    }
    if (cTR > 0) {
      ctx.lineTo(x + w - cTR, y);
      ctx.lineTo(x + w, y + cTR);
    } else {
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    }
    if (cBR > 0) {
      ctx.lineTo(x + w, y + h - cBR);
      ctx.lineTo(x + w - cBR, y + h);
    } else {
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    }
    if (cBL > 0) {
      ctx.lineTo(x + cBL, y + h);
      ctx.lineTo(x, y + h - cBL);
    } else {
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    }
    ctx.closePath();
  }

  // 3. Concave corner-notched ticket / plaque silhouette
  function ticketPath(ctx, x, y, w, h, notch) {
    const n = Math.min(notch || 12, w / 4, h / 4);
    ctx.beginPath();
    ctx.moveTo(x + n, y);
    ctx.lineTo(x + w - n, y);
    ctx.arc(x + w, y, n, Math.PI, Math.PI * 0.5, true);
    ctx.lineTo(x + w, y + h - n);
    ctx.arc(x + w, y + h, n, -Math.PI * 0.5, Math.PI, true);
    ctx.lineTo(x + n, y + h);
    ctx.arc(x, y + h, n, 0, -Math.PI * 0.5, true);
    ctx.lineTo(x, y + n);
    ctx.arc(x, y, n, Math.PI * 0.5, 0, true);
    ctx.closePath();
  }

  // 4. Raised curved folder-tab card
  function folderTabPath(ctx, x, y, w, h, tabW, tabH, r) {
    const rr = Math.min(r || 16, w / 4, (h - tabH) / 3);
    const tx0 = x + (w - tabW) / 2;
    const tx1 = tx0 + tabW;
    ctx.beginPath();
    ctx.moveTo(x + rr, y + tabH);
    ctx.lineTo(tx0 - 18, y + tabH);
    ctx.quadraticCurveTo(tx0 - 4, y + tabH, tx0 + 2, y + tabH - 12);
    ctx.lineTo(tx0 + 8, y + 10);
    ctx.quadraticCurveTo(tx0 + 12, y, tx0 + 24, y);
    ctx.lineTo(tx1 - 24, y);
    ctx.quadraticCurveTo(tx1 - 12, y, tx1 - 8, y + 10);
    ctx.lineTo(tx1 - 2, y + tabH - 12);
    ctx.quadraticCurveTo(tx1 + 4, y + tabH, tx1 + 18, y + tabH);
    ctx.lineTo(x + w - rr, y + tabH);
    ctx.quadraticCurveTo(x + w, y + tabH, x + w, y + tabH + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + tabH + rr);
    ctx.quadraticCurveTo(x, y + tabH, x + rr, y + tabH);
    ctx.closePath();
  }

  // 5. Scalloped rosette seal
  function scallopedSealPath(ctx, cx, cy, rOuter, rInner, lobes) {
    const steps = lobes * 2;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const ang = (i * Math.PI) / lobes - Math.PI / 2;
      const rr = i % 2 === 0 ? rOuter : rInner;
      const px = cx + Math.cos(ang) * rr;
      const py = cy + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else {
        const prevAng = ((i - 0.5) * Math.PI) / lobes - Math.PI / 2;
        const cpR = (i % 2 === 0 ? rOuter : rInner) * 1.03;
        ctx.quadraticCurveTo(cx + Math.cos(prevAng) * cpR, cy + Math.sin(prevAng) * cpR, px, py);
      }
    }
    ctx.closePath();
  }

  // 6. Subtle S-curved ribbon capsule
  function waveRibbonPath(ctx, x, y, w, h, amp) {
    const a = amp || 8;
    ctx.beginPath();
    ctx.moveTo(x + 22, y);
    ctx.bezierCurveTo(x + w * 0.35, y - a, x + w * 0.65, y + a, x + w - 22, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + h / 2);
    ctx.quadraticCurveTo(x + w, y + h, x + w - 22, y + h);
    ctx.bezierCurveTo(x + w * 0.65, y + h + a, x + w * 0.35, y + h - a, x + 22, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h / 2);
    ctx.quadraticCurveTo(x, y, x + 22, y);
    ctx.closePath();
  }

  function setShadow(ctx, blur, ox, oy, color, scale) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur * scale;
    ctx.shadowOffsetX = ox * scale;
    ctx.shadowOffsetY = oy * scale;
  }

  function clearShadow(ctx) {
    ctx.shadowColor = 'rgba(0,0,0,0)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  function makeLinearGrad(ctx, x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([pos, col]) => g.addColorStop(pos, col));
    return g;
  }

  function drawCoverInPath(ctx, pathFn, x, y, w, h, img) {
    if (!img || !img.complete || !img.naturalWidth) return;
    ctx.save();
    pathFn(ctx);
    ctx.clip();
    const ir = img.naturalWidth / img.naturalHeight;
    const br = w / h;
    let dw = w, dh = h, dx = x, dy = y;
    if (ir > br) {
      dh = h;
      dw = h * ir;
      dx = x - (dw - w) / 2;
    } else {
      dw = w;
      dh = w / ir;
      dy = y - (dh - h) / 2;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  function drawContainImage(ctx, x, y, w, h, img) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const ir = img.naturalWidth / img.naturalHeight;
    const br = w / h;
    let dw = w, dh = h;
    if (ir > br) dh = w / ir;
    else dw = h * ir;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function drawCircularLogo(ctx, cx, cy, clipR, logoSize, img) {
    if (!img || !img.complete || !img.naturalWidth) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, clipR, 0, Math.PI * 2);
    ctx.clip();
    const nw = img.naturalWidth, nh = img.naturalHeight;
    const ratio = Math.min(logoSize / nw, logoSize / nh);
    const dw = nw * ratio, dh = nh * ratio;
    ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
  }

  function drawText(ctx, text, x, y, opts) {
    if (!text) return;
    const o = opts || {};
    ctx.save();
    ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 700} ${o.size || 18}px ${FONT_FAMILY}`;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'alphabetic';
    if (o.stroke) {
      ctx.strokeStyle = o.stroke;
      ctx.lineWidth = o.lineWidth || 6;
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      if (o.maxWidth) ctx.strokeText(text, x, y, o.maxWidth);
      else ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = o.fill || o.color || '#064E28';
    if (o.maxWidth) ctx.fillText(text, x, y, o.maxWidth);
    else ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawCheck(ctx, cx, cy, r, bg, tickColor) {
    ctx.save();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = tickColor;
    ctx.lineWidth = Math.max(1.8, r * 0.28);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.42, cy + r * 0.02);
    ctx.lineTo(cx - r * 0.1, cy + r * 0.36);
    ctx.lineTo(cx + r * 0.44, cy - r * 0.3);
    ctx.stroke();
    ctx.restore();
  }

  function wrapLines(text, maxChars) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    const out = [];
    let cur = '';
    words.forEach((w) => {
      const cand = cur ? cur + ' ' + w : w;
      if (cand.length > maxChars && cur) {
        out.push(cur);
        cur = w;
      } else {
        cur = cand;
      }
    });
    if (cur) out.push(cur);
    return out;
  }

  // ==================== PURE VECTOR ICONS ====================
  function drawGradCapAndScroll(ctx, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.14);
    ctx.scale(s, s);
    ctx.save();
    ctx.translate(10, 28);
    ctx.rotate(-0.08);
    roundRectPath(ctx, -34, -8, 66, 16, 8);
    ctx.fillStyle = '#FFFDF5';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#063B14';
    ctx.stroke();
    ctx.fillStyle = '#EAB308';
    ctx.fillRect(-6, -8, 12, 16);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-3, -10, 6, 20);
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(26, 0);
    ctx.lineTo(22, 19);
    ctx.quadraticCurveTo(0, 28, -22, 19);
    ctx.closePath();
    ctx.fillStyle = '#1E293B';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#052E10';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(50, -6);
    ctx.lineTo(0, 14);
    ctx.lineTo(-50, -6);
    ctx.closePath();
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(-34, 4);
    ctx.lineTo(-36, 28);
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(-36, 30, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawOpenBook(ctx, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.14);
    ctx.scale(s, s);
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#052E10';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(-48, 12);
    ctx.lineTo(-40, -24);
    ctx.lineTo(0, -14);
    ctx.lineTo(40, -24);
    ctx.lineTo(48, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.quadraticCurveTo(-22, 4, -40, 8);
    ctx.lineTo(-34, -22);
    ctx.quadraticCurveTo(-16, -24, 0, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.quadraticCurveTo(22, 4, 40, 8);
    ctx.lineTo(34, -22);
    ctx.quadraticCurveTo(16, -24, 0, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.2;
    [-12, -5, 2].forEach((ly) => {
      ctx.beginPath();
      ctx.moveTo(-28, ly);
      ctx.lineTo(-8, ly + 4);
      ctx.moveTo(8, ly + 4);
      ctx.lineTo(28, ly);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawLaptopIcon(ctx, cx, cy, s, showText) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    roundRectPath(ctx, -32, -22, 64, 40, 5);
    ctx.fillStyle = '#1E293B';
    ctx.fill();
    ctx.strokeStyle = '#064E28';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    roundRectPath(ctx, -26, -16, 52, 28, 3);
    ctx.fillStyle = '#38BDF8';
    ctx.fill();
    if (showText) {
      drawText(ctx, '</>', 0, 4, { size: 17, weight: 900, color: '#063B14', align: 'center' });
    } else {
      ctx.strokeStyle = '#063B14';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-10, -4); ctx.lineTo(-16, 0); ctx.lineTo(-10, 4);
      ctx.moveTo(10, -4); ctx.lineTo(16, 0); ctx.lineTo(10, 4);
      ctx.moveTo(3, -6); ctx.lineTo(-3, 6);
      ctx.stroke();
    }
    roundRectPath(ctx, -39, 18, 78, 8, 4);
    ctx.fillStyle = '#CBD5E1';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawMotoIcon(ctx, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-24, 12, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(24, 12, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath(); ctx.arc(-24, 12, 4, 0, Math.PI * 2); ctx.arc(24, 12, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16A34A';
    ctx.strokeStyle = '#052E10';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-24, 10); ctx.lineTo(-10, -8); ctx.lineTo(14, -8); ctx.lineTo(26, 8); ctx.lineTo(4, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(18, -18); ctx.lineTo(26, -16); ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath(); ctx.arc(20, -4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawMegaphoneIcon(ctx, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.22);
    ctx.scale(s, s);
    ctx.fillStyle = '#064E28';
    ctx.strokeStyle = '#052E10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, -6); ctx.lineTo(12, -16); ctx.lineTo(12, 16); ctx.lineTo(-16, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-14, 5, 7, 14);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-20, -5, 5, 10);
    ctx.strokeStyle = '#064E28';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(18, -6); ctx.lineTo(24, -10);
    ctx.moveTo(19, 0); ctx.lineTo(27, 0);
    ctx.moveTo(18, 6); ctx.lineTo(24, 10);
    ctx.stroke();
    ctx.restore();
  }

  function drawTrophyIcon(ctx, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(-22, -6, 11, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(22, -6, 11, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    const g = makeLinearGrad(ctx, -20, -24, 20, 20, [[0, '#FEF08A'], [0.5, '#FACC15'], [1, '#CA8A04']]);
    ctx.fillStyle = g;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-22, -24); ctx.lineTo(22, -24); ctx.lineTo(16, 4); ctx.quadraticCurveTo(0, 18, -16, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-5, 10, 10, 12);
    ctx.strokeRect(-5, 10, 10, 12);
    roundRectPath(ctx, -18, 22, 36, 10, 3);
    ctx.fillStyle = '#064E28';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawMedalIcon(ctx, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(-22, 36); ctx.lineTo(-6, 30); ctx.lineTo(0, 36); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, 8); ctx.lineTo(22, 36); ctx.lineTo(6, 30); ctx.lineTo(0, 36); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = makeLinearGrad(ctx, -20, -24, 20, 16, [[0, '#FEF08A'], [1, '#D97706']]);
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(0, -4, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -4, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? 9 : 4;
      const px = Math.cos(ang) * rr, py = -4 + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPaperPlaneIcon(ctx, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);
    ctx.scale(s, s);
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#064E28';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(28, -18); ctx.lineTo(6, 22); ctx.lineTo(-4, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#EAB308';
    ctx.beginPath(); ctx.moveTo(-4, 6); ctx.lineTo(28, -18); ctx.lineTo(-10, 14); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawCameraIcon(ctx, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.12);
    ctx.scale(s, s);
    roundRectPath(ctx, -30, -18, 60, 40, 8);
    ctx.fillStyle = '#1E293B'; ctx.fill(); ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 3; ctx.stroke();
    roundRectPath(ctx, -12, -26, 24, 10, 3);
    ctx.fillStyle = '#334155'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E2E8F0'; ctx.beginPath(); ctx.arc(0, 2, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(0, 2, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.arc(-3, -1, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FEF08A'; ctx.beginPath(); ctx.arc(19, -9, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawContactBadge(ctx, kind, x, y, size) {
    const cx = x + size / 2, cy = y + size / 2;
    ctx.save();
    roundRectPath(ctx, x, y, size, size, size * 0.28);
    if (kind === 'wa') {
      ctx.fillStyle = makeLinearGrad(ctx, x, y, x, y + size, [[0, '#22C55E'], [1, '#15803D']]);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy - 0.5, size * 0.28, 0.72 * Math.PI, 2.38 * Math.PI);
      ctx.lineTo(cx - size * 0.26, cy + size * 0.26);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(cx, cy - 0.5, size * 0.10, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'ig') {
      ctx.fillStyle = makeLinearGrad(ctx, x, y + size, x + size, y, [
        [0, '#FEDA75'], [0.28, '#FA7E1E'], [0.55, '#D62976'], [0.8, '#962FBF'], [1, '#4F5BD5'],
      ]);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, cx - size * 0.27, cy - size * 0.27, size * 0.54, size * 0.54, size * 0.14);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, size * 0.13, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(cx + size * 0.15, cy - size * 0.15, size * 0.04, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#2563EB';
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, size * 0.28, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy, size * 0.13, size * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - size * 0.27, cy); ctx.lineTo(cx + size * 0.27, cy); ctx.stroke();
    }
    ctx.restore();
  }

  function drawShapeCard(ctx, pathFn, fillStyle, borderStyle, borderW, scale) {
    ctx.save();
    setShadow(ctx, 14, 0, 6, 'rgba(3, 46, 14, 0.28)', scale);
    pathFn(ctx);
    ctx.fillStyle = fillStyle;
    ctx.fill();
    clearShadow(ctx);
    if (borderStyle && borderW) {
      ctx.lineWidth = borderW;
      ctx.strokeStyle = borderStyle;
      ctx.stroke();
    }
    ctx.restore();
  }

  // ==================== MAIN RENDER FUNCTION ====================
  function renderBannerToCanvas(canvas, spec, targetWidth, targetHeight, options) {
    const opts = options || {};
    const showText = opts.showText !== false;
    const copy = opts.copy || spec.defaultCopy;
    const logoImage = opts.logoImage || null;
    const photoImages = opts.photoImages || {};
    const scale = targetWidth / spec.width;

    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(scale, scale);

    // ==================== 0. DISCIPLINED 60-30-10 EMERALD-JADE WAVE BACKDROP ====================
    // 60%: Calm deep emerald → fresh forest-jade base canvas
    ctx.fillStyle = makeLinearGrad(ctx, 0, 0, 5000, 1000, [
      [0, '#04341F'], [0.35, '#0A5A35'], [0.68, '#07492B'], [1, '#032B19'],
    ]);
    ctx.fillRect(0, 0, 5000, 1000);

    // 30%: 3 continuous sweeping panoramic tonal waves (same hue family, zero neon clash)
    // Wave 1: upper-mid soft emerald wave flowing across Zones 1 → 4
    ctx.save();
    ctx.globalAlpha = 0.68;
    ctx.beginPath();
    ctx.moveTo(0, 290);
    ctx.bezierCurveTo(920, 140, 1980, 390, 3120, 210);
    ctx.bezierCurveTo(3880, 90, 4440, 240, 5000, 130);
    ctx.lineTo(5000, 1000);
    ctx.lineTo(0, 1000);
    ctx.closePath();
    ctx.fillStyle = makeLinearGrad(ctx, 0, 120, 5000, 620, [
      [0, '#0E6D3E'], [0.48, '#14844C'], [1, '#0C6639'],
    ]);
    ctx.fill();
    ctx.restore();

    // Wave 2: subtle diagonal mint-emerald depth veil across Zone 3 → 4
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(2120, 0);
    ctx.bezierCurveTo(2860, 260, 3480, 80, 4420, 0);
    ctx.lineTo(5000, 0);
    ctx.lineTo(5000, 680);
    ctx.bezierCurveTo(4160, 740, 3140, 460, 2080, 620);
    ctx.closePath();
    ctx.fillStyle = '#107A46';
    ctx.fill();
    ctx.restore();

    // Wave 3: lower deep-jade wave grounding lower cards, contacts, QR & galeri for crisp contrast
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, 620);
    ctx.bezierCurveTo(860, 500, 1680, 700, 2640, 600);
    ctx.bezierCurveTo(3480, 515, 4240, 690, 5000, 580);
    ctx.lineTo(5000, 1000);
    ctx.lineTo(0, 1000);
    ctx.closePath();
    ctx.fillStyle = makeLinearGrad(ctx, 0, 540, 5000, 1000, [
      [0, '#064427'], [0.52, '#0B5C35'], [1, '#04321D'],
    ]);
    ctx.fill();
    ctx.restore();

    // 10%: Soft atmospheric light blooms behind key focal points
    const centerBloom = ctx.createRadialGradient(2650, 130, 30, 2650, 130, 760);
    centerBloom.addColorStop(0, 'rgba(254, 240, 138, 0.14)');
    centerBloom.addColorStop(0.55, 'rgba(134, 239, 172, 0.06)');
    centerBloom.addColorStop(1, 'rgba(4, 52, 31, 0)');
    ctx.fillStyle = centerBloom;
    ctx.fillRect(1840, 0, 1620, 420);

    const awardsBloom = ctx.createRadialGradient(4265, 360, 24, 4265, 360, 620);
    awardsBloom.addColorStop(0, 'rgba(167, 243, 208, 0.11)');
    awardsBloom.addColorStop(0.6, 'rgba(254, 240, 138, 0.05)');
    awardsBloom.addColorStop(1, 'rgba(4, 52, 31, 0)');
    ctx.fillStyle = awardsBloom;
    ctx.fillRect(3600, 0, 1400, 760);

    // Delicate metallic-gold & mint hairline wave accents (restrained 2-3px)
    [
      [[0, 290], [920, 140], [1980, 390], [3120, 210], '#FEF08A', 0.26, 2.5],
      [[3120, 210], [3880, 90], [4440, 240], [5000, 130], '#FACC15', 0.24, 2.5],
      [[0, 620], [860, 500], [1680, 700], [2640, 600], '#FACC15', 0.22, 2.2],
      [[2640, 600], [3480, 515], [4240, 690], [5000, 580], '#FEF08A', 0.24, 2.2],
      [[1780, 304], [2660, 194], [3540, 364], [5000, 224], '#86EFAC', 0.18, 1.3],
      [[1760, 646], [2680, 540], [3680, 708], [5000, 606], '#86EFAC', 0.18, 1.3],
    ].forEach(([p0, p1, p2, p3, col, op, lw]) => {
      ctx.save();
      ctx.globalAlpha = op;
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
      ctx.stroke();
      ctx.restore();
    });

    // Subtle corner dot matrices for print-grade polish
    const drawDots = (sx, sy, cols, rows, gap, r, col) => {
      ctx.save();
      ctx.fillStyle = col;
      for (let ry = 0; ry < rows; ry++) {
        for (let cx = 0; cx < cols; cx++) {
          ctx.beginPath();
          ctx.arc(sx + cx * gap, sy + ry * gap, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };
    drawDots(26, 28, 4, 3, 18, 2.6, 'rgba(254, 240, 138, 0.20)');
    drawDots(4914, 28, 4, 3, 18, 2.6, 'rgba(254, 240, 138, 0.20)');
    drawDots(4914, 932, 4, 3, 18, 2.6, 'rgba(254, 240, 138, 0.20)');

    // ==================== 1. ZONE 1: ATMOSPHERIC HERO SPMB + FUTSAL + 2x2 REELS ====================
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1110, 0);
    ctx.lineTo(1062, 1000);
    ctx.lineTo(0, 1000);
    ctx.closePath();
    ctx.clip();

    // Softly blended indoor futsal court backdrop (Design 2 signature!)
    if (photoImages.p4Lapangan && photoImages.p4Lapangan.complete && photoImages.p4Lapangan.naturalWidth > 0) {
      drawCoverInPath(ctx, (c) => { c.beginPath(); c.rect(0, 0, 1130, 680); }, 0, 0, 1130, 680, photoImages.p4Lapangan);
    }
    // Calm emerald top veil → luminous soft cream-white halo behind team → rich forest emerald ground
    ctx.fillStyle = makeLinearGrad(ctx, 0, 0, 0, 1000, [
      [0, 'rgba(4, 52, 31, 0.72)'],
      [0.24, 'rgba(247, 253, 249, 0.56)'],
      [0.44, 'rgba(247, 253, 249, 0.86)'],
      [0.60, 'rgba(10, 90, 53, 0.82)'],
      [0.72, '#064427'],
      [1, '#04321D'],
    ]);
    ctx.fillRect(0, 0, 1130, 1000);

    // Soft warm cream radial glow behind the 11-person team
    const hGlow = ctx.createRadialGradient(545, 425, 30, 545, 425, 470);
    hGlow.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
    hGlow.addColorStop(0.55, 'rgba(254, 240, 138, 0.28)');
    hGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, 200, 1120, 440);
    ctx.restore();

    // Zone 1 Top Header
    ctx.save();
    ctx.translate(546, 52);
    ctx.rotate(-0.025);
    setShadow(ctx, 10, 0, 4, 'rgba(3, 38, 12, 0.34)', scale);
    asymRectPath(ctx, -280, -28, 560, 56, 28, 8, 28, 8);
    ctx.fillStyle = makeLinearGrad(ctx, -280, 0, 280, 0, [[0, '#044E19'], [0.5, '#0F8E23'], [1, '#044E19']]);
    ctx.fill();
    clearShadow(ctx);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#FEF08A';
    ctx.stroke();
    if (showText) {
      drawText(ctx, copy.p1Kicker || 'Telah Dibuka', 0, 13, { size: 36, weight: 900, italic: true, color: '#FFFFFF', align: 'center' });
    }
    ctx.restore();

    if (showText) {
      ctx.save();
      setShadow(ctx, 12, 0, 5, 'rgba(3, 38, 12, 0.34)', scale);
      drawText(ctx, copy.p1MainTitle || 'SPMB', 546, 178, {
        size: 128, weight: 900, italic: true, fill: '#FFFFFF', stroke: '#065E1C', lineWidth: 20, align: 'center',
      });
      ctx.restore();
      drawText(ctx, `${copy.p1MainSub1 || 'SISTEM PENERIMAAN'} ${copy.p1MainSub2 || 'MURID BARU'}`, 546, 210, {
        size: 23.5, weight: 900, italic: true, fill: '#FEF08A', stroke: '#04341F', lineWidth: 5, align: 'center', maxWidth: 940,
      });
    }

    // Slanted dark-emerald school ribbon
    drawShapeCard(
      ctx,
      (c) => waveRibbonPath(c, 96, 218, 898, 38, 6),
      '#064E28',
      '#FACC15',
      2.6,
      scale
    );
    if (showText) {
      drawText(ctx, copy.p1SchoolTag || 'SMK MUTHIA HARAPAN CICALENGKA', 546, 245, {
        size: 21, weight: 900, italic: true, color: '#FEF08A', align: 'center', maxWidth: 820,
      });
    }

    // Tilted leaf-cut Polaroids framing the 11-person Futsal team
    const drawLeafPolaroid = (cx, cy, ang, img, cap) => {
      if (!img || !img.complete || !img.naturalWidth) return;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((ang * Math.PI) / 180);
      drawShapeCard(ctx, (c) => asymRectPath(c, -86, -104, 172, 208, 28, 6, 28, 6), '#FFFFFF', '#FACC15', 3.2, scale);
      drawCoverInPath(ctx, (c) => asymRectPath(c, -78, -96, 156, 160, 22, 4, 16, 4), -78, -96, 156, 160, img);
      if (showText && cap) {
        drawText(ctx, cap, 0, 87, { size: 11.4, weight: 900, color: '#064E28', align: 'center', maxWidth: 150 });
      }
      ctx.restore();
    };
    drawLeafPolaroid(118, 428, -5, photoImages.p1StudentLeft, 'UJIKOM RPL & TBSM');
    drawLeafPolaroid(968, 428, 5, photoImages.p1StudentRight, 'LULUS PTN • UIN SGD');

    // Centered 11-person Futsal team with luminous 2-layer outer glow
    if (photoImages.p1Team && photoImages.p1Team.complete && photoImages.p1Team.naturalWidth > 0) {
      ctx.save();
      setShadow(ctx, 26, 0, 0, 'rgba(250, 204, 21, 0.85)', scale);
      drawContainImage(ctx, 204, 264, 678, 336, photoImages.p1Team);
      setShadow(ctx, 11, 0, 0, 'rgba(255, 255, 255, 0.96)', scale);
      drawContainImage(ctx, 204, 264, 678, 336, photoImages.p1Team);
      clearShadow(ctx);
      ctx.restore();
    }

    // Curved "CAMPUS OF CHAMPIONS" warm gold ribbon
    drawShapeCard(
      ctx,
      (c) => waveRibbonPath(c, 112, 588, 862, 46, 7),
      makeLinearGrad(ctx, 112, 588, 974, 634, [[0, '#EAB308'], [0.5, '#FEF08A'], [1, '#EAB308']]),
      '#04341F',
      3.5,
      scale
    );
    if (showText) {
      drawText(ctx, copy.p1ChampionsLabel || 'CAMPUS OF CHAMPIONS', 543, 621, {
        size: 30, weight: 900, italic: true, fill: '#FFFFFF', stroke: '#064E28', lineWidth: 9, align: 'center', maxWidth: 800,
      });
    }

    // HUGE 2x2 alternating chamfered & leaf-cut mosaic of all 4 Highlight Reels
    for (let i = 0; i < 4; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const rx = 32 + col * 510;
      const ry = 652 + row * 162;
      const rw = 492;
      const rh = 148;
      const outerFn = i === 0 || i === 3
        ? (c) => asymRectPath(c, rx, ry, rw, rh, 28, 8, 28, 8)
        : (c) => chamferRectPath(c, rx, ry, rw, rh, 0, 22, 0, 22, 10);
      const innerFn = i === 0 || i === 3
        ? (c) => asymRectPath(c, rx + 5, ry + 5, rw - 10, rh - 10, 24, 5, 24, 5)
        : (c) => chamferRectPath(c, rx + 5, ry + 5, rw - 10, rh - 10, 0, 18, 0, 18, 8);
      drawShapeCard(ctx, outerFn, '#FFFFFF', i % 2 === 0 ? '#065E1C' : '#FACC15', 3.5, scale);
      const rImg = photoImages['p1Reel' + (i + 1)];
      if (rImg) {
        ctx.save();
        innerFn(ctx);
        ctx.clip();
        ctx.fillStyle = makeLinearGrad(ctx, rx, ry, rx + rw, ry + rh, [[0, '#073B1F'], [0.5, '#0F5A31'], [1, '#073B1F']]);
        ctx.fillRect(rx + 5, ry + 5, rw - 10, rh - 10);
        ctx.globalAlpha = 0.28;
        drawCoverInPath(ctx, (c) => { c.beginPath(); c.rect(rx + 5, ry + 5, rw - 10, rh - 10); }, rx + 5, ry + 5, rw - 10, rh - 10, rImg);
        ctx.globalAlpha = 1;
        drawContainImage(ctx, rx + 8, ry + 7, rw - 16, rh - 14, rImg);
        ctx.restore();
      }
    }

    // ==================== 2. ZONE 2: ANGLED DEEP EMERALD-GOLD PROGRAM, SYARAT & GELOMBANG ====================
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1108, 0);
    ctx.lineTo(1776, 0);
    ctx.lineTo(1736, 1000);
    ctx.lineTo(1068, 1000);
    ctx.closePath();
    setShadow(ctx, 22, 0, 0, 'rgba(2, 22, 12, 0.42)', scale);
    ctx.fillStyle = makeLinearGrad(ctx, 1080, 0, 1760, 1000, [
      [0, '#032D1B'], [0.5, '#06492B'], [1, '#032617'],
    ]);
    ctx.fill();
    clearShadow(ctx);
    // Refined 4px metallic-gold diagonal speed rails
    ctx.lineWidth = 4;
    ctx.strokeStyle = makeLinearGrad(ctx, 0, 0, 0, 1000, [[0, '#FDE047'], [0.5, '#D99B06'], [1, '#FEF08A']]);
    ctx.beginPath(); ctx.moveTo(1108, 0); ctx.lineTo(1068, 1000); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1776, 0); ctx.lineTo(1736, 1000); ctx.stroke();
    ctx.restore();

    // Header pill: PROGRAM KEAHLIAN
    drawShapeCard(
      ctx,
      (c) => asymRectPath(c, 1170, 26, 536, 48, 24, 6, 24, 6),
      makeLinearGrad(ctx, 1170, 26, 1706, 74, [[0, '#FEF08A'], [1, '#FACC15']]),
      '#052E10',
      3,
      scale
    );
    if (showText) {
      drawText(ctx, 'PROGRAM KEAHLIAN', 1438, 60, { size: 28, weight: 900, italic: true, color: '#064E28', align: 'center' });
    }

    // RPL Card (chamfered top-right tech silhouette)
    drawShapeCard(
      ctx,
      (c) => chamferRectPath(c, 1138, 90, 588, 152, 0, 32, 0, 18, 14),
      makeLinearGrad(ctx, 1138, 90, 1726, 242, [[0, '#FFFFFF'], [1, '#ECFDF5']]),
      '#86EFAC',
      4,
      scale
    );
    drawLaptopIcon(ctx, 1202, 166, 1.05, showText);
    if (photoImages.p2MajorRpl) {
      drawCoverInPath(ctx, (c) => chamferRectPath(c, 1526, 104, 180, 124, 0, 22, 0, 12, 10), 1526, 104, 180, 124, photoImages.p2MajorRpl);
      ctx.save(); chamferRectPath(ctx, 1526, 104, 180, 124, 0, 22, 0, 12, 10); ctx.lineWidth = 2.5; ctx.strokeStyle = '#065E1C'; ctx.stroke(); ctx.restore();
    }
    if (showText) {
      drawText(ctx, copy.p2RplCode || 'RPL', 1264, 142, { size: 36, weight: 900, color: '#064E28' });
      drawText(ctx, copy.p2RplName || 'Rekayasa Perangkat Lunak', 1264, 172, { size: 17.5, weight: 800, color: '#0F5132', maxWidth: 250 });
      drawText(ctx, copy.p2RplDesc || 'Pemrograman, Web & Aplikasi', 1264, 198, { size: 14, weight: 600, color: '#334155', maxWidth: 250 });
    }

    // TBSM Card (organic leaf-cut warm gold + subtle racing stripes)
    drawShapeCard(
      ctx,
      (c) => asymRectPath(c, 1128, 258, 588, 152, 34, 8, 34, 8),
      makeLinearGrad(ctx, 1128, 258, 1716, 410, [[0, '#FFFDF2'], [1, '#FEF3C7']]),
      '#FACC15',
      4,
      scale
    );
    ctx.save();
    asymRectPath(ctx, 1128, 258, 588, 152, 34, 8, 34, 8);
    ctx.clip();
    ctx.fillStyle = 'rgba(234, 179, 8, 0.22)';
    ctx.beginPath(); ctx.moveTo(1480, 258); ctx.lineTo(1502, 258); ctx.lineTo(1462, 410); ctx.lineTo(1440, 410); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(1510, 258); ctx.lineTo(1522, 258); ctx.lineTo(1482, 410); ctx.lineTo(1470, 410); ctx.closePath(); ctx.fill();
    ctx.restore();
    drawMotoIcon(ctx, 1192, 336, 1.06);
    if (photoImages.p2MajorTbsm) {
      drawCoverInPath(ctx, (c) => asymRectPath(c, 1516, 272, 180, 124, 24, 6, 24, 6), 1516, 272, 180, 124, photoImages.p2MajorTbsm);
      ctx.save(); asymRectPath(ctx, 1516, 272, 180, 124, 24, 6, 24, 6); ctx.lineWidth = 2.5; ctx.strokeStyle = '#CA8A04'; ctx.stroke(); ctx.restore();
    }
    if (showText) {
      drawText(ctx, copy.p2TbsmCode || 'TBSM', 1254, 310, { size: 36, weight: 900, color: '#064E28' });
      drawText(ctx, copy.p2TbsmName || 'Teknik & Bisnis Sepeda Motor', 1254, 340, { size: 17, weight: 800, color: '#854D0E', maxWidth: 250 });
      drawText(ctx, copy.p2TbsmDesc || 'Injeksi, Kelistrikan & Bengkel', 1254, 366, { size: 14, weight: 600, color: '#334155', maxWidth: 250 });
    }

    // SYARAT PENDAFTARAN (raised curved folder-tab card)
    drawShapeCard(
      ctx,
      (c) => folderTabPath(c, 1118, 434, 592, 294, 360, 42, 20),
      '#FFFFFF',
      '#FACC15',
      4.5,
      scale
    );
    ctx.save();
    folderTabPath(ctx, 1118, 434, 592, 294, 360, 42, 20);
    ctx.clip();
    ctx.fillStyle = '#065E1C';
    ctx.fillRect(1210, 434, 408, 46);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(1118, 476, 592, 5);
    ctx.restore();
    if (showText) {
      drawText(ctx, copy.p2SyaratTitle || 'SYARAT PENDAFTARAN', 1414, 465, { size: 22, weight: 900, color: '#FEF08A', align: 'center' });
      (copy.p2SyaratList || []).slice(0, 6).forEach((item, idx) => {
        const sy = 516 + idx * 35;
        drawCheck(ctx, 1152, sy - 6, 10, '#FACC15', '#064E28');
        drawText(ctx, item, 1172, sy, { size: 19, weight: 800, color: '#063B14', maxWidth: 510 });
      });
    }

    // GELOMBANG 1 & 2 (concave ticket-notched stubs w/ dashed inner perforation!)
    const drawTicket = (tx, ty, tw, th, bg, stroke, dashCol, lbl, date, lblCol, dateCol) => {
      drawShapeCard(ctx, (c) => ticketPath(c, tx, ty, tw, th, 16), bg, stroke, 3.5, scale);
      ctx.save();
      ticketPath(ctx, tx + 10, ty + 10, tw - 20, th - 20, 10);
      ctx.strokeStyle = dashCol;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.stroke();
      ctx.restore();
      if (showText) {
        drawText(ctx, lbl, tx + tw / 2, ty + 35, { size: 18, weight: 900, color: lblCol, align: 'center' });
        drawText(ctx, date, tx + tw / 2, ty + 68, { size: 24, weight: 900, color: dateCol, align: 'center', maxWidth: tw - 48 });
      }
    };
    drawTicket(1110, 748, 594, 96, makeLinearGrad(ctx, 1110, 748, 1704, 844, [[0, '#044E19'], [1, '#129426']]), '#FEF08A', 'rgba(254,240,138,0.65)', copy.p2Gelombang1Label || 'GELOMBANG 1', copy.p2Gelombang1Date || '12 Januari – 8 Mei 2027', '#FEF08A', '#FFFFFF');
    drawTicket(1106, 862, 594, 96, makeLinearGrad(ctx, 1106, 862, 1700, 958, [[0, '#FEF08A'], [1, '#FACC15']]), '#065E1C', 'rgba(6,94,28,0.45)', copy.p2Gelombang2Label || 'GELOMBANG 2', copy.p2Gelombang2Date || '11 Mei – 9 Juli 2027', '#065E1C', '#052E10');

    // ==================== 3. ZONE 3: GRAND HEADER, 3 VARIED CARDS, FOOTER ====================
    // Official school logo inside 20-point scalloped sun seal
    ctx.save();
    setShadow(ctx, 12, 0, 5, 'rgba(3, 38, 12, 0.30)', scale);
    scallopedSealPath(ctx, 1900, 114, 88, 76, 20);
    ctx.fillStyle = makeLinearGrad(ctx, 1812, 26, 1988, 202, [[0, '#FEF08A'], [1, '#EAB308']]);
    ctx.fill();
    clearShadow(ctx);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(1900, 114, 71, 0, Math.PI * 2); ctx.fill();
    drawCircularLogo(ctx, 1900, 114, 67, 116, logoImage);
    ctx.restore();

    if (showText) {
      ctx.save();
      setShadow(ctx, 10, 0, 4, 'rgba(2, 34, 10, 0.35)', scale);
      drawText(ctx, 'SMK MUTHIA HARAPAN', 2650, 84, {
        size: 74, weight: 900, fill: '#FFFFFF', stroke: '#054415', lineWidth: 12, align: 'center', maxWidth: 1280,
      });
      drawText(ctx, 'CICALENGKA', 2650, 132, {
        size: 44, weight: 900, fill: '#FFFFFF', stroke: '#054415', lineWidth: 10, align: 'center',
      });
      drawText(ctx, copy.p3SchoolSub || 'MENERIMA PENDAFTARAN MURID BARU', 2650, 174, {
        size: 30, weight: 900, italic: true, fill: '#FFF028', stroke: '#054415', lineWidth: 8, align: 'center', maxWidth: 1240,
      });
      ctx.restore();
    }
    drawShapeCard(ctx, (c) => roundRectPath(c, 2320, 186, 660, 36, 18), '#054E1A', '#FEF08A', 2.4, scale);
    if (showText) {
      drawText(ctx, `—  ${copy.p3AcademicYear || 'TAHUN AJARAN 2027 / 2028'}  —`, 2650, 211, {
        size: 20, weight: 900, italic: true, color: '#FFFFFF', align: 'center', maxWidth: 620,
      });
    }

    // Scalloped gold rosette medal TERAKREDITASI A w/ crimson dangling ribbons
    ctx.save();
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(3370, 146); ctx.lineTo(3354, 224); ctx.lineTo(3384, 206); ctx.lineTo(3404, 224); ctx.lineTo(3404, 146); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3438, 146); ctx.lineTo(3454, 224); ctx.lineTo(3424, 206); ctx.lineTo(3404, 224); ctx.lineTo(3404, 146); ctx.closePath(); ctx.fill(); ctx.stroke();
    setShadow(ctx, 14, 0, 6, 'rgba(3, 38, 12, 0.34)', scale);
    scallopedSealPath(ctx, 3404, 108, 86, 74, 24);
    ctx.fillStyle = makeLinearGrad(ctx, 3318, 22, 3490, 194, [[0, '#FEF08A'], [0.5, '#FACC15'], [1, '#CA8A04']]);
    ctx.fill();
    clearShadow(ctx);
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#FFFDF3';
    ctx.beginPath(); ctx.arc(3404, 108, 63, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#065E1C';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    if (showText) {
      drawText(ctx, copy.p3AccLabel || 'TERAKREDITASI', 3404, 80, { size: 11.2, weight: 900, color: '#064E28', align: 'center' });
      drawText(ctx, copy.p3AccGrade || 'A', 3404, 150, { size: 78, weight: 900, fill: '#065E1C', stroke: '#FACC15', lineWidth: 4, align: 'center' });
    }
    ctx.restore();

    // Action Banner Row: curved SMK Bisa ! + icons + prominent CTA pill
    drawGradCapAndScroll(ctx, 1824, 274, 1.24);
    drawShapeCard(
      ctx,
      (c) => waveRibbonPath(c, 1874, 240, 962, 70, 7),
      makeLinearGrad(ctx, 1874, 240, 2836, 310, [[0, '#FACC15'], [0.5, '#FEF08A'], [1, '#EAB308']]),
      '#04341F',
      4,
      scale
    );
    if (showText) {
      drawText(ctx, 'SMK Bisa !', 2355, 294, {
        size: 52, weight: 900, italic: true, fill: '#065E1C', stroke: '#FFFFFF', lineWidth: 9, align: 'center',
      });
    }
    drawOpenBook(ctx, 2894, 274, 1.22);

    // Prominent split-ribbon CTA: DAFTAR SEKARANG | KUOTA TERBATAS!
    {
      const cx0 = 2952, cy0 = 246, cw = 564, ch = 56, cr = 28;
      ctx.save();
      setShadow(ctx, 12, 0, 4, 'rgba(3, 38, 12, 0.30)', scale);
      roundRectPath(ctx, cx0, cy0, cw, ch, cr);
      ctx.fillStyle = makeLinearGrad(ctx, cx0, cy0, cx0, cy0 + ch, [[0, '#FFFDF2'], [1, '#FEF0C7']]);
      ctx.fill();
      clearShadow(ctx);
      ctx.save();
      roundRectPath(ctx, cx0, cy0, cw, ch, cr);
      ctx.clip();
      ctx.fillStyle = makeLinearGrad(ctx, cx0, cy0, cx0, cy0 + ch, [[0, '#16A34A'], [1, '#064E28']]);
      ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.lineTo(cx0 + 298, cy0); ctx.lineTo(cx0 + 280, cy0 + ch); ctx.lineTo(cx0, cy0 + ch); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath(); ctx.moveTo(cx0 + 296, cy0); ctx.lineTo(cx0 + 302, cy0); ctx.lineTo(cx0 + 284, cy0 + ch); ctx.lineTo(cx0 + 278, cy0 + ch); ctx.closePath(); ctx.fill();
      ctx.restore();
      roundRectPath(ctx, cx0, cy0, cw, ch, cr);
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath(); ctx.arc(cx0 + 30, cy0 + 28, 13.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#06281D';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(cx0 + 27.5, cy0 + 22); ctx.lineTo(cx0 + 34, cy0 + 28); ctx.lineTo(cx0 + 27.5, cy0 + 34); ctx.stroke();
      ctx.fillStyle = 'rgba(220,38,38,0.22)';
      ctx.beginPath(); ctx.arc(cx0 + 314, cy0 + 28, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath(); ctx.arc(cx0 + 314, cy0 + 28, 4.8, 0, Math.PI * 2); ctx.fill();
      if (showText) {
        drawText(ctx, copy.p3CtaLeft || 'DAFTAR SEKARANG', cx0 + 162, cy0 + 35, { size: 17.5, weight: 900, color: '#FFFFFF', align: 'center', maxWidth: 214 });
        drawText(ctx, copy.p3CtaRight || 'KUOTA TERBATAS!', cx0 + 436, cy0 + 35, { size: 16.5, weight: 900, color: '#B91C1C', align: 'center', maxWidth: 210 });
      }
      ctx.restore();
    }

    // ---- 3 COMPLETELY DISTINCT ARCHITECTURAL INFO CARDS (y = 326..648, h = 322) ----
    // CARD 1: BEASISWA (Chamfered shield + leaf-cut dark-emerald inset + scalloped % seal)
    drawShapeCard(
      ctx,
      (c) => chamferRectPath(c, 1784, 326, 518, 322, 0, 38, 0, 26, 16),
      '#FFFFFF',
      makeLinearGrad(ctx, 1784, 326, 2302, 648, [[0, '#EAB308'], [0.5, '#FEF08A'], [1, '#CA8A04']]),
      3.5,
      scale
    );
    ctx.save();
    chamferRectPath(ctx, 1784, 326, 518, 322, 0, 38, 0, 26, 16);
    ctx.clip();
    ctx.fillStyle = makeLinearGrad(ctx, 1784, 326, 2302, 384, [[0, '#044E19'], [1, '#129426']]);
    ctx.fillRect(1784, 326, 518, 56);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(1784, 382, 518, 6);
    ctx.restore();
    if (showText) {
      drawText(ctx, copy.p3BeasiswaTitle || 'BEASISWA', 2043, 364, { size: 26, weight: 900, color: '#FEF08A', align: 'center' });
      (copy.p3BeasiswaList || []).slice(0, 3).forEach((item, idx) => {
        const ly = 415 + idx * 27;
        drawCheck(ctx, 1824, ly - 6, 9.5, '#FACC15', '#064E28');
        drawText(ctx, item, 1844, ly, { size: 19, weight: 800, color: '#063B14', maxWidth: 420 });
      });
    }
    // Leaf-cut dark emerald inset for Potongan Biaya
    drawShapeCard(
      ctx,
      (c) => asymRectPath(c, 1806, 488, 474, 144, 26, 6, 26, 6),
      makeLinearGrad(ctx, 1806, 488, 2280, 632, [[0, '#044E19'], [1, '#086B22']]),
      '#FACC15',
      2.5,
      scale
    );
    scallopedSealPath(ctx, 1840, 516, 17, 13.5, 12);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    if (showText) {
      drawText(ctx, '%', 1840, 523, { size: 20, weight: 900, color: '#052E10', align: 'center' });
      drawText(ctx, copy.p3DiscountTitle || 'POTONGAN BIAYA', 1866, 523, { size: 19, weight: 900, color: '#FEF08A' });
      (copy.p3DiscountList || []).slice(0, 5).forEach((item, idx) => {
        const ly = 547 + idx * 19;
        drawCheck(ctx, 1826, ly - 5, 6.2, '#FEF08A', '#052E10');
        drawText(ctx, item, 1840, ly, { size: 14, weight: 700, color: '#FFFFFF', maxWidth: 420 });
      });
    }

    // CARD 2: FASILITAS (Organic Leaf-Cut Card + raised dome-pill header!)
    drawShapeCard(
      ctx,
      (c) => asymRectPath(c, 2324, 344, 608, 304, 42, 10, 42, 10),
      '#FFFFFF',
      makeLinearGrad(ctx, 2324, 344, 2932, 648, [[0, '#EAB308'], [0.5, '#FEF08A'], [1, '#CA8A04']]),
      3.5,
      scale
    );
    drawShapeCard(
      ctx,
      (c) => roundRectPath(c, 2448, 322, 360, 48, 24),
      makeLinearGrad(ctx, 2448, 322, 2808, 370, [[0, '#044E19'], [1, '#16A34A']]),
      '#FEF08A',
      3,
      scale
    );
    if (showText) {
      drawText(ctx, copy.p3FasilitasTitle || 'FASILITAS', 2628, 355, { size: 25, weight: 900, color: '#FEF08A', align: 'center' });
    }
    for (let zi = 0; zi < 6; zi++) {
      asymRectPath(ctx, 2344, 390 + zi * 40, 568, 30, 12, 4, 12, 4);
      ctx.fillStyle = zi % 2 === 0 ? '#ECFDF5' : '#F8FAFC';
      ctx.fill();
    }
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(2628, 386, 1.5, 240);
    if (showText) {
      (copy.p3FasilitasCol1 || []).slice(0, 6).forEach((item, idx) => {
        const ly = 410 + idx * 40;
        drawCheck(ctx, 2362, ly - 5, 7.5, '#16A34A', '#FFFFFF');
        drawText(ctx, item, 2378, ly, { size: 14.5, weight: 700, color: '#063B14', maxWidth: 238 });
      });
      (copy.p3FasilitasCol2 || []).slice(0, 6).forEach((item, idx) => {
        const ly = 410 + idx * 40;
        drawCheck(ctx, 2646, ly - 5, 7.5, '#16A34A', '#FFFFFF');
        drawText(ctx, item, 2662, ly, { size: 14.5, weight: 700, color: '#063B14', maxWidth: 238 });
      });
    }

    // CARD 3: KEGIATAN (Raised Folder-Tab Card + chamfered dark-emerald Ekskul tray!)
    drawShapeCard(
      ctx,
      (c) => folderTabPath(c, 2954, 326, 566, 322, 316, 44, 22),
      '#FFFFFF',
      makeLinearGrad(ctx, 2954, 326, 3520, 648, [[0, '#EAB308'], [0.5, '#FEF08A'], [1, '#CA8A04']]),
      3.5,
      scale
    );
    ctx.save();
    folderTabPath(ctx, 2954, 326, 566, 322, 316, 44, 22);
    ctx.clip();
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(3064, 326, 346, 46);
    ctx.fillStyle = '#065E1C';
    ctx.fillRect(2954, 370, 566, 4);
    ctx.restore();
    drawMegaphoneIcon(ctx, 3122, 349, 0.72);
    if (showText) {
      drawText(ctx, copy.p3KegiatanTitle || 'KEGIATAN', 3258, 357, { size: 24, weight: 900, color: '#064E28', align: 'center' });
      (copy.p3KegiatanList || []).slice(0, 9).forEach((item, idx) => {
        const col = idx < 5 ? 0 : 1;
        const row = idx < 5 ? idx : idx - 5;
        const kx = 2972 + col * 270;
        const ky = 408 + row * 31;
        drawCheck(ctx, kx + 10, ky - 5, 7.2, '#066B1F', '#FEF08A');
        drawText(ctx, item, kx + 25, ky, { size: 13.4, weight: 700, color: '#063B14', maxWidth: 238 });
      });
    }
    drawShapeCard(
      ctx,
      (c) => chamferRectPath(c, 2974, 562, 526, 72, 16, 0, 16, 0, 8),
      '#064E28',
      '#FACC15',
      2.2,
      scale
    );
    for (let i = 0; i < 9; i++) {
      const lx = 3008 + i * 57.5;
      const ly = 590;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(lx, ly, 19.5, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = '#FACC15'; ctx.stroke();
      const lImg = photoImages['p4EkskulLogo' + (i + 1)];
      if (lImg) drawCircularLogo(ctx, lx, ly, 17.5, 31, lImg);
    }
    if (showText) {
      drawText(ctx, `${copy.p4EkskulSummaryLine1 || ''}  •  ${copy.p4EkskulSummaryLine2 || ''}`, 3237, 625, {
        size: 10, weight: 700, color: '#FEF08A', align: 'center', maxWidth: 500,
      });
    }

    // ---- LOWER ZONE 3 (y = 662..908) ----
    if (showText) {
      drawText(ctx, copy.p4FacilitiesTitle || 'FASILITAS UNGGULAN', 1790, 686, {
        size: 25, weight: 900, italic: true, fill: '#FFFFFF', stroke: '#064E28', lineWidth: 7,
      });
    }
    const fuItems = [
      { img: photoImages.p4Lapangan, cap: copy.p4LapanganCaption || 'LAPANGAN OLAHRAGA INDOOR' },
      { img: photoImages.p4LabRpl, cap: copy.p4LabRplCaption || 'LAB PRAKTIK RPL' },
      { img: photoImages.p4LabTbsm, cap: copy.p4LabTbsmCaption || 'LAB PRAKTIK TBSM' },
      { img: photoImages.p4Ekskul1, cap: 'GALERI EKSTRAKURIKULER' },
    ];
    for (let i = 0; i < 4; i++) {
      const col = i % 2, row = Math.floor(i / 2);
      const fx = 1784 + col * 378, fy = 698 + row * 108, fw = 364, fh = 96;
      const oFn = i % 2 === 0
        ? (c) => asymRectPath(c, fx, fy, fw, fh, 22, 6, 22, 6)
        : (c) => chamferRectPath(c, fx, fy, fw, fh, 0, 18, 0, 18, 8);
      const iFn = i % 2 === 0
        ? (c) => asymRectPath(c, fx + 4, fy + 4, fw - 8, fh - 8, 18, 4, 18, 4)
        : (c) => chamferRectPath(c, fx + 4, fy + 4, fw - 8, fh - 8, 0, 15, 0, 15, 6);
      drawShapeCard(ctx, oFn, '#FFFFFF', '#065E1C', 2.8, scale);
      drawCoverInPath(ctx, iFn, fx + 4, fy + 4, fw - 8, fh - 8, fuItems[i].img);
      asymRectPath(ctx, fx + 10, fy + fh - 26, Math.min(242, fw - 20), 20, 10, 2, 10, 2);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.94)';
      ctx.fill();
      if (showText) {
        drawText(ctx, fuItems[i].cap, fx + 20, fy + fh - 12, { size: 10.6, weight: 900, color: '#052E10', maxWidth: 222 });
      }
    }

    // Middle: KONTAK PERSON (6 leaf-cut bright yellow/rose pills)
    if (showText) {
      drawText(ctx, 'KONTAK PERSON', 2554, 686, {
        size: 25, weight: 900, italic: true, fill: '#FEF08A', stroke: '#064E28', lineWidth: 7,
      });
    }
    const contacts = (copy.p3Contacts || []).slice(0, 6);
    for (let i = 0; i < contacts.length; i++) {
      const col = i % 2, row = Math.floor(i / 2);
      const bx = 2552 + col * 318, by = 698 + row * 71, bw = 306, bh = 58;
      const isIg = contacts[i].kind === 'ig';
      drawShapeCard(
        ctx,
        (c) => asymRectPath(c, bx, by, bw, bh, 22, 6, 22, 6),
        isIg
          ? makeLinearGrad(ctx, bx, by, bx + bw, by, [[0, '#FFF5F8'], [1, '#FFFFFF']])
          : makeLinearGrad(ctx, bx, by, bx, by + bh, [[0, '#FEF08A'], [1, '#FACC15']]),
        isIg ? '#D62976' : '#065E1C',
        2.6,
        scale
      );
      drawContactBadge(ctx, contacts[i].kind, bx + 10, by + 10, 38);
      if (showText) {
        drawText(ctx, contacts[i].name, bx + 56, by + 24, { size: 12.2, weight: 800, color: '#064E28', maxWidth: bw - 68 });
        drawText(ctx, contacts[i].value, bx + 56, by + 45, { size: isIg ? 12.6 : 16.5, weight: 900, color: '#052E10', maxWidth: bw - 68 });
      }
    }

    // Right: Chamfered QR + Curved SMK Bisa-Hebat + full-width chamfered VISI strip
    drawShapeCard(ctx, (c) => chamferRectPath(c, 3194, 666, 154, 166, 0, 18, 0, 14, 10), '#FFFFFF', '#FACC15', 3, scale);
    ctx.save();
    chamferRectPath(ctx, 3194, 666, 154, 166, 0, 18, 0, 14, 10);
    ctx.clip();
    ctx.fillStyle = '#065E1C';
    ctx.fillRect(3194, 666, 154, 30);
    ctx.restore();
    if (showText) drawText(ctx, copy.p3ScanLabel || 'SCAN ME', 3271, 687, { size: 14, weight: 900, color: '#FEF08A', align: 'center' });
    if (photoImages.p3Qr && photoImages.p3Qr.complete && photoImages.p3Qr.naturalWidth > 0) {
      ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(photoImages.p3Qr, 3210, 702, 122, 122); ctx.restore();
    }

    drawShapeCard(ctx, (c) => asymRectPath(c, 3358, 666, 162, 166, 22, 6, 22, 6), '#FFFFFF', '#FACC15', 3, scale);
    if (photoImages.p3SmkBisa) drawContainImage(ctx, 3368, 684, 142, 100, photoImages.p3SmkBisa);
    drawShapeCard(ctx, (c) => roundRectPath(c, 3376, 796, 126, 22, 11), '#065E1C', '#FACC15', 1.5, scale);
    if (showText) drawText(ctx, 'RESMI • HD', 3439, 811, { size: 10.5, weight: 900, color: '#FEF08A', align: 'center' });

    drawShapeCard(ctx, (c) => chamferRectPath(c, 3194, 840, 326, 68, 12, 0, 12, 0, 8), '#064E28', '#FEF08A', 2.4, scale);
    if (showText) {
      drawText(ctx, copy.p2VisiLabel || 'VISI SEKOLAH', 3210, 859, { size: 11.2, weight: 900, color: '#FEF08A' });
      const vLines = wrapLines((copy.p2VisiLines || []).join(' '), 54);
      vLines.slice(0, 3).forEach((ln, idx) => {
        drawText(ctx, ln, 3210, 875 + idx * 13.5, { size: 9.8, weight: 700, color: '#FFFFFF', maxWidth: 294 });
      });
    }

    // Floating social pill
    {
      const sx = 1806, sy = 920, sw = 1696, sh = 54, sr = 27;
      drawShapeCard(ctx, (c) => roundRectPath(c, sx, sy, sw, sh, sr), '#FFFFFF', '#FACC15', 3, scale);
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(sx + 44, sy + 24, 7.5, 0, Math.PI * 2);
      ctx.arc(sx + 56, sy + 24, 7.5, 0, Math.PI * 2);
      ctx.moveTo(sx + 37, sy + 26); ctx.lineTo(sx + 50, sy + 40); ctx.lineTo(sx + 63, sy + 26);
      ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(sx + 94, sy + 27, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx + 126, sy + 18); ctx.lineTo(sx + 150, sy + 27); ctx.lineTo(sx + 126, sy + 36); ctx.lineTo(sx + 131, sy + 27); ctx.closePath(); ctx.stroke();
      drawContactBadge(ctx, 'ig', sx + 228, sy + 11, 32);
      if (showText) drawText(ctx, copy.p3Handle || '@smkmhc_clk', sx + 270, sy + 34, { size: 22, weight: 800, color: '#063B14' });
      drawContactBadge(ctx, 'web', sx + 740, sy + 11, 32);
      if (showText) drawText(ctx, 'smkmuthiaharapan.sch.id', sx + 782, sy + 34, { size: 22, weight: 800, color: '#063B14' });
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i === 0 ? '#FACC15' : '#CBD5E1';
        ctx.beginPath(); ctx.arc(sx + 1468 + i * 24, sy + 27, i === 0 ? 7 : 5.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(sx + 1620, sy + 14); ctx.lineTo(sx + 1646, sy + 14); ctx.lineTo(sx + 1646, sy + 40); ctx.lineTo(sx + 1633, sy + 31); ctx.lineTo(sx + 1620, sy + 40); ctx.closePath(); ctx.stroke();
    }

    // ==================== 4. ZONE 4: PARTNERS ARC, PRESTASI, TICKET ALUMNI & SCRAPBOOK ====================
    if (showText) {
      drawText(ctx, 'Our Partners', 4265, 56, {
        size: 44, weight: 900, italic: true, fill: '#FFFFFF', stroke: '#04341F', lineWidth: 7, align: 'center',
      });
    }
    // 6 active partner logos on celebratory gentle arc, alternating scalloped-circle & leaf-cut shield!
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const px = 3690 + i * 230;
      const py = 136 - Math.sin(t * Math.PI) * 14;
      const pr = 59;
      if (i % 2 === 0) {
        drawShapeCard(ctx, (c) => scallopedSealPath(c, px, py, pr + 6, pr - 2, 16), '#066B1F', '#FEF08A', 2.4, scale);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(px, py, pr - 8, 0, Math.PI * 2); ctx.fill();
        drawCircularLogo(ctx, px, py, pr - 10, (pr - 8) * 1.9, photoImages['p5Partner' + (i + 1)]);
      } else {
        drawShapeCard(ctx, (c) => asymRectPath(c, px - pr, py - pr * 0.88, pr * 2, pr * 1.76, 30, 8, 30, 8), '#FFFFFF', '#066B1F', 4.5, scale);
        const img = photoImages['p5Partner' + (i + 1)];
        if (img) drawContainImage(ctx, px - pr + 10, py - pr * 0.72, pr * 2 - 20, pr * 1.44, img);
      }
    }

    // Prestasi 2026 pill + vector Trophy & Medal
    drawShapeCard(
      ctx,
      (c) => waveRibbonPath(c, 3926, 206, 678, 54, 6),
      makeLinearGrad(ctx, 3926, 206, 4604, 260, [[0, '#066B1F'], [0.5, '#16A34A'], [1, '#066B1F']]),
      '#FEF08A',
      3.5,
      scale
    );
    if (showText) {
      drawText(ctx, copy.p5AwardsTitle || 'PRESTASI 2026', 4265, 243, { size: 31, weight: 900, italic: true, color: '#FFFFFF', align: 'center' });
    }
    drawTrophyIcon(ctx, 3838, 234, 1.05);
    drawMedalIcon(ctx, 4692, 234, 1.02);

    // 3 Sculpted vertical showcase cards (center elevated with crown highlight!)
    const awards = (copy.p5Awards || []).slice(0, 3);
    for (let i = 0; i < 3; i++) {
      const isCenter = i === 1;
      const ax = 3566 + i * 476;
      const ay = isCenter ? 270 : 282;
      const aw = 446;
      const ah = isCenter ? 278 : 266;
      const cardFn = i === 0
        ? (c) => chamferRectPath(c, ax, ay, aw, ah, 30, 0, 14, 0, 14)
        : i === 1
          ? (c) => asymRectPath(c, ax, ay, aw, ah, 42, 42, 16, 16)
          : (c) => chamferRectPath(c, ax, ay, aw, ah, 0, 30, 0, 14, 14);
      const photoFn = i === 0
        ? (c) => chamferRectPath(c, ax + 10, ay + 10, aw - 20, ah - 92, 22, 0, 8, 0, 10)
        : i === 1
          ? (c) => asymRectPath(c, ax + 10, ay + 10, aw - 20, ah - 92, 34, 34, 10, 10)
          : (c) => chamferRectPath(c, ax + 10, ay + 10, aw - 20, ah - 92, 0, 22, 0, 8, 10);
      drawShapeCard(ctx, cardFn, isCenter ? '#044E19' : '#064E28', isCenter ? '#FACC15' : '#FEF08A', isCenter ? 5 : 3.8, scale);
      const aImg = photoImages['p5Award' + (i + 1)];
      if (aImg) {
        ctx.save();
        photoFn(ctx);
        ctx.clip();
        ctx.fillStyle = makeLinearGrad(ctx, ax, ay, ax + aw, ay + ah, [[0, '#073B1F'], [0.5, '#0F5A31'], [1, '#073B1F']]);
        ctx.fillRect(ax + 10, ay + 10, aw - 20, ah - 92);
        ctx.globalAlpha = 0.28;
        drawCoverInPath(ctx, (c) => { c.beginPath(); c.rect(ax + 10, ay + 10, aw - 20, ah - 92); }, ax + 10, ay + 10, aw - 20, ah - 92, aImg);
        ctx.globalAlpha = 1;
        drawContainImage(ctx, ax + 14, ay + 12, aw - 28, ah - 96, aImg);
        ctx.restore();
      }
      // Clean white caption block bottom
      roundRectPath(ctx, ax + 10, ay + ah - 80, aw - 20, 68, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      if (showText && awards[i]) {
        roundRectPath(ctx, ax + aw / 2 - 84, ay + ah - 92, 168, 24, 12);
        ctx.fillStyle = isCenter ? '#FACC15' : '#065E1C';
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = isCenter ? '#064E28' : '#FACC15';
        ctx.stroke();
        drawText(ctx, awards[i].rank, ax + aw / 2, ay + ah - 75, { size: 13.5, weight: 900, color: isCenter ? '#052E10' : '#FEF08A', align: 'center' });
        drawText(ctx, awards[i].title, ax + aw / 2, ay + ah - 46, { size: 17.5, weight: 900, color: '#063B14', align: 'center', maxWidth: aw - 38 });
        drawText(ctx, awards[i].level, ax + aw / 2, ay + ah - 23, { size: 14, weight: 700, color: '#475569', align: 'center', maxWidth: aw - 38 });
      }
    }

    // Concave ticket-notched ALUMNI & ATLET BERPRESTASI plaque w/ 4 frosted mini-plaques
    drawShapeCard(
      ctx,
      (c) => ticketPath(c, 3566, 558, 1398, 102, 15),
      makeLinearGrad(ctx, 3566, 558, 4964, 660, [[0, '#044E19'], [0.5, '#076821'], [1, '#044E19']]),
      '#FACC15',
      3,
      scale
    );
    if (showText) {
      drawText(ctx, copy.p5AlumniTitle || 'ALUMNI & ATLET BERPRESTASI', 3594, 579, { size: 13.8, weight: 900, color: '#FEF08A' });
      drawText(ctx, copy.p5AlumniTag || 'PRO FUTSAL & LIGA INDONESIA', 4936, 579, { size: 12.6, weight: 800, color: '#BEF264', align: 'right' });
    }
    (copy.p5AlumniList || []).slice(0, 4).forEach((al, idx) => {
      const col = idx % 2, row = Math.floor(idx / 2);
      const ax = 3590 + col * 684, ay = 586 + row * 34;
      asymRectPath(ctx, ax, ay, 664, 30, 12, 4, 12, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(254,240,138,0.45)';
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath(); ctx.arc(ax + 14, ay + 15, 4, 0, Math.PI * 2); ctx.fill();
      if (showText) {
        drawText(ctx, al.name, ax + 26, ay + 13, { size: 11.4, weight: 900, color: '#FFFFFF', maxWidth: 624 });
        drawText(ctx, al.desc, ax + 26, ay + 25.5, { size: 10.4, weight: 600, color: '#DCFCE7', maxWidth: 624 });
      }
    });

    // Galeri Kegiatan curved pill + icons + 8-photo mixed scrapbook collage
    drawShapeCard(
      ctx,
      (c) => waveRibbonPath(c, 3926, 670, 678, 50, 6),
      makeLinearGrad(ctx, 3926, 670, 4604, 720, [[0, '#066B1F'], [0.5, '#16A34A'], [1, '#066B1F']]),
      '#FEF08A',
      3.5,
      scale
    );
    if (showText) {
      drawText(ctx, copy.p5KegiatanTitle || 'GALERI KEGIATAN', 4265, 705, { size: 29, weight: 900, italic: true, color: '#FFFFFF', align: 'center' });
    }
    drawPaperPlaneIcon(ctx, 3838, 695, 0.96);
    drawCameraIcon(ctx, 4692, 695, 0.92);

    const tilts = [-2.4, 1.8, -1.6, 2.3, 1.7, -2.1, 2.1, -1.6];
    for (let i = 0; i < 8; i++) {
      const col = i % 4, row = Math.floor(i / 4);
      const gx = 3566 + col * 354, gy = 732 + row * 124, gw = 330, gh = 112;
      ctx.save();
      ctx.translate(gx + gw / 2, gy + gh / 2);
      ctx.rotate((tilts[i] * Math.PI) / 180);
      const oFn = i % 2 === 0
        ? (c) => asymRectPath(c, -gw / 2, -gh / 2, gw, gh, 22, 6, 22, 6)
        : (c) => chamferRectPath(c, -gw / 2, -gh / 2, gw, gh, 0, 18, 0, 18, 6);
      const iFn = i % 2 === 0
        ? (c) => asymRectPath(c, -gw / 2 + 5, -gh / 2 + 5, gw - 10, gh - 10, 18, 4, 18, 4)
        : (c) => chamferRectPath(c, -gw / 2 + 5, -gh / 2 + 5, gw - 10, gh - 10, 0, 14, 0, 14, 4);
      drawShapeCard(ctx, oFn, '#FFFFFF', i % 3 === 0 ? '#FEF08A' : '#FFFFFF', 3, scale);
      drawCoverInPath(ctx, iFn, -gw / 2 + 5, -gh / 2 + 5, gw - 10, gh - 10, photoImages['p5Kegiatan' + (i + 1)]);
      ctx.restore();
    }

    // Golden-yellow top & bottom edge rails
    ctx.fillStyle = makeLinearGrad(ctx, 0, 0, 5000, 0, [[0, '#FACC15'], [0.5, '#FEF08A'], [1, '#FACC15']]);
    ctx.fillRect(0, 0, 5000, 6);
    ctx.fillRect(0, 994, 5000, 6);

    ctx.restore();
  }

  return { renderBannerToCanvas };
});
