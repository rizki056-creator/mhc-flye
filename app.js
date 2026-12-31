(function () {
  'use strict';

  const spec = window.BannerSpec;
  const logoDataUri = window.BannerLogo || null;
  const photoDataUris = window.BannerPhotos || {};
  const renderCanvas = window.BannerCanvasRenderer.renderBannerToCanvas;
  const generateSVG = window.BannerSVGRenderer.generateBannerSVG;
  const renderClassicCanvas = window.BannerClassicCanvasRenderer.renderBannerToCanvas;
  const generateClassicSVG = window.BannerClassicSVGRenderer.generateBannerSVG;
  const renderWaveCanvas = window.BannerWaveCanvasRenderer.renderBannerToCanvas;
  const generateWaveSVG = window.BannerWaveSVGRenderer.generateBannerSVG;

  let logoImage = null;
  if (logoDataUri) {
    logoImage = new Image();
    logoImage.onload = () => renderPreview();
    logoImage.src = logoDataUri;
  }

  const photoImages = {};
  Object.keys(photoDataUris).forEach((key) => {
    const uri = photoDataUris[key];
    if (!uri) return;
    const img = new Image();
    img.onload = () => renderPreview();
    img.src = uri;
    photoImages[key] = img;
  });

  const canvas = document.getElementById('bannerCanvas');
  const stageFrame = document.getElementById('stageFrame');
  const overlayGuides = document.getElementById('overlayGuides');
  const overlayBleed = document.getElementById('overlayBleed');
  const toggleText = document.getElementById('toggleText');
  const toggleGuides = document.getElementById('toggleGuides');
  const toggleBleed = document.getElementById('toggleBleed');
  const exportStatus = document.getElementById('exportStatus');
  const btnExportSvg = document.getElementById('btnExportSvg');
  const btnResetText = document.getElementById('btnResetText');
  const brandTitle = document.getElementById('brandTitle');
  const editorGrid = document.getElementById('editorGrid');
  const panelGrid = document.getElementById('panelGrid');
  const designButtons = Array.from(document.querySelectorAll('[data-design]'));
  const zoomButtons = Array.from(document.querySelectorAll('[data-zoom]'));
  const pngButtons = Array.from(document.querySelectorAll('[data-export-png]'));

  let currentDesign = 'ig';
  let currentZoom = 'fit';
  let currentCopy = cloneCopy(spec.defaultCopy);

  const CLASSIC_ZONES = [
    { label: 'Zona 1: Hero SPMB & Tim', x: 0, y: 0, w: 1090, h: 1000 },
    { label: 'Zona 2: Jurusan, Syarat & Gelombang', x: 1090, y: 0, w: 940, h: 1000 },
    { label: 'Zona 3: Beasiswa, Fasilitas & Galeri', x: 2030, y: 0, w: 2380, h: 1000 },
    { label: 'Zona 4: Akreditasi, Prestasi, QR & Alumni', x: 4410, y: 0, w: 590, h: 1000 },
  ];

  const WAVE_ZONES = [
    { label: 'Zona 1: Hero SPMB, Tim Futsal & 4 Reels', x: 0, y: 0, w: 1085, h: 1000 },
    { label: 'Zona 2: Program, Syarat & Gelombang', x: 1085, y: 0, w: 685, h: 1000 },
    { label: 'Zona 3: Header, 3 Kartu, Kontak & QR', x: 1770, y: 0, w: 1765, h: 1000 },
    { label: 'Zona 4: Partners, Prestasi, Alumni & Galeri', x: 3535, y: 0, w: 1465, h: 1000 },
  ];

  function getActiveCanvasRenderer() {
    if (currentDesign === 'classic') return renderClassicCanvas;
    if (currentDesign === 'wave') return renderWaveCanvas;
    return renderCanvas;
  }

  function getActiveSVGRenderer() {
    if (currentDesign === 'classic') return generateClassicSVG;
    if (currentDesign === 'wave') return generateWaveSVG;
    return generateSVG;
  }

  function getDesignTag() {
    if (currentDesign === 'classic') return 'klasik';
    if (currentDesign === 'wave') return 'fresh-wave';
    return 'ig-ui';
  }

  function getDesignLabel() {
    if (currentDesign === 'classic') return 'Klasik Modern (Banner Lama)';
    if (currentDesign === 'wave') return 'Fresh Wave (Modern)';
    return 'Tema UI Instagram';
  }

  function cloneCopy(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function setStatus(msg) {
    exportStatus.textContent = msg;
  }

  function defaultStatusText() {
    return toggleText.checked
      ? `Siap diekspor (${getDesignLabel()})`
      : `Siap diekspor (${getDesignLabel()} • tanpa teks)`;
  }

  function getRenderOptions() {
    return {
      showText: toggleText.checked,
      copy: currentCopy,
      logoImage,
      logoDataUri,
      photoImages,
      photoDataUris,
    };
  }

  function renderPreview() {
    // Render crisp native HD minimum 5000x1000 (7500x1500 on 150%/200% zoom)
    const targetW = currentZoom === '150' || currentZoom === '200' ? 7500 : 5000;
    const targetH = Math.round(targetW / 5);
    getActiveCanvasRenderer()(canvas, spec, targetW, targetH, getRenderOptions());
  }

  function applyDesign(mode) {
    currentDesign = mode === 'classic' || mode === 'wave' ? mode : 'ig';
    designButtons.forEach((btn) => {
      const active = btn.dataset.design === currentDesign;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (brandTitle) {
      brandTitle.textContent = `Banner SPMB — ${getDesignLabel()}`;
    }
    buildGuidesOverlay();
    renderPreview();
    setStatus(defaultStatusText());
  }

  function applyZoom(mode) {
    currentZoom = mode;
    zoomButtons.forEach((btn) => {
      const active = btn.dataset.zoom === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (mode === 'fit') {
      stageFrame.style.width = '100%';
    } else if (mode === '100') {
      stageFrame.style.width = '2500px';
    } else if (mode === '150') {
      stageFrame.style.width = '3750px';
    } else if (mode === '200') {
      stageFrame.style.width = '5000px';
    }

    renderPreview();
  }

  function buildGuidesOverlay() {
    const frag = document.createDocumentFragment();
    const list = currentDesign === 'classic'
      ? CLASSIC_ZONES
      : currentDesign === 'wave'
        ? WAVE_ZONES
        : spec.slots.filter((s) => s.showInGuide !== false);
    for (const slot of list) {
      const div = document.createElement('div');
      div.className = 'guide-box';
      div.style.left = `${(slot.x / spec.width) * 100}%`;
      div.style.top = `${(slot.y / spec.height) * 100}%`;
      div.style.width = `${(slot.w / spec.width) * 100}%`;
      div.style.height = `${(slot.h / spec.height) * 100}%`;

      const label = document.createElement('span');
      label.textContent = slot.label;
      div.appendChild(label);
      frag.appendChild(div);
    }
    overlayGuides.innerHTML = '';
    overlayGuides.appendChild(frag);
  }

  function createField(labelText, value, onInput, multiline) {
    const wrap = document.createElement('div');
    wrap.className = 'field';
    const label = document.createElement('label');
    label.textContent = labelText;
    const input = document.createElement(multiline ? 'textarea' : 'input');
    if (!multiline) input.type = 'text';
    input.value = value == null ? '' : value;
    input.addEventListener('input', () => {
      onInput(input.value);
      renderPreview();
      setStatus(defaultStatusText());
    });
    wrap.appendChild(label);
    wrap.appendChild(input);
    return wrap;
  }

  function createEditorGroup(titleText, extraClass) {
    const group = document.createElement('div');
    group.className = extraClass ? `editor-group ${extraClass}` : 'editor-group';
    const h3 = document.createElement('h3');
    h3.textContent = titleText;
    group.appendChild(h3);
    return group;
  }

  function makeRow(fields, colsClass) {
    const row = document.createElement('div');
    row.className = colsClass ? `field-row ${colsClass}` : 'field-row';
    fields.forEach((f) => row.appendChild(f));
    return row;
  }

  function buildEditor() {
    const frag = document.createDocumentFragment();

    // Panel 1: Pembuka
    const g1 = createEditorGroup('Panel 1 — Pembuka (IG Feed)');
    g1.appendChild(
      makeRow([
        createField('Handle Instagram (Global)', currentCopy.p3Handle, (v) => (currentCopy.p3Handle = v)),
        createField('Lokasi Post', currentCopy.p1Location, (v) => (currentCopy.p1Location = v)),
      ])
    );
    g1.appendChild(
      makeRow([
        createField('Kicker Atas', currentCopy.p1Kicker, (v) => (currentCopy.p1Kicker = v)),
        createField('Judul Besar', currentCopy.p1MainTitle, (v) => (currentCopy.p1MainTitle = v)),
      ])
    );
    g1.appendChild(
      makeRow([
        createField('Subjudul Baris 1', currentCopy.p1MainSub1, (v) => (currentCopy.p1MainSub1 = v)),
        createField('Subjudul Baris 2', currentCopy.p1MainSub2, (v) => (currentCopy.p1MainSub2 = v)),
      ])
    );
    g1.appendChild(createField('Nama Sekolah (Ribbon Bawah)', currentCopy.p1SchoolTag, (v) => (currentCopy.p1SchoolTag = v)));
    g1.appendChild(
      makeRow([
        createField('Label Pita Foto Tim', currentCopy.p1ChampionsLabel, (v) => (currentCopy.p1ChampionsLabel = v)),
        createField('Hashtag Caption', currentCopy.p1Hashtags, (v) => (currentCopy.p1Hashtags = v)),
      ])
    );
    frag.appendChild(g1);

    // Panel 2: Profil & Jurusan
    const g2 = createEditorGroup('Panel 2 — Syarat, Jadwal & Jurusan');
    g2.appendChild(createField('Judul Pill Kanan Atas', currentCopy.p2ReasonsTitle, (v) => (currentCopy.p2ReasonsTitle = v)));
    g2.appendChild(
      createField(
        'Visi Sekolah (maks 2 baris)',
        currentCopy.p2VisiLines.join('\n'),
        (v) => (currentCopy.p2VisiLines = v.split(/\r?\n/).slice(0, 2)),
        true
      )
    );
    g2.appendChild(
      createField(
        'Syarat Pendaftaran (maks 6 baris)',
        currentCopy.p2SyaratList.join('\n'),
        (v) => (currentCopy.p2SyaratList = v.split(/\r?\n/).slice(0, 6)),
        true
      )
    );
    g2.appendChild(
      makeRow([
        createField('Tanggal Gelombang 1', currentCopy.p2Gelombang1Date, (v) => (currentCopy.p2Gelombang1Date = v)),
        createField('Tanggal Gelombang 2', currentCopy.p2Gelombang2Date, (v) => (currentCopy.p2Gelombang2Date = v)),
      ])
    );
    g2.appendChild(createField('Judul Program Keahlian', currentCopy.p2MajorsTitle, (v) => (currentCopy.p2MajorsTitle = v)));
    g2.appendChild(
      makeRow([
        createField('Jurusan 1 (Kode)', currentCopy.p2RplCode, (v) => (currentCopy.p2RplCode = v)),
        createField('Jurusan 1 (Nama)', currentCopy.p2RplName, (v) => (currentCopy.p2RplName = v)),
      ])
    );
    g2.appendChild(createField('Jurusan 1 (Sub)', currentCopy.p2RplDesc, (v) => (currentCopy.p2RplDesc = v)));
    g2.appendChild(
      makeRow([
        createField('Jurusan 2 (Kode)', currentCopy.p2TbsmCode, (v) => (currentCopy.p2TbsmCode = v)),
        createField('Jurusan 2 (Nama)', currentCopy.p2TbsmName, (v) => (currentCopy.p2TbsmName = v)),
      ])
    );
    g2.appendChild(createField('Jurusan 2 (Sub)', currentCopy.p2TbsmDesc, (v) => (currentCopy.p2TbsmDesc = v)));
    frag.appendChild(g2);

    // Panel 3: Tengah (Hero 30%)
    const g3 = createEditorGroup('Panel 3 — Tengah (Utama / 30%)', 'wide');
    g3.appendChild(
      makeRow(
        [
          createField('Nama Sekolah', currentCopy.p3SchoolName, (v) => (currentCopy.p3SchoolName = v)),
          createField('Sub-header', currentCopy.p3SchoolSub, (v) => (currentCopy.p3SchoolSub = v)),
          createField('Tahun Ajaran', currentCopy.p3AcademicYear, (v) => (currentCopy.p3AcademicYear = v)),
        ],
        'cols-3'
      )
    );
    g3.appendChild(
      makeRow(
        [
          createField('Label Akreditasi', currentCopy.p3AccLabel, (v) => (currentCopy.p3AccLabel = v)),
          createField('Nilai Akreditasi', currentCopy.p3AccGrade, (v) => (currentCopy.p3AccGrade = v)),
          createField('Judul Kontak Person', currentCopy.p3ContactTitle, (v) => (currentCopy.p3ContactTitle = v)),
        ],
        'cols-3'
      )
    );
    g3.appendChild(
      makeRow([
        createField('Badge CTA Kiri', currentCopy.p3CtaLeft, (v) => (currentCopy.p3CtaLeft = v)),
        createField('Badge CTA Kanan', currentCopy.p3CtaRight, (v) => (currentCopy.p3CtaRight = v)),
      ])
    );
    g3.appendChild(
      makeRow(
        [
          createField(
            'Beasiswa Utama (maks 3 baris)',
            currentCopy.p3BeasiswaList.join('\n'),
            (v) => (currentCopy.p3BeasiswaList = v.split(/\r?\n/).slice(0, 3)),
            true
          ),
          createField(
            'Potongan Biaya (maks 5 baris)',
            currentCopy.p3DiscountList.join('\n'),
            (v) => (currentCopy.p3DiscountList = v.split(/\r?\n/).slice(0, 5)),
            true
          ),
          createField(
            'Kegiatan (maks 9 baris)',
            currentCopy.p3KegiatanList.join('\n'),
            (v) => (currentCopy.p3KegiatanList = v.split(/\r?\n/).slice(0, 9)),
            true
          ),
        ],
        'cols-3'
      )
    );
    g3.appendChild(
      makeRow([
        createField(
          'Fasilitas Kolom 1 (maks 6 baris)',
          currentCopy.p3FasilitasCol1.join('\n'),
          (v) => (currentCopy.p3FasilitasCol1 = v.split(/\r?\n/).slice(0, 6)),
          true
        ),
        createField(
          'Fasilitas Kolom 2 (maks 6 baris)',
          currentCopy.p3FasilitasCol2.join('\n'),
          (v) => (currentCopy.p3FasilitasCol2 = v.split(/\r?\n/).slice(0, 6)),
          true
        ),
      ])
    );
    currentCopy.p3Contacts.forEach((item, idx) => {
      g3.appendChild(
        makeRow([
          createField(
            idx === 5 ? 'Website Resmi' : `Kontak ${idx + 1} (Nama)`,
            item.name,
            (v) => (item.name = v)
          ),
          createField(
            idx === 5 ? 'Instagram Resmi' : `Kontak ${idx + 1} (Nomor WA)`,
            item.value,
            (v) => (item.value = v)
          ),
        ])
      );
    });
    frag.appendChild(g3);

    // Panel 4 & 5: Galeri + Mitra + Prestasi
    const g4 = createEditorGroup('Panel 4 & 5 — Galeri, Mitra & Prestasi 2026', 'wide');
    g4.appendChild(
      makeRow(
        [
          createField('Judul Fasilitas (P4)', currentCopy.p4FacilitiesTitle, (v) => (currentCopy.p4FacilitiesTitle = v)),
          createField('Caption Lapangan (P4)', currentCopy.p4LapanganCaption, (v) => (currentCopy.p4LapanganCaption = v)),
          createField('Judul Ekstrakurikuler (P4)', currentCopy.p4EkskulTitle, (v) => (currentCopy.p4EkskulTitle = v)),
        ],
        'cols-3'
      )
    );
    g4.appendChild(
      makeRow(
        [
          createField('Caption Lab RPL (P4)', currentCopy.p4LabRplCaption, (v) => (currentCopy.p4LabRplCaption = v)),
          createField('Caption Lab TBSM (P4)', currentCopy.p4LabTbsmCaption, (v) => (currentCopy.p4LabTbsmCaption = v)),
          createField('Judul Our Partners (P5)', currentCopy.p5PartnersTitle, (v) => (currentCopy.p5PartnersTitle = v)),
        ],
        'cols-3'
      )
    );
    g4.appendChild(
      makeRow([
        createField('Daftar Ekskul Baris 1 (P4)', currentCopy.p4EkskulSummaryLine1, (v) => (currentCopy.p4EkskulSummaryLine1 = v)),
        createField('Daftar Ekskul Baris 2 (P4)', currentCopy.p4EkskulSummaryLine2, (v) => (currentCopy.p4EkskulSummaryLine2 = v)),
      ])
    );
    g4.appendChild(
      makeRow([
        createField('Judul Prestasi (P5)', currentCopy.p5AwardsTitle, (v) => (currentCopy.p5AwardsTitle = v)),
        createField('Judul Galeri Kegiatan (P5)', currentCopy.p5KegiatanTitle, (v) => (currentCopy.p5KegiatanTitle = v)),
      ])
    );
    currentCopy.p5Awards.forEach((item, idx) => {
      g4.appendChild(
        makeRow(
          [
            createField(`Prestasi ${idx + 1} (Peringkat)`, item.rank, (v) => (item.rank = v)),
            createField(`Prestasi ${idx + 1} (Lomba)`, item.title, (v) => (item.title = v)),
            createField(`Prestasi ${idx + 1} (Tingkat)`, item.level, (v) => (item.level = v)),
          ],
          'cols-3'
        )
      );
    });
    g4.appendChild(
      makeRow([
        createField('Judul Alumni (P5)', currentCopy.p5AlumniTitle, (v) => (currentCopy.p5AlumniTitle = v)),
        createField('Tag Alumni (P5)', currentCopy.p5AlumniTag, (v) => (currentCopy.p5AlumniTag = v)),
      ])
    );
    currentCopy.p5AlumniList.forEach((item, idx) => {
      g4.appendChild(
        makeRow([
          createField(`Alumni ${idx + 1} (Nama)`, item.name, (v) => (item.name = v)),
          createField(`Alumni ${idx + 1} (Keterangan)`, item.desc, (v) => (item.desc = v)),
        ])
      );
    });
    frag.appendChild(g4);

    editorGrid.innerHTML = '';
    editorGrid.appendChild(frag);
  }

  function buildSpecCards() {
    const frag = document.createDocumentFragment();
    for (const panel of spec.panels) {
      const card = document.createElement('article');
      card.className = panel.number === 3 ? 'panel-card hero' : 'panel-card';

      const top = document.createElement('div');
      top.className = 'panel-card-top';
      const badge = document.createElement('span');
      badge.className = 'panel-num';
      badge.textContent = `Panel ${panel.number}`;
      const dim = document.createElement('span');
      dim.className = 'panel-dim';
      dim.textContent = `${panel.cmWidth.toFixed(1)} cm (${panel.percent.toFixed(1)}%)`;
      top.appendChild(badge);
      top.appendChild(dim);

      const title = document.createElement('h3');
      title.textContent = panel.name;

      const desc = document.createElement('p');
      desc.textContent = panel.description;

      const list = document.createElement('ul');
      list.className = 'panel-slots';
      const panelSlots = spec.slots.filter((s) => s.panel === panel.number && s.showInGuide !== false);
      for (const s of panelSlots) {
        const li = document.createElement('li');
        li.textContent = s.label;
        list.appendChild(li);
      }

      card.appendChild(top);
      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(list);
      frag.appendChild(card);
    }
    panelGrid.innerHTML = '';
    panelGrid.appendChild(frag);
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  // Standard IEEE CRC32 lookup table for PNG pHYs chunk injection
  const CRC32_TABLE = (function () {
    const tbl = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      tbl[n] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  async function injectPngPhysicalSize(blob, widthPx, widthMeters) {
    const ppm = Math.round(widthPx / widthMeters);
    const buf = new Uint8Array(await blob.arrayBuffer());

    // Build 21-byte pHYs chunk: length(4) + type(4) + data(9) + crc(4)
    const chunk = new Uint8Array(21);
    const view = new DataView(chunk.buffer);
    view.setUint32(0, 9, false);
    chunk[4] = 0x70; // p
    chunk[5] = 0x48; // H
    chunk[6] = 0x59; // Y
    chunk[7] = 0x73; // s
    view.setUint32(8, ppm, false);
    view.setUint32(12, ppm, false);
    chunk[16] = 1; // unit: meter
    const checksum = crc32(chunk.subarray(4, 17));
    view.setUint32(17, checksum, false);

    // Insert pHYs immediately after signature (8 bytes) + IHDR chunk (25 bytes) = offset 33
    const out = new Uint8Array(buf.length + chunk.length);
    out.set(buf.subarray(0, 33), 0);
    out.set(chunk, 33);
    out.set(buf.subarray(33), 33 + chunk.length);
    return new Blob([out], { type: 'image/png' });
  }

  function exportPNG(widthPx, heightPx) {
    const widthMeters = spec.printCm.width / 100;
    const dpi = Math.round(widthPx / (widthMeters * 39.3700787));
    setStatus(`Merender PNG HD ${widthPx}×${heightPx} (${dpi} DPI @ 500×100 cm)...`);
    pngButtons.forEach((b) => (b.disabled = true));
    btnExportSvg.disabled = true;

    requestAnimationFrame(() => {
      try {
        const offscreen = document.createElement('canvas');
        getActiveCanvasRenderer()(offscreen, spec, widthPx, heightPx, getRenderOptions());
        offscreen.toBlob(async (blob) => {
          // Immediately free large RGBA GPU/RAM canvas buffer
          offscreen.width = 0;
          offscreen.height = 0;
          pngButtons.forEach((b) => (b.disabled = false));
          btnExportSvg.disabled = false;
          if (!blob) {
            setStatus('Gagal membuat file PNG (coba ukuran 10000×2000 atau SVG Vektor).');
            return;
          }
          try {
            const dpiBlob = await injectPngPhysicalSize(blob, widthPx, widthMeters);
            const suffix = toggleText.checked ? '' : '-kosong';
            const filename = `banner-spmb-smk-mhc-${getDesignTag()}-500x100cm${suffix}-${widthPx}x${heightPx}.png`;
            triggerDownload(dpiBlob, filename);
            const mb = (dpiBlob.size / (1024 * 1024)).toFixed(2);
            setStatus(`Berhasil mengunduh ${filename} (${mb} MB • ${dpi} DPI • 500×100 cm)`);
          } catch (injErr) {
            const suffix = toggleText.checked ? '' : '-kosong';
            const filename = `banner-spmb-smk-mhc-${getDesignTag()}-500x100cm${suffix}-${widthPx}x${heightPx}.png`;
            triggerDownload(blob, filename);
            const mb = (blob.size / (1024 * 1024)).toFixed(2);
            setStatus(`Berhasil mengunduh ${filename} (${mb} MB)`);
          }
        }, 'image/png');
      } catch (err) {
        pngButtons.forEach((b) => (b.disabled = false));
        btnExportSvg.disabled = false;
        setStatus(`Gagal mengekspor PNG: ${err.message}`);
      }
    });
  }

  function exportSVG() {
    try {
      const svgString = getActiveSVGRenderer()(spec, getRenderOptions());
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const suffix = toggleText.checked ? '' : '-kosong';
      const filename = `banner-spmb-smk-mhc-${getDesignTag()}-500x100cm${suffix}.svg`;
      triggerDownload(blob, filename);
      const kb = (blob.size / 1024).toFixed(1);
      setStatus(`Berhasil mengunduh ${filename} (${kb} KB)`);
    } catch (err) {
      setStatus(`Gagal mengekspor SVG: ${err.message}`);
    }
  }

  designButtons.forEach((btn) => btn.addEventListener('click', () => applyDesign(btn.dataset.design)));
  zoomButtons.forEach((btn) => btn.addEventListener('click', () => applyZoom(btn.dataset.zoom)));
  toggleText.addEventListener('change', () => {
    renderPreview();
    setStatus(defaultStatusText());
  });
  toggleGuides.addEventListener('change', () => {
    overlayGuides.hidden = !toggleGuides.checked;
  });
  toggleBleed.addEventListener('change', () => {
    overlayBleed.hidden = !toggleBleed.checked;
  });
  btnResetText.addEventListener('click', () => {
    currentCopy = cloneCopy(spec.defaultCopy);
    buildEditor();
    renderPreview();
    setStatus('Teks dikembalikan ke default.');
  });
  pngButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const [w, h] = btn.dataset.exportPng.split('x').map(Number);
      exportPNG(w, h);
    });
  });
  btnExportSvg.addEventListener('click', exportSVG);
  window.addEventListener('resize', () => {
    if (currentZoom === 'fit') renderPreview();
  });

  buildGuidesOverlay();
  buildEditor();
  buildSpecCards();
  renderPreview();
})();
