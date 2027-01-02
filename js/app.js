// Bộ điều khiển giao diện thiết kế VNPT E-Invoice XSLT Studio v2
(function (ns) {
  var state = Object.assign({}, ns.DEFAULT_CONFIG);
  var demoCustomer = Object.assign({}, ns.DEFAULT_DEMO_CUSTOMER);
  var initLayout = ns.normalizeLayoutFields(state);
  state.sellerFields = initLayout.sellerFields;
  state.buyerFields = initLayout.buyerFields;
  var currentScenario = 'medium_7';
  var customXmlString = '';
  var lastCompiledXslt = '';
  var lastValidation = null;
  var renderTimer = null;
  var SAVED_STORAGE_KEY = 'vnpt_studio_saved_templates_v1';

  function $(id) { return document.getElementById(id); }

  function buildSuggestedTemplateName() {
    var mst = (demoCustomer.taxCode || 'VNPT').replace(/[^0-9A-Za-z\-]/g, '');
    var inv = ns.INVOICE_TYPES[state.invoiceType] || ns.INVOICE_TYPES.GTGT_1;
    var paper = ns.PAPER_SPECS[state.paperSize] || ns.PAPER_SPECS.A4_PORTRAIT;
    return (mst || 'Mau_Hoa_Don') + '_' + (inv.shortTag || inv.id) + '_' + (paper.shortTag || paper.id);
  }

  function compressImageFile(file, maxW, maxH, keepAlpha, cb) {
    if (file.type === 'image/svg+xml') {
      var sr = new FileReader();
      sr.onload = function () { cb(sr.result); };
      sr.readAsDataURL(file);
      return;
    }
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        var w = img.width, h = img.height;
        var ratio = Math.min(1, maxW / w, maxH / h);
        var nw = Math.max(1, Math.round(w * ratio));
        var nh = Math.max(1, Math.round(h * ratio));
        var canvas = document.createElement('canvas');
        canvas.width = nw;
        canvas.height = nh;
        var ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, nw, nh);
        ctx.drawImage(img, 0, 0, nw, nh);
        var dataUrl = keepAlpha ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.85);
        cb(dataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function initStaticOptions() {
    // Presets
    var pg = $('presetGrid');
    pg.innerHTML = '';
    ns.PRESETS.forEach(function (pr) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-card';
      btn.innerHTML = '<div class="preset-card-title">' + pr.name + '</div><div class="preset-card-desc">' + pr.desc + '</div>';
      btn.addEventListener('click', function () {
        Object.assign(state, pr.patch);
        state.maxPageHeightOverride = 0;
        state.templateName = buildSuggestedTemplateName();
        syncUiFromState();
        scheduleRender();
      });
      pg.appendChild(btn);
    });

    // Color themes
    var cg = $('colorThemeGrid');
    cg.innerHTML = '';
    ns.COLOR_THEMES.forEach(function (th) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'theme-chip';
      chip.innerHTML = '<span class="theme-dot" style="background:' + th.swatch + '"></span><span>' + th.name + '</span>';
      chip.addEventListener('click', function () {
        Object.assign(state, th.patch);
        syncUiFromState();
        scheduleRender();
      });
      cg.appendChild(chip);
    });

    // Invoice Types
    var itList = $('invoiceTypeList');
    itList.innerHTML = '';
    Object.keys(ns.INVOICE_TYPES).forEach(function (k) {
      var meta = ns.INVOICE_TYPES[k];
      var lbl = document.createElement('label');
      lbl.className = 'choice-card';
      lbl.setAttribute('data-inv-type', k);
      lbl.innerHTML = '<input type="radio" name="invoiceType" value="' + k + '" /><div><div class="choice-title">' + meta.label + '</div><div class="choice-sub">' + meta.patternHint + '</div></div>';
      lbl.querySelector('input').addEventListener('change', function () {
        state.invoiceType = k;
        state.templateName = buildSuggestedTemplateName();
        syncUiFromState();
        scheduleRender();
      });
      itList.appendChild(lbl);
    });

    // Paper Sizes
    var psList = $('paperSizeList');
    psList.innerHTML = '';
    Object.keys(ns.PAPER_SPECS).forEach(function (k) {
      var p = ns.PAPER_SPECS[k];
      var lbl = document.createElement('label');
      lbl.className = 'choice-card';
      lbl.setAttribute('data-paper', k);
      var subText = p.isThermal
        ? 'Khổ cuộn 80mm liên tục — tối ưu in hóa đơn Máy tính tiền'
        : ('Khổ in CSS: ' + p.pageCss + ' | Ngưỡng trang: ' + p.defaultMaxHeight + 'px');
      lbl.innerHTML = '<input type="radio" name="paperSize" value="' + k + '" /><div><div class="choice-title">' + p.label + '</div><div class="choice-sub">' + subText + '</div></div>';
      lbl.querySelector('input').addEventListener('change', function () {
        state.paperSize = k;
        state.maxPageHeightOverride = 0;
        state.templateName = buildSuggestedTemplateName();
        if (p.isThermal) {
          $('zoomRange').value = 110;
          applyZoom();
        } else if (parseInt($('zoomRange').value, 10) > 100) {
          $('zoomRange').value = 85;
          applyZoom();
        }
        syncUiFromState();
        scheduleRender();
      });
      psList.appendChild(lbl);
    });

    // Frame styles
    var fs = $('frameStyle');
    fs.innerHTML = '';
    ns.FRAME_STYLES.forEach(function (f) {
      var opt = document.createElement('option');
      opt.value = f.id;
      opt.textContent = f.label;
      fs.appendChild(opt);
    });

    // Table styles
    var ts = $('tableStyle');
    ts.innerHTML = '';
    ns.TABLE_STYLES.forEach(function (t) {
      var opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.label;
      ts.appendChild(opt);
    });

    // Header layouts
    var hlList = $('headerLayoutList');
    hlList.innerHTML = '';
    ns.HEADER_LAYOUTS.forEach(function (h) {
      var lbl = document.createElement('label');
      lbl.className = 'choice-card';
      lbl.setAttribute('data-header-layout', h.id);
      lbl.innerHTML = '<input type="radio" name="headerLayout" value="' + h.id + '" /><div><div class="choice-title">' + h.label + '</div></div>';
      lbl.querySelector('input').addEventListener('change', function () {
        state.headerLayout = h.id;
        syncUiFromState();
        scheduleRender();
      });
      hlList.appendChild(lbl);
    });

    // Industry presets
    var indSel = $('demoIndustry');
    indSel.innerHTML = '';
    ns.INDUSTRY_PRESETS.forEach(function (ind) {
      var opt = document.createElement('option');
      opt.value = ind.id;
      opt.textContent = ind.label;
      indSel.appendChild(opt);
    });

    // VietQR Banks
    var vqBank = $('vietQrBankId');
    if (vqBank) {
      vqBank.innerHTML = '';
      ns.VIETQR_BANKS.forEach(function (bk) {
        var opt = document.createElement('option');
        opt.value = bk.id;
        opt.textContent = bk.name;
        vqBank.appendChild(opt);
      });
    }

    // Sample scenarios
    var sc = $('scenarioSelect');
    sc.innerHTML = '';
    ns.SAMPLE_SCENARIOS.forEach(function (s) {
      var opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.label;
      sc.appendChild(opt);
    });
    sc.value = currentScenario;
  }

  function syncColorPair(key) {
    $(key).value = state[key];
    $(key + 'Hex').value = state[key];
  }

  function syncLangButtons() {
    var bStr = state.bilingual ? 'true' : 'false';
    document.querySelectorAll('#langSwitchSidebar .seg-btn, #langSwitchTop .seg-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-bilingual') === bStr);
    });
  }

  function renderWmPatternGrid() {
    var grid = $('wmPatternGrid');
    if (!grid || !ns.WATERMARK_PATTERNS) return;
    var activeColor = (state.watermarkPatternSyncFrame !== false)
      ? (state.borderColor || '#0d47a1')
      : (state.watermarkPatternColor || state.borderColor || '#0d47a1');
    grid.innerHTML = '';
    ns.WATERMARK_PATTERNS.forEach(function (pat) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wm-pattern-card' + (state.watermarkPattern === pat.id ? ' selected' : '');
      var uri = ns.buildWatermarkPatternSvgDataUri(pat.id, activeColor);
      btn.innerHTML = '<img class="wm-pattern-thumb" src="' + uri + '" alt="" />'
        + '<div class="wm-pattern-name">' + pat.name + '</div>'
        + '<div class="wm-pattern-desc">' + pat.desc + '</div>';
      btn.addEventListener('click', function () {
        state.watermarkPattern = pat.id;
        state.watermarkMode = 'pattern';
        syncUiFromState();
        scheduleRender();
      });
      grid.appendChild(btn);
    });
  }

  function syncUiFromState() {
    document.querySelectorAll('#invoiceTypeList .choice-card').forEach(function (el) {
      var active = el.getAttribute('data-inv-type') === state.invoiceType;
      el.classList.toggle('selected', active);
      el.querySelector('input').checked = active;
    });
    document.querySelectorAll('#paperSizeList .choice-card').forEach(function (el) {
      var active = el.getAttribute('data-paper') === state.paperSize;
      el.classList.toggle('selected', active);
      el.querySelector('input').checked = active;
    });
    document.querySelectorAll('#headerLayoutList .choice-card').forEach(function (el) {
      var active = el.getAttribute('data-header-layout') === state.headerLayout;
      el.classList.toggle('selected', active);
      el.querySelector('input').checked = active;
    });

    syncLangButtons();
    $('templateName').value = state.templateName;

    // Customer demo fields
    $('demoCompanyName').value = demoCustomer.companyName;
    $('demoTaxCode').value = demoCustomer.taxCode;
    $('demoSerialPrefix').value = demoCustomer.serialPrefix;
    $('demoAddress').value = demoCustomer.address;
    $('demoPhone').value = demoCustomer.phone;
    $('demoFax').value = demoCustomer.fax;
    $('demoEmail').value = demoCustomer.email;
    $('demoWebsite').value = demoCustomer.website;
    $('demoBankAccount').value = demoCustomer.bankAccount;
    $('demoBankName').value = demoCustomer.bankName;
    $('demoIndustry').value = demoCustomer.industry;

    // Style & Table
    $('frameStyle').value = state.frameStyle;
    $('customFrameBox').style.display = state.frameStyle === 'custom_image' ? 'block' : 'none';
    if (state.customFrameBase64) {
      $('customFramePreview').src = state.customFrameBase64;
      $('customFramePreview').style.display = 'block';
      $('btnClearFrame').style.display = 'inline-flex';
    } else {
      $('customFramePreview').style.display = 'none';
      $('btnClearFrame').style.display = 'none';
    }

    $('frameWidthPx').value = state.frameWidthPx;
    $('frameWidthPxVal').textContent = state.frameWidthPx + 'px';
    $('fontFamily').value = state.fontFamily;
    $('fontSizeDelta').value = state.fontSizeDelta || 0;
    $('fontSizeDeltaVal').textContent = (state.fontSizeDelta > 0 ? '+' : '') + (state.fontSizeDelta || 0) + 'pt';
    $('tableStyle').value = state.tableStyle || 'full';
    $('tableBorderWidth').value = String(state.tableBorderWidth || 1);
    $('highlightGrandTotal').checked = !!state.highlightGrandTotal;

    ['primaryColor', 'borderColor', 'tableBorderColor', 'invoiceNoColor', 'tableHeaderBg', 'tableHeaderText', 'labelColor', 'contentColor', 'watermarkColor', 'watermarkPatternColor'].forEach(syncColorPair);
    $('boldSellerLabels').checked = !!state.boldSellerLabels;
    $('boldBuyerLabels').checked = !!state.boldBuyerLabels;
    $('boldBuyerCompany').checked = !!state.boldBuyerCompany;

    // Logo
    $('showLogo').checked = !!state.showLogo;
    $('logoControls').style.display = state.showLogo ? 'block' : 'none';
    $('logoPosition').value = state.logoPosition;
    $('logoWidthPx').value = state.logoWidthPx;
    $('logoWidthPxVal').textContent = state.logoWidthPx + 'px';
    $('logoHeightPx').value = state.logoHeightPx;
    $('logoHeightPxVal').textContent = state.logoHeightPx + 'px';
    if (state.logoBase64) {
      $('logoPreview').src = state.logoBase64;
      $('logoPreview').style.display = 'block';
      $('btnClearLogo').style.display = 'inline-flex';
    } else {
      $('logoPreview').style.display = 'none';
      $('btnClearLogo').style.display = 'none';
    }

    // Watermark
    $('watermarkMode').value = state.watermarkMode;
    $('watermarkText').value = state.watermarkText;
    $('watermarkAngle').value = String(state.watermarkAngle);
    $('watermarkOpacity').value = state.watermarkOpacity;
    $('watermarkOpacityVal').textContent = Math.round(state.watermarkOpacity * 100) + '%';
    $('watermarkSizePx').value = state.watermarkSizePx;
    $('watermarkSizePxVal').textContent = state.watermarkSizePx + 'px';
    var wmY = state.watermarkPosY !== undefined ? state.watermarkPosY : 54;
    var wmX = state.watermarkPosX !== undefined ? state.watermarkPosX : 50;
    $('watermarkPosY').value = wmY;
    $('watermarkPosYVal').textContent = wmY + '%';
    $('watermarkPosX').value = wmX;
    $('watermarkPosXVal').textContent = wmX + '%';
    $('wmTextControls').style.display = state.watermarkMode === 'text' ? 'block' : 'none';
    $('wmPatternControls').style.display = state.watermarkMode === 'pattern' ? 'block' : 'none';
    $('wmImageControls').style.display = state.watermarkMode === 'image' ? 'block' : 'none';
    $('wmCommonControls').style.display = state.watermarkMode === 'none' ? 'none' : 'block';
    $('watermarkPatternSyncFrame').checked = state.watermarkPatternSyncFrame !== false;
    $('wmPatternColorRow').style.display = state.watermarkPatternSyncFrame === false ? 'block' : 'none';
    renderWmPatternGrid();
    if (state.watermarkImageBase64) {
      $('wmImagePreview').src = state.watermarkImageBase64;
      $('wmImagePreview').style.display = 'block';
      $('btnClearWm').style.display = 'inline-flex';
    } else {
      $('wmImagePreview').style.display = 'none';
      $('btnClearWm').style.display = 'none';
    }
    $('showDraftStamp').checked = state.showDraftStamp !== false;
    $('draftWhenMissingMccqt').checked = state.draftWhenMissingMccqt !== false;
    $('draftMccqtRow').style.display = state.showDraftStamp !== false ? 'flex' : 'none';

    // Header Banner
    if (state.headerBannerBase64) {
      $('headerBannerPreview').src = state.headerBannerBase64;
      $('headerBannerPreview').style.display = 'block';
      $('btnClearBanner').style.display = 'inline-flex';
      $('headerBannerHeightRow').style.display = 'block';
    } else {
      $('headerBannerPreview').style.display = 'none';
      $('btnClearBanner').style.display = 'none';
      $('headerBannerHeightRow').style.display = 'none';
    }
    $('headerBannerHeightPx').value = state.headerBannerHeightPx || 72;
    $('headerBannerHeightPxVal').textContent = (state.headerBannerHeightPx || 72) + 'px';

    // VietQR
    $('showVietQr').checked = !!state.showVietQr;
    $('vietQrControls').style.display = state.showVietQr ? 'block' : 'none';
    $('vietQrBankId').value = state.vietQrBankId || 'vietinbank';
    $('vietQrAccountNo').value = state.vietQrAccountNo || '';
    $('vietQrAccountName').value = state.vietQrAccountName || '';
    $('vietQrTemplate').value = state.vietQrTemplate || 'compact2';
    $('vietQrCustomTplRow').style.display = state.vietQrTemplate === 'custom' ? 'block' : 'none';
    $('vietQrCustomTemplate').value = state.vietQrCustomTemplate || '';
    $('vietQrAddInfoPrefix').value = state.vietQrAddInfoPrefix !== undefined ? state.vietQrAddInfoPrefix : 'HD So ';
    $('vietQrHeightPx').value = state.vietQrHeightPx || 115;
    $('vietQrHeightPxVal').textContent = (state.vietQrHeightPx || 115) + 'px';
    $('vietQrPosition').value = state.vietQrPosition || 'footer_lookup';

    // Ensure layout fields normalized & render Drag-and-Drop lists
    var normF = ns.normalizeLayoutFields(state);
    state.sellerFields = normF.sellerFields;
    state.buyerFields = normF.buyerFields;
    renderDndList('sellerDndList', 'sellerFields', true);
    renderDndList('buyerDndList', 'buyerFields', false);

    // Custom buyer fields & custom item columns + decimal
    $('buyerCustom1LabelVi').value = state.buyerCustom1LabelVi || '';
    $('buyerCustom1Tag').value = state.buyerCustom1Tag || '';
    $('buyerCustom2LabelVi').value = state.buyerCustom2LabelVi || '';
    $('buyerCustom2Tag').value = state.buyerCustom2Tag || '';
    $('decimalPlaces').value = String(state.decimalPlaces !== undefined ? state.decimalPlaces : 2);
    $('customCol1Enabled').checked = !!state.customCol1Enabled;
    $('customCol1Fields').style.display = state.customCol1Enabled ? 'grid' : 'none';
    $('customCol1LabelVi').value = state.customCol1LabelVi || '';
    $('customCol1Tag').value = state.customCol1Tag || '';
    $('customCol2Enabled').checked = !!state.customCol2Enabled;
    $('customCol2Fields').style.display = state.customCol2Enabled ? 'grid' : 'none';
    $('customCol2LabelVi').value = state.customCol2LabelVi || '';
    $('customCol2Tag').value = state.customCol2Tag || '';

    // Toggles
    $('showQrBox').checked = !!state.showQrBox;
    $('hideEmptyMccqt').checked = !!state.hideEmptyMccqt;
    $('tscExtToggleRow').style.display = state.invoiceType === 'TSC_BAN' ? 'flex' : 'none';
    $('showTscExtension').checked = state.showTscExtension !== false;
    $('showCodeCol').checked = !!state.showCodeCol;
    $('showDiscountCol').checked = !!state.showDiscountCol;
    $('colNameBonusPx').value = state.colNameBonusPx || 0;
    $('colNameBonusPxVal').textContent = (state.colNameBonusPx > 0 ? '+' : '') + (state.colNameBonusPx || 0) + 'px';
    $('showBrandLine').checked = !!state.showBrandLine;
    $('brandText').value = state.brandText;
    $('lookupDomainSuffix').value = state.lookupDomainSuffix;
    $('footerCustomNote').value = state.footerCustomNote || '';

    // Pagination
    $('autoPaginate').checked = !!state.autoPaginate;
    $('fillFullPage').checked = state.fillFullPage !== false;
    $('repeatHeaderAllPages').checked = !!state.repeatHeaderAllPages;
    $('addEmptyRowOnSummaryPage').checked = !!state.addEmptyRowOnSummaryPage;
    $('minEmptyRowsSinglePage').value = state.minEmptyRowsSinglePage;
    $('minEmptyRowsSinglePageVal').textContent = state.minEmptyRowsSinglePage;
    $('maxPageHeightOverride').value = state.maxPageHeightOverride;

    var pSpec = ns.PAPER_SPECS[state.paperSize] || ns.PAPER_SPECS.A4_PORTRAIT;
    $('maxHeightHint').textContent = pSpec.isThermal
      ? 'Khổ in nhiệt K80 tự động cuộn liên tục, không ngắt trang.'
      : ('Mặc định theo khổ ' + pSpec.label + ': ' + pSpec.defaultMaxHeight + 'px.');
  }

  function bindEvents() {
    $('sidebarTabs').addEventListener('click', function (e) {
      var btn = e.target.closest('.tab-btn');
      if (!btn) return;
      document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
      document.querySelectorAll('.tab-pane').forEach(function (p) { p.classList.remove('active'); });
      btn.classList.add('active');
      $(btn.getAttribute('data-tab')).classList.add('active');
    });

    // Language switchers (both topbar & sidebar)
    function handleLangClick(e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      state.bilingual = btn.getAttribute('data-bilingual') === 'true';
      syncLangButtons();
      scheduleRender();
    }
    $('langSwitchSidebar').addEventListener('click', handleLangClick);
    $('langSwitchTop').addEventListener('click', handleLangClick);

    $('btnAutoName').addEventListener('click', function () {
      state.templateName = buildSuggestedTemplateName();
      $('templateName').value = state.templateName;
    });

    // Customer demo bindings
    function bindDemo(id, prop) {
      $(id).addEventListener('input', function () {
        demoCustomer[prop] = this.value;
        scheduleRender();
      });
    }
    bindDemo('demoCompanyName', 'companyName');
    bindDemo('demoTaxCode', 'taxCode');
    bindDemo('demoSerialPrefix', 'serialPrefix');
    bindDemo('demoAddress', 'address');
    bindDemo('demoPhone', 'phone');
    bindDemo('demoFax', 'fax');
    bindDemo('demoEmail', 'email');
    bindDemo('demoWebsite', 'website');
    bindDemo('demoBankAccount', 'bankAccount');
    bindDemo('demoBankName', 'bankName');
    $('demoIndustry').addEventListener('change', function () {
      demoCustomer.industry = this.value;
      scheduleRender();
    });
    $('btnSyncBrandFromCustomer').addEventListener('click', function () {
      var name = (demoCustomer.companyName || '').trim();
      var shortWm = name.replace(/^CÔNG TY\s+(TNHH|CỔ PHẦN|CP|MTV)?\s*/i, '').trim() || name;
      if (shortWm.length > 26) shortWm = shortWm.substring(0, 26).trim();
      state.watermarkText = shortWm;
      state.templateName = buildSuggestedTemplateName();
      syncUiFromState();
      scheduleRender();
    });

    // Config bindings
    function bindValue(id, prop, isNum) {
      $(id).addEventListener('input', function () {
        state[prop] = isNum ? (parseFloat(this.value) || 0) : this.value;
        syncUiFromState();
        scheduleRender();
      });
    }
    function bindCheck(id, prop) {
      $(id).addEventListener('change', function () {
        state[prop] = this.checked;
        syncUiFromState();
        scheduleRender();
      });
    }
    function bindColor(prop) {
      $(prop).addEventListener('input', function () {
        state[prop] = this.value;
        $(prop + 'Hex').value = this.value;
        if (prop === 'borderColor' || prop === 'watermarkPatternColor') renderWmPatternGrid();
        scheduleRender();
      });
      $(prop + 'Hex').addEventListener('change', function () {
        var v = this.value.trim();
        if (/^#[0-9a-fA-F]{6}$/.test(v)) {
          state[prop] = v;
          $(prop).value = v;
          if (prop === 'borderColor' || prop === 'watermarkPatternColor') renderWmPatternGrid();
          scheduleRender();
        }
      });
    }

    bindValue('templateName', 'templateName');
    bindValue('frameStyle', 'frameStyle');
    bindValue('frameWidthPx', 'frameWidthPx', true);
    bindValue('fontFamily', 'fontFamily');
    bindValue('fontSizeDelta', 'fontSizeDelta', true);
    bindValue('tableStyle', 'tableStyle');
    bindValue('tableBorderWidth', 'tableBorderWidth', true);
    bindCheck('highlightGrandTotal', 'highlightGrandTotal');
    bindValue('colNameBonusPx', 'colNameBonusPx', true);

    ['primaryColor', 'borderColor', 'tableBorderColor', 'invoiceNoColor', 'tableHeaderBg', 'tableHeaderText', 'labelColor', 'contentColor', 'watermarkColor', 'watermarkPatternColor'].forEach(bindColor);
    bindCheck('boldSellerLabels', 'boldSellerLabels');
    bindCheck('boldBuyerLabels', 'boldBuyerLabels');
    bindCheck('boldBuyerCompany', 'boldBuyerCompany');

    bindCheck('showLogo', 'showLogo');
    bindValue('logoPosition', 'logoPosition');
    bindValue('logoWidthPx', 'logoWidthPx', true);
    bindValue('logoHeightPx', 'logoHeightPx', true);

    bindValue('watermarkMode', 'watermarkMode');
    bindValue('watermarkText', 'watermarkText');
    bindValue('watermarkAngle', 'watermarkAngle', true);
    bindCheck('watermarkPatternSyncFrame', 'watermarkPatternSyncFrame');
    bindValue('watermarkOpacity', 'watermarkOpacity', true);
    bindValue('watermarkSizePx', 'watermarkSizePx', true);
    bindValue('watermarkPosY', 'watermarkPosY', true);
    bindValue('watermarkPosX', 'watermarkPosX', true);
    $('btnWmUp').addEventListener('click', function () {
      var cur = state.watermarkPosY !== undefined ? Number(state.watermarkPosY) : 54;
      state.watermarkPosY = Math.max(0, cur - 5);
      syncUiFromState();
      scheduleRender();
    });
    $('btnWmCenter').addEventListener('click', function () {
      state.watermarkPosY = 54;
      state.watermarkPosX = 50;
      syncUiFromState();
      scheduleRender();
    });
    $('btnWmDown').addEventListener('click', function () {
      var cur = state.watermarkPosY !== undefined ? Number(state.watermarkPosY) : 54;
      state.watermarkPosY = Math.min(100, cur + 5);
      syncUiFromState();
      scheduleRender();
    });
    bindCheck('showDraftStamp', 'showDraftStamp');
    bindCheck('draftWhenMissingMccqt', 'draftWhenMissingMccqt');

    // Banner & VietQR bindings
    bindValue('headerBannerHeightPx', 'headerBannerHeightPx', true);
    bindCheck('showVietQr', 'showVietQr');
    bindValue('vietQrBankId', 'vietQrBankId');
    bindValue('vietQrAccountNo', 'vietQrAccountNo');
    bindValue('vietQrAccountName', 'vietQrAccountName');
    bindValue('vietQrTemplate', 'vietQrTemplate');
    bindValue('vietQrCustomTemplate', 'vietQrCustomTemplate');
    bindValue('vietQrAddInfoPrefix', 'vietQrAddInfoPrefix');
    bindValue('vietQrHeightPx', 'vietQrHeightPx', true);
    bindValue('vietQrPosition', 'vietQrPosition');

    $('btnSyncVietQrFromCustomer').addEventListener('click', function () {
      state.vietQrAccountNo = (demoCustomer.bankAccount || '').replace(/[^a-zA-Z0-9]/g, '');
      state.vietQrAccountName = ns.stripVietnamese(demoCustomer.companyName || '').toUpperCase();
      var bn = (demoCustomer.bankName || '').toLowerCase();
      for (var bi = 0; bi < ns.VIETQR_BANKS.length; bi++) {
        var bObj = ns.VIETQR_BANKS[bi];
        if (bn.indexOf(bObj.id) >= 0 || bn.indexOf(bObj.name.split('—')[0].trim().toLowerCase()) >= 0) {
          state.vietQrBankId = bObj.id;
          break;
        }
      }
      syncUiFromState();
      scheduleRender();
    });

    // Reset Seller / Buyer drag-drop lists
    $('btnResetSellerFields').addEventListener('click', function () {
      state.sellerFields = ns.cloneFieldList(ns.DEFAULT_SELLER_FIELDS);
      syncUiFromState();
      scheduleRender();
    });
    $('btnResetBuyerFields').addEventListener('click', function () {
      state.buyerFields = ns.cloneFieldList(ns.DEFAULT_BUYER_FIELDS);
      syncUiFromState();
      scheduleRender();
    });

    // Custom buyer fields & custom item columns + decimal
    bindValue('buyerCustom1LabelVi', 'buyerCustom1LabelVi');
    bindValue('buyerCustom1Tag', 'buyerCustom1Tag');
    bindValue('buyerCustom2LabelVi', 'buyerCustom2LabelVi');
    bindValue('buyerCustom2Tag', 'buyerCustom2Tag');
    bindValue('decimalPlaces', 'decimalPlaces', true);
    bindCheck('customCol1Enabled', 'customCol1Enabled');
    bindValue('customCol1LabelVi', 'customCol1LabelVi');
    bindValue('customCol1Tag', 'customCol1Tag');
    bindCheck('customCol2Enabled', 'customCol2Enabled');
    bindValue('customCol2LabelVi', 'customCol2LabelVi');
    bindValue('customCol2Tag', 'customCol2Tag');

    document.querySelectorAll('[data-col-preset]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var p = this.getAttribute('data-col-preset');
        if (p === 'pharma') {
          state.customCol1Enabled = true; state.customCol1LabelVi = 'Số lô'; state.customCol1LabelEn = 'Lot No'; state.customCol1Tag = 'SoLo';
          state.customCol2Enabled = true; state.customCol2LabelVi = 'Hạn dùng'; state.customCol2LabelEn = 'Exp Date'; state.customCol2Tag = 'HanDung';
        } else if (p === 'garage') {
          state.customCol1Enabled = true; state.customCol1LabelVi = 'Biển số xe'; state.customCol1LabelEn = 'Plate No'; state.customCol1Tag = 'BienSoXe';
          state.customCol2Enabled = false;
        } else if (p === 'hotel') {
          state.customCol1Enabled = true; state.customCol1LabelVi = 'Số phòng'; state.customCol1LabelEn = 'Room'; state.customCol1Tag = 'SoPhong';
          state.customCol2Enabled = true; state.customCol2LabelVi = 'Ngày ở'; state.customCol2LabelEn = 'Stay Date'; state.customCol2Tag = 'NgayO';
        }
        syncUiFromState();
        scheduleRender();
      });
    });

    bindCheck('showQrBox', 'showQrBox');
    bindCheck('hideEmptyMccqt', 'hideEmptyMccqt');
    bindCheck('showTscExtension', 'showTscExtension');
    bindCheck('showCodeCol', 'showCodeCol');
    bindCheck('showDiscountCol', 'showDiscountCol');
    bindCheck('showBrandLine', 'showBrandLine');
    bindValue('brandText', 'brandText');
    bindValue('lookupDomainSuffix', 'lookupDomainSuffix');
    bindValue('footerCustomNote', 'footerCustomNote');

    bindCheck('autoPaginate', 'autoPaginate');
    bindCheck('fillFullPage', 'fillFullPage');
    bindCheck('repeatHeaderAllPages', 'repeatHeaderAllPages');
    bindCheck('addEmptyRowOnSummaryPage', 'addEmptyRowOnSummaryPage');
    bindValue('minEmptyRowsSinglePage', 'minEmptyRowsSinglePage', true);
    bindValue('maxPageHeightOverride', 'maxPageHeightOverride', true);

    // Uploads
    $('logoInput').addEventListener('change', function () {
      if (!this.files || !this.files[0]) return;
      compressImageFile(this.files[0], 360, 220, true, function (dataUrl) {
        state.logoBase64 = dataUrl;
        syncUiFromState();
        scheduleRender();
      });
    });
    $('btnClearLogo').addEventListener('click', function () {
      state.logoBase64 = '';
      $('logoInput').value = '';
      syncUiFromState();
      scheduleRender();
    });

    $('wmImageInput').addEventListener('change', function () {
      if (!this.files || !this.files[0]) return;
      compressImageFile(this.files[0], 700, 380, true, function (dataUrl) {
        state.watermarkImageBase64 = dataUrl;
        syncUiFromState();
        scheduleRender();
      });
    });
    $('btnClearWm').addEventListener('click', function () {
      state.watermarkImageBase64 = '';
      $('wmImageInput').value = '';
      syncUiFromState();
      scheduleRender();
    });

    $('customFrameInput').addEventListener('change', function () {
      if (!this.files || !this.files[0]) return;
      compressImageFile(this.files[0], 1000, 1400, true, function (dataUrl) {
        state.customFrameBase64 = dataUrl;
        syncUiFromState();
        scheduleRender();
      });
    });
    $('btnClearFrame').addEventListener('click', function () {
      state.customFrameBase64 = '';
      $('customFrameInput').value = '';
      syncUiFromState();
      scheduleRender();
    });

    $('headerBannerInput').addEventListener('change', function () {
      if (!this.files || !this.files[0]) return;
      compressImageFile(this.files[0], 1000, 260, true, function (dataUrl) {
        state.headerBannerBase64 = dataUrl;
        syncUiFromState();
        scheduleRender();
      });
    });
    $('btnClearBanner').addEventListener('click', function () {
      state.headerBannerBase64 = '';
      $('headerBannerInput').value = '';
      syncUiFromState();
      scheduleRender();
    });

    // Scenarios & real XML upload + Drag-Drop XML onto preview stage
    function loadCustomXmlText(xmlText, fileName) {
      customXmlString = xmlText;
      $('btnClearXml').style.display = 'inline-flex';
      scanXmlForTTKhac(xmlText, fileName);
      scheduleRender();
    }

    $('scenarioSelect').addEventListener('change', function () {
      currentScenario = this.value;
      customXmlString = '';
      $('btnClearXml').style.display = 'none';
      $('xmlScanBanner').classList.remove('open');
      scheduleRender();
    });
    $('btnUploadXml').addEventListener('click', function () { $('uploadXmlInput').click(); });
    $('uploadXmlInput').addEventListener('change', function () {
      if (!this.files || !this.files[0]) return;
      var f = this.files[0];
      var reader = new FileReader();
      reader.onload = function () { loadCustomXmlText(reader.result, f.name); };
      reader.readAsText(f, 'utf-8');
    });
    $('btnClearXml').addEventListener('click', function () {
      customXmlString = '';
      $('uploadXmlInput').value = '';
      this.style.display = 'none';
      $('xmlScanBanner').classList.remove('open');
      scheduleRender();
    });

    var stage = $('previewStage');
    stage.addEventListener('dragover', function (e) {
      e.preventDefault();
      stage.classList.add('drag-file-over');
    });
    stage.addEventListener('dragleave', function () { stage.classList.remove('drag-file-over'); });
    stage.addEventListener('drop', function (e) {
      e.preventDefault();
      stage.classList.remove('drag-file-over');
      var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!file) return;
      if (!/\.xml$/i.test(file.name)) {
        alert('Vui lòng kéo thả file hóa đơn định dạng .xml');
        return;
      }
      var reader = new FileReader();
      reader.onload = function () { loadCustomXmlText(reader.result, file.name); };
      reader.readAsText(file, 'utf-8');
    });

    // Saved Templates Library modal
    $('btnSavedLibrary').addEventListener('click', function () {
      renderSavedTemplatesList('');
      $('savedSearchInput').value = '';
      $('savedModal').classList.add('open');
    });
    $('btnCloseSavedModal').addEventListener('click', function () {
      $('savedModal').classList.remove('open');
    });
    $('savedSearchInput').addEventListener('input', function () {
      renderSavedTemplatesList(this.value);
    });
    $('btnSaveCurrentToLibrary').addEventListener('click', function () {
      saveCurrentTemplateToLibrary();
      renderSavedTemplatesList($('savedSearchInput').value);
    });

    // 3-State Approval Pack PDF
    $('btnApprovalPack').addEventListener('click', openApprovalPackPdf);

    $('zoomRange').addEventListener('input', applyZoom);

    // Topbar actions
    $('btnExportXslt').addEventListener('click', function () {
      renderNow();
      var fname = (state.templateName || buildSuggestedTemplateName()).replace(/[^a-zA-Z0-9_\-\.]/g, '_') + '.xslt';
      downloadText(lastCompiledXslt, fname, 'application/xml;charset=utf-8');
    });
    $('btnExportJson').addEventListener('click', function () {
      var payload = { version: 2, config: state, demoCustomer: demoCustomer };
      var fname = (state.templateName || buildSuggestedTemplateName()).replace(/[^a-zA-Z0-9_\-\.]/g, '_') + '.json';
      downloadText(JSON.stringify(payload, null, 2), fname, 'application/json;charset=utf-8');
    });
    $('btnImportJson').addEventListener('click', function () { $('importJsonInput').click(); });
    $('importJsonInput').addEventListener('change', function () {
      if (!this.files || !this.files[0]) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var loaded = JSON.parse(reader.result);
          if (loaded && loaded.config) {
            state = Object.assign({}, ns.DEFAULT_CONFIG, loaded.config);
            if (loaded.demoCustomer) demoCustomer = Object.assign({}, ns.DEFAULT_DEMO_CUSTOMER, loaded.demoCustomer);
          } else {
            state = Object.assign({}, ns.DEFAULT_CONFIG, loaded);
          }
          syncUiFromState();
          scheduleRender();
        } catch (err) {
          alert('File thiết kế JSON không hợp lệ: ' + err.message);
        }
      };
      reader.readAsText(this.files[0], 'utf-8');
    });

    $('btnPrintPdf').addEventListener('click', function () {
      var frame = $('previewFrame');
      if (frame && frame.contentWindow) {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      }
    });

    $('btnViewCode').addEventListener('click', function () {
      renderNow();
      $('xsltCodeArea').value = lastCompiledXslt;
      $('codeModal').classList.add('open');
    });
    $('btnCloseModal').addEventListener('click', function () {
      $('codeModal').classList.remove('open');
    });
    $('btnCopyCode').addEventListener('click', function () {
      var ta = $('xsltCodeArea');
      ta.select();
      document.execCommand('copy');
      this.textContent = 'Đã sao chép ✓';
      var self = this;
      setTimeout(function () { self.textContent = 'Sao chép mã'; }, 1500);
    });

    // Preflight modal
    $('validBadge').addEventListener('click', function () {
      if (!lastValidation) return;
      var ul = $('preflightList');
      ul.innerHTML = '';
      lastValidation.checks.forEach(function (ch) {
        var li = document.createElement('li');
        li.className = 'check-item' + (!ch.ok ? ' fail' : (ch.warn ? ' warn' : ''));
        li.innerHTML = '<span>' + (!ch.ok ? '✗' : (ch.warn ? '⚠' : '✓')) + '</span><span>' + ch.label + '</span>';
        ul.appendChild(li);
      });
      $('preflightModal').classList.add('open');
    });
    $('btnClosePreflight').addEventListener('click', function () {
      $('preflightModal').classList.remove('open');
    });
  }

  function downloadText(content, filename, mime) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function applyZoom() {
    var z = parseInt($('zoomRange').value, 10) || 85;
    $('zoomVal').textContent = z + '%';
    $('iframeShell').style.transform = 'scale(' + (z / 100) + ')';
  }

  function scheduleRender() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderNow, 90);
  }

  function renderNow() {
    var badge = $('validBadge');
    try {
      lastCompiledXslt = ns.compileXslt(state);
      lastValidation = ns.validateXslt(lastCompiledXslt, state);

      var parser = new DOMParser();
      var xsltDoc = parser.parseFromString(lastCompiledXslt, 'application/xml');
      var xsltErr = xsltDoc.querySelector('parsererror');
      if (xsltErr) {
        throw new Error('Lỗi cú pháp XSLT: ' + xsltErr.textContent);
      }

      var xmlStr = customXmlString || ns.buildSampleXml(currentScenario, state.invoiceType, demoCustomer);
      var xmlDoc = parser.parseFromString(xmlStr, 'application/xml');
      var xmlErr = xmlDoc.querySelector('parsererror');
      if (xmlErr) {
        throw new Error('File XML thử không hợp lệ: ' + xmlErr.textContent);
      }

      var htmlOut = '';
      if (typeof window.XSLTProcessor !== 'undefined') {
        try {
          var proc = new XSLTProcessor();
          proc.importStylesheet(xsltDoc);
          var resultDoc = proc.transformToDocument(xmlDoc);
          if (resultDoc && !resultDoc.querySelector('parsererror')) {
            var serialized = new XMLSerializer().serializeToString(resultDoc);
            if (serialized && serialized.indexOf('<parsererror') < 0 && serialized.indexOf('//&lt;![CDATA[') < 0) {
              htmlOut = serialized;
            }
          }
        } catch (xsltRuntimeErr) {
          htmlOut = '';
        }
      }
      if (!htmlOut) {
        htmlOut = ns.renderPreviewHtml(state, xmlDoc, lastCompiledXslt);
      }

      var paper = ns.PAPER_SPECS[state.paperSize] || ns.PAPER_SPECS.A4_PORTRAIT;
      var padFrame = paper.isThermal ? 12 : 16;
      var previewInject = '<style>'
        + 'html { background: transparent; }'
        + 'body { background: transparent !important; margin: 0 !important; padding: 6px 14px 24px 14px !important; width: auto !important; }'
        + '#printView { width: auto !important; background: transparent !important; }'
        + '.BTN-VATTEMP { background: #fff !important; box-shadow: 0 6px 24px rgba(15,23,42,0.22); padding: ' + padFrame + 'px !important; width: ' + (paper.widthPx + padFrame * 2) + 'px !important; margin: 0 auto 22px auto !important; }'
        + '@media print { body { padding: 0 !important; } .BTN-VATTEMP { box-shadow: none !important; padding: 0 !important; width: ' + paper.widthPx + 'px !important; margin: 0 auto !important; } }'
        + '</style>';
      htmlOut = htmlOut.replace('</head>', previewInject + '</head>');

      if (!lastValidation.ok) {
        badge.className = 'status-pill error';
        badge.textContent = '✗ Cần kiểm tra (' + lastValidation.sizeKb + ' KB)';
      } else if (lastValidation.hasWarning) {
        badge.className = 'status-pill warn';
        badge.textContent = '⚠ Chuẩn XSLT 1.0 (' + lastValidation.sizeKb + ' KB)';
      } else {
        badge.className = 'status-pill';
        badge.textContent = '✓ Chuẩn Thuế & XSLT 1.0 (' + lastValidation.sizeKb + ' KB)';
      }

      var frame = $('previewFrame');
      frame.style.width = (paper.widthPx + 64) + 'px';
      frame.onload = function () {
        try {
          var doc = frame.contentDocument;
          var pageCount = doc.querySelectorAll('.BTN-VATTEMP').length || 1;
          $('pageInfoBadge').textContent = paper.isThermal
            ? 'Cuộn nhiệt K80 (80mm)'
            : (pageCount + ' trang (' + paper.label + ')');
          var h = Math.max(520, doc.documentElement.scrollHeight + 20);
          frame.style.height = h + 'px';
        } catch (e) {}
      };
      frame.srcdoc = htmlOut;
    } catch (err) {
      badge.className = 'status-pill error';
      badge.textContent = '✗ ' + err.message;
    }
  }

  // ====== KÉO-THẢ SẮP XẾP DÒNG NGƯỜI BÁN & NGƯỜI MUA ======
  function canItemPairWithPrev(list, idx, isSeller) {
    var cur = list[idx];
    if (!cur || !cur.enabled || cur.locked) return false;
    if (isSeller && cur.id === 'company') return false;
    // Tìm mục đang bật ngay phía trên
    var prevIdx = -1;
    for (var i = idx - 1; i >= 0; i--) {
      if (list[i].enabled) { prevIdx = i; break; }
    }
    if (prevIdx < 0) return false;
    var prev = list[prevIdx];
    if (isSeller && prev.id === 'company') return false;
    // Nếu mục phía trên đã được ghép vào 1 cặp (2 mục trên 1 hàng), không cho ghép mục thứ 3
    if (prev.pairWithPrev && canItemPairWithPrev(list, prevIdx, isSeller)) return false;
    return true;
  }

  function renderDndList(containerId, stateKey, isSeller) {
    var box = $(containerId);
    if (!box) return;
    var list = state[stateKey] || [];
    box.innerHTML = '';
    var dragSrcIdx = -1;

    list.forEach(function (item, idx) {
      var canPair = canItemPairWithPrev(list, idx, isSeller);
      if (!canPair && item.pairWithPrev) item.pairWithPrev = false;

      var displayLabel = item.label;
      if (!isSeller && item.id === 'custom1') {
        displayLabel = (state.buyerCustom1LabelVi || 'Số hợp đồng') + ' (TTKhac 1)';
      } else if (!isSeller && item.id === 'custom2') {
        displayLabel = (state.buyerCustom2LabelVi || 'Mã khách hàng') + ' (TTKhac 2)';
      }

      var row = document.createElement('div');
      row.className = 'dnd-item'
        + (item.pairWithPrev && item.enabled ? ' paired' : '')
        + (!item.enabled ? ' disabled-item' : '');
      row.setAttribute('draggable', 'true');
      row.setAttribute('data-idx', String(idx));

      row.innerHTML = '<span class="dnd-handle" title="Kéo thả để đổi thứ tự">⠿</span>'
        + '<input type="checkbox" ' + (item.enabled ? 'checked' : '') + (item.locked ? ' disabled' : '') + ' />'
        + '<span class="dnd-name" title="' + displayLabel + '">' + displayLabel + '</span>'
        + '<span class="dnd-actions">'
        + '<button type="button" class="dnd-btn dnd-pair-btn ' + (item.pairWithPrev ? 'active' : '') + '" ' + (!canPair ? 'disabled' : '') + ' title="' + (item.pairWithPrev ? 'Đang nằm chung hàng với dòng trên (nhấn để tách xuống dòng riêng)' : 'Ghép nằm cùng 1 hàng với dòng ngay phía trên') + '">' + (item.pairWithPrev ? '↵ Tách' : '⇄ Ghép') + '</button>'
        + '<button type="button" class="dnd-btn dnd-up-btn" ' + (idx === 0 ? 'disabled' : '') + ' title="Đưa lên trên">▲</button>'
        + '<button type="button" class="dnd-btn dnd-dn-btn" ' + (idx === list.length - 1 ? 'disabled' : '') + ' title="Đưa xuống dưới">▼</button>'
        + '</span>';

      var chk = row.querySelector('input[type="checkbox"]');
      chk.addEventListener('change', function () {
        item.enabled = this.checked;
        if (!item.enabled) item.pairWithPrev = false;
        renderDndList(containerId, stateKey, isSeller);
        scheduleRender();
      });

      var pairBtn = row.querySelector('.dnd-pair-btn');
      pairBtn.addEventListener('click', function () {
        item.pairWithPrev = !item.pairWithPrev;
        renderDndList(containerId, stateKey, isSeller);
        scheduleRender();
      });

      var upBtn = row.querySelector('.dnd-up-btn');
      upBtn.addEventListener('click', function () {
        if (idx <= 0) return;
        var tmp = list[idx - 1];
        list[idx - 1] = list[idx];
        list[idx] = tmp;
        renderDndList(containerId, stateKey, isSeller);
        scheduleRender();
      });

      var dnBtn = row.querySelector('.dnd-dn-btn');
      dnBtn.addEventListener('click', function () {
        if (idx >= list.length - 1) return;
        var tmp = list[idx + 1];
        list[idx + 1] = list[idx];
        list[idx] = tmp;
        renderDndList(containerId, stateKey, isSeller);
        scheduleRender();
      });

      row.addEventListener('dragstart', function (e) {
        dragSrcIdx = idx;
        row.classList.add('dragging');
        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
      });
      row.addEventListener('dragover', function (e) {
        e.preventDefault();
        if (dragSrcIdx >= 0 && dragSrcIdx !== idx) row.classList.add('drag-over');
      });
      row.addEventListener('dragleave', function () {
        row.classList.remove('drag-over');
      });
      row.addEventListener('drop', function (e) {
        e.preventDefault();
        row.classList.remove('drag-over');
        if (dragSrcIdx < 0 || dragSrcIdx === idx) return;
        var moved = list.splice(dragSrcIdx, 1)[0];
        list.splice(idx, 0, moved);
        dragSrcIdx = -1;
        renderDndList(containerId, stateKey, isSeller);
        scheduleRender();
      });
      row.addEventListener('dragend', function () {
        row.classList.remove('dragging');
        dragSrcIdx = -1;
      });

      box.appendChild(row);
    });
  }

  // ====== KHO MẪU KHÁCH HÀNG (localStorage) ======
  function getSavedTemplates() {
    try {
      var raw = localStorage.getItem(SAVED_STORAGE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function setSavedTemplates(arr) {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(arr));
    } catch (e) {
      alert('Không thể lưu vào bộ nhớ trình duyệt (có thể ảnh logo/nền quá nặng): ' + e.message);
    }
    updateSavedCountBadge();
  }

  function updateSavedCountBadge() {
    var el = $('savedCountBadge');
    if (el) el.textContent = String(getSavedTemplates().length);
  }

  function saveCurrentTemplateToLibrary() {
    var arr = getSavedTemplates();
    var entry = {
      id: 'tpl_' + Date.now(),
      name: state.templateName || buildSuggestedTemplateName(),
      companyName: demoCustomer.companyName || '',
      taxCode: demoCustomer.taxCode || '',
      invoiceType: state.invoiceType,
      paperSize: state.paperSize,
      savedAt: new Date().toLocaleString('vi-VN'),
      config: JSON.parse(JSON.stringify(state)),
      demoCustomer: JSON.parse(JSON.stringify(demoCustomer))
    };
    arr.unshift(entry);
    setSavedTemplates(arr);
  }

  function renderSavedTemplatesList(filterText) {
    var container = $('savedListContainer');
    if (!container) return;
    var q = String(filterText || '').trim().toLowerCase();
    var arr = getSavedTemplates().filter(function (it) {
      if (!q) return true;
      return (it.name || '').toLowerCase().indexOf(q) >= 0
        || (it.companyName || '').toLowerCase().indexOf(q) >= 0
        || (it.taxCode || '').toLowerCase().indexOf(q) >= 0;
    });
    container.innerHTML = '';
    if (arr.length === 0) {
      container.innerHTML = '<div style="text-align:center;color:#64748b;padding:24px 10px;font-size:12.5px;">Chưa có mẫu nào được lưu. Nhấn <b>+ Lưu mẫu hiện tại</b> để lưu theo từng khách hàng!</div>';
      return;
    }
    arr.forEach(function (item) {
      var invMeta = ns.INVOICE_TYPES[item.invoiceType] || { label: item.invoiceType };
      var paperMeta = ns.PAPER_SPECS[item.paperSize] || { label: item.paperSize };
      var div = document.createElement('div');
      div.className = 'saved-item';
      div.innerHTML = '<div class="saved-meta">'
        + '<div class="saved-title">' + (item.name || 'Mẫu chưa đặt tên') + '</div>'
        + '<div class="saved-sub">' + (item.taxCode ? ('MST: <b>' + item.taxCode + '</b> — ') : '') + (item.companyName || '') + '</div>'
        + '<div class="saved-sub">' + invMeta.label + ' | ' + paperMeta.label + ' • Lưu lúc ' + (item.savedAt || '') + '</div>'
        + '</div>'
        + '<div class="saved-btns">'
        + '<button type="button" class="btn btn-primary btn-sm btn-load-tpl">Mở</button>'
        + '<button type="button" class="btn btn-outline btn-sm btn-dup-tpl">Nhân bản</button>'
        + '<button type="button" class="btn btn-danger-ghost btn-sm btn-del-tpl">Xóa</button>'
        + '</div>';
      div.querySelector('.btn-load-tpl').addEventListener('click', function () {
        state = Object.assign({}, ns.DEFAULT_CONFIG, item.config || {});
        if (item.demoCustomer) demoCustomer = Object.assign({}, ns.DEFAULT_DEMO_CUSTOMER, item.demoCustomer);
        syncUiFromState();
        scheduleRender();
        $('savedModal').classList.remove('open');
      });
      div.querySelector('.btn-dup-tpl').addEventListener('click', function () {
        var all = getSavedTemplates();
        var copy = JSON.parse(JSON.stringify(item));
        copy.id = 'tpl_' + Date.now();
        copy.name = (copy.name || 'Mau') + '_BanSao';
        copy.savedAt = new Date().toLocaleString('vi-VN');
        all.unshift(copy);
        setSavedTemplates(all);
        renderSavedTemplatesList(filterText);
      });
      div.querySelector('.btn-del-tpl').addEventListener('click', function () {
        if (!confirm('Xóa mẫu "' + item.name + '" khỏi kho lưu trên máy?')) return;
        var all = getSavedTemplates().filter(function (x) { return x.id !== item.id; });
        setSavedTemplates(all);
        renderSavedTemplatesList(filterText);
      });
      container.appendChild(div);
    });
  }

  // ====== QUÉT THẺ MỞ RỘNG TTKhac TỪ XML HÓA ĐƠN THẬT ======
  function scanXmlForTTKhac(xmlText, fileName) {
    var banner = $('xmlScanBanner');
    if (!banner) return;
    try {
      var parser = new DOMParser();
      var doc = parser.parseFromString(xmlText, 'application/xml');
      if (doc.querySelector('parsererror')) { banner.classList.remove('open'); return; }
      var ignore = { VATAmount: 1, Amount: 1, Remark: 1, MDVQHNSach: 1 };
      var buyerTags = {};
      var itemTags = {};
      function collectFrom(nodes, target) {
        for (var i = 0; i < nodes.length; i++) {
          var ttins = nodes[i].getElementsByTagName('TTin');
          for (var j = 0; j < ttins.length; j++) {
            var tr = ttins[j].getElementsByTagName('TTruong')[0];
            var dl = ttins[j].getElementsByTagName('DLieu')[0];
            var k = tr ? (tr.textContent || '').trim() : '';
            var v = dl ? (dl.textContent || '').trim() : '';
            if (k && !ignore[k] && !target[k]) target[k] = v;
          }
        }
      }
      collectFrom(doc.getElementsByTagName('NMua'), buyerTags);
      collectFrom(doc.getElementsByTagName('TTChung'), buyerTags);
      collectFrom(doc.getElementsByTagName('HHDVu'), itemTags);

      var bKeys = Object.keys(buyerTags);
      var iKeys = Object.keys(itemTags);
      banner.innerHTML = '<span><b>XML thật:</b> ' + (fileName || 'Hóa đơn') + '</span>';
      if (bKeys.length === 0 && iKeys.length === 0) {
        banner.innerHTML += '<span>(Không phát hiện thẻ mở rộng <code>TTKhac</code> riêng)</span>';
      } else {
        if (bKeys.length > 0) {
          banner.innerHTML += '<span>• Trường Người mua:</span>';
          bKeys.slice(0, 6).forEach(function (k) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'chip-btn';
            btn.textContent = '+ ' + k;
            btn.title = 'Gắn thẻ ' + k + ' (giá trị mẫu: ' + buyerTags[k] + ') vào dòng bổ sung Người mua';
            btn.addEventListener('click', function () {
              state.buyerCustom1LabelVi = k;
              state.buyerCustom1Tag = k;
              var norm = ns.normalizeLayoutFields(state);
              state.buyerFields = norm.buyerFields;
              state.buyerFields.forEach(function (f) { if (f.id === 'custom1') f.enabled = true; });
              syncUiFromState();
              scheduleRender();
            });
            banner.appendChild(btn);
          });
        }
        if (iKeys.length > 0) {
          banner.innerHTML += '<span>• Cột Hàng hóa:</span>';
          iKeys.slice(0, 6).forEach(function (k) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'chip-btn';
            btn.textContent = '+ Cột ' + k;
            btn.title = 'Thêm cột ' + k + ' (giá trị mẫu: ' + itemTags[k] + ') vào bảng hàng hóa';
            btn.addEventListener('click', function () {
              if (!state.customCol1Enabled) {
                state.customCol1Enabled = true; state.customCol1LabelVi = k; state.customCol1Tag = k;
              } else {
                state.customCol2Enabled = true; state.customCol2LabelVi = k; state.customCol2Tag = k;
              }
              syncUiFromState();
              scheduleRender();
            });
            banner.appendChild(btn);
          });
        }
      }
      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'dnd-btn';
      closeBtn.style.marginLeft = 'auto';
      closeBtn.textContent = 'Ẩn';
      closeBtn.addEventListener('click', function () { banner.classList.remove('open'); });
      banner.appendChild(closeBtn);
      banner.classList.add('open');
    } catch (e) {
      banner.classList.remove('open');
    }
  }

  // ====== XUẤT BỘ DUYỆT MẪU 3 TRẠNG THÁI (Chuẩn + Nháp + Hủy + Khung ký chốt) ======
  function openApprovalPackPdf() {
    renderNow();
    var parser = new DOMParser();
    var paper = ns.PAPER_SPECS[state.paperSize] || ns.PAPER_SPECS.A4_PORTRAIT;
    var invMeta = ns.INVOICE_TYPES[state.invoiceType] || ns.INVOICE_TYPES.GTGT_1;
    var packScenarios = [
      { id: 'medium_7', title: '1. Bản thể hiện Hóa đơn phát hành chuẩn' },
      { id: 'draft', title: '2. Bản thể hiện Hóa đơn Nháp (chưa phát hành / lỗi cấp mã CQT)' },
      { id: 'canceled', title: '3. Bản thể hiện Hóa đơn Đã hủy' }
    ];
    var parts = [];
    var styleBlock = '';
    packScenarios.forEach(function (sc) {
      var xmlStr = ns.buildSampleXml(sc.id, state.invoiceType, demoCustomer);
      var xmlDoc = parser.parseFromString(xmlStr, 'application/xml');
      var fullHtml = ns.renderPreviewHtml(state, xmlDoc, lastCompiledXslt);
      if (!styleBlock) {
        var sm = fullHtml.match(/<style[\s\S]*?<\/style>/i);
        if (sm) styleBlock = sm[0];
      }
      var bm = fullHtml.match(/<div id="printView"[\s\S]*?<div id="bt"/i);
      var inner = bm ? bm[0].replace(/<div id="bt"$/i, '') + '</div>' : '';
      parts.push('<div class="pack-page"><div class="pack-caption">' + sc.title + '</div>' + inner + '</div>');
    });

    var signOffHtml = '<div class="pack-signoff">'
      + '<h3>PHIẾU XÁC NHẬN DUYỆT MẪU HÓA ĐƠN ĐIỆN TỬ VNPT</h3>'
      + '<table class="pack-info-tbl">'
      + '<tr><td><b>Đơn vị:</b> ' + (demoCustomer.companyName || '') + '</td><td><b>MST:</b> ' + (demoCustomer.taxCode || '') + '</td></tr>'
      + '<tr><td><b>Loại mẫu:</b> ' + invMeta.label + '</td><td><b>Khổ giấy:</b> ' + paper.label + '</td></tr>'
      + '<tr><td><b>Tên tệp XSLT:</b> ' + (state.templateName || '') + '.xslt</td><td><b>Ngày lập duyệt mẫu:</b> ' + new Date().toLocaleDateString('vi-VN') + '</td></tr>'
      + '</table>'
      + '<div class="pack-sign-cols">'
      + '<div><b>ĐẠI DIỆN KINH DOANH / KỸ THUẬT VNPT</b><br/><i>(Ký, ghi rõ họ tên)</i><div style="height:70px;"></div></div>'
      + '<div><b>ĐẠI DIỆN KHÁCH HÀNG DUYỆT MẪU</b><br/><i>(Ký, đóng dấu &amp; ghi rõ họ tên)</i><div style="height:70px;"></div></div>'
      + '</div></div>';

    var win = window.open('', '_blank');
    if (!win) { alert('Trình duyệt đang chặn cửa sổ bật lên (popup). Hãy cho phép mở cửa sổ in để xuất Bộ duyệt mẫu!'); return; }
    win.document.write('<!DOCTYPE html><html><head><meta charset="utf-8" />'
      + '<title>Bộ duyệt mẫu — ' + (state.templateName || 'VNPT') + '</title>'
      + styleBlock
      + '<style>'
      + 'body { width: ' + paper.widthPx + 'px !important; margin: 0 auto !important; background: #fff !important; }'
      + '.pack-page { page-break-after: always; break-after: page; padding-top: 4px; }'
      + '.pack-caption { font-family: Arial, sans-serif; font-size: 11px; font-weight: bold; color: #1e40af; background: #eff6ff; border: 1px solid #bfdbfe; padding: 4px 10px; margin-bottom: 6px; border-radius: 4px; }'
      + '.pack-signoff { font-family: "Times New Roman", serif; border: 1.5px solid #1e3a5f; padding: 14px 18px; margin-top: 12px; page-break-inside: avoid; }'
      + '.pack-signoff h3 { text-align: center; margin: 0 0 10px 0; font-size: 14pt; color: #0d47a1; }'
      + '.pack-info-tbl { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 11pt; }'
      + '.pack-info-tbl td { border: 1px solid #cbd5e1; padding: 6px 8px; width: 50%; }'
      + '.pack-sign-cols { display: flex; justify-content: space-between; text-align: center; font-size: 11pt; margin-top: 10px; }'
      + '.pack-sign-cols > div { width: 46%; }'
      + '</style></head><body>'
      + parts.join('')
      + signOffHtml
      + '<script>window.onload = function() { setTimeout(function() { window.print(); }, 500); };<\/script>'
      + '</body></html>');
    win.document.close();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initStaticOptions();
    updateSavedCountBadge();
    syncUiFromState();
    bindEvents();
    applyZoom();
    renderNow();
  });
})(window.VNPTStudio);
