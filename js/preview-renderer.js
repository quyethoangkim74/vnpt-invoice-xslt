// Bộ dựng HTML xem trước thuần JavaScript (khớp 100% CSS, XSLT v2, K80, PXK, NĐ 70/2025)
window.VNPTStudio = window.VNPTStudio || {};

(function (ns) {
  function escHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function findChild(parent, localName) {
    if (!parent || !parent.childNodes) return null;
    for (var i = 0; i < parent.childNodes.length; i++) {
      var n = parent.childNodes[i];
      if (n.nodeType === 1 && (n.localName === localName || n.nodeName === localName)) return n;
    }
    return null;
  }

  function findChildren(parent, localName) {
    var list = [];
    if (!parent || !parent.childNodes) return list;
    for (var i = 0; i < parent.childNodes.length; i++) {
      var n = parent.childNodes[i];
      if (n.nodeType === 1 && (n.localName === localName || n.nodeName === localName)) list.push(n);
    }
    return list;
  }

  function findPath(root, pathStr) {
    var parts = pathStr.split('/');
    var cur = root;
    for (var i = 0; i < parts.length; i++) {
      if (!cur) return null;
      cur = findChild(cur, parts[i]);
    }
    return cur;
  }

  function getText(root, pathStr) {
    var el = pathStr ? findPath(root, pathStr) : root;
    return el ? (el.textContent || '').trim() : '';
  }

  function getDeepText(root, localName) {
    if (!root) return '';
    var all = root.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) {
      if (all[i].localName === localName || all[i].nodeName === localName) {
        return (all[i].textContent || '').trim();
      }
    }
    return '';
  }

  function getTTKhac(node, fieldName) {
    var ttk = findChild(node, 'TTKhac');
    if (!ttk) return null;
    var items = findChildren(ttk, 'TTin');
    for (var i = 0; i < items.length; i++) {
      if (getText(items[i], 'TTruong') === fieldName) return getText(items[i], 'DLieu');
    }
    return null;
  }

  function fmtNum(val, maxDec) {
    if (val === null || val === undefined || val === '') return '';
    var cleaned = String(val).trim().replace(',', '.');
    var num = Number(cleaned);
    if (isNaN(num)) return '';
    var fixed = maxDec > 0 ? num.toFixed(maxDec) : Math.round(num).toString();
    if (maxDec > 0 && fixed.indexOf('.') >= 0) fixed = fixed.replace(/\.?0+$/, '');
    var parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return parts.length > 1 ? (parts[0] + ',' + parts[1]) : parts[0];
  }

  function splitSemicolon(str) {
    if (!str) return '';
    return str.split(';').map(escHtml).join('<br />');
  }

  function padZero(str, len) {
    var s = String(str || '');
    while (s.length < len) s = '0' + s;
    return s;
  }

  function fmtSignDate(dt) {
    if (!dt) return '';
    if (dt.indexOf('T') >= 0) {
      var idx = dt.indexOf('T');
      var datePart = dt.substring(0, idx);
      var timePart = dt.substring(idx + 1);
      return datePart.substring(8, 10) + '/' + datePart.substring(5, 7) + '/' + datePart.substring(0, 4) + (timePart ? (' ' + timePart) : '');
    }
    if (dt.charAt(4) === '-' && dt.charAt(7) === '-') {
      return dt.substring(8, 10) + '/' + dt.substring(5, 7) + '/' + dt.substring(0, 4) + dt.substring(10);
    }
    return dt;
  }

  function mapPaymentMethod(code) {
    if (!code) return '&nbsp;';
    if (code === '1' || code === 'TM') return 'Thanh toán tiền mặt';
    if (code === '2' || code === 'CK') return 'Thanh toán chuyển khoản';
    if (code === '3' || code === 'TM, CK') return 'Thanh toán tiền mặt hoặc Chuyển khoản';
    if (code === '4') return 'Hình thức DTCN';
    if (code === '5') return 'Không tính tiền';
    if (code === 'HDDT') return 'Hình thức HDDT';
    if (code === 'TTD') return 'Thanh toán thẻ tín dụng';
    if (code === 'BT') return 'Thanh toán bù trừ';
    if (code === '9') return 'Hình thức khác';
    return escHtml(code);
  }

  function extractFromCompiledXslt(xsltStr) {
    var styleMatch = xsltStr.match(/<style[^>]*>[\s\S]*?<\/style>/i);
    var cdataMatch = xsltStr.match(/<!\[CDATA\[([\s\S]*?)\]\]>/);
    var scriptBody = cdataMatch ? cdataMatch[1] : '';
    if (scriptBody && !/^\s*<script[\s>]/i.test(scriptBody)) {
      scriptBody = '<script type="text/javascript">\n' + scriptBody + '\n</script>';
    }
    return {
      styleTag: styleMatch ? styleMatch[0] : '',
      paginationScript: scriptBody
    };
  }

  ns.renderPreviewHtml = function (rawCfg, xmlDoc, compiledXslt) {
    var cfg = Object.assign({}, ns.DEFAULT_CONFIG, rawCfg || {});
    var paper = ns.PAPER_SPECS[cfg.paperSize] || ns.PAPER_SPECS.A4_PORTRAIT;
    var invMeta = ns.INVOICE_TYPES[cfg.invoiceType] || ns.INVOICE_TYPES.GTGT_1;
    var b = !!cfg.bilingual;
    var helper = ns._compiler;
    var colInfo = helper.computeColumns(cfg, paper, invMeta);
    var lbl = helper.lbl;
    var lblBr = helper.lblBr;

    var hdon = xmlDoc.documentElement;
    if (hdon && hdon.localName !== 'HDon') hdon = findChild(xmlDoc, 'HDon') || hdon;
    var dlhdon = findChild(hdon, 'DLHDon');
    var ttchung = findChild(dlhdon, 'TTChung');
    var ndhdon = findChild(dlhdon, 'NDHDon');
    var nban = findChild(ndhdon, 'NBan');
    var nmua = findChild(ndhdon, 'NMua');
    var dshhdvu = findChild(ndhdon, 'DSHHDVu');
    var items = findChildren(dshhdvu, 'HHDVu');
    var ttoan = findChild(ndhdon, 'TToan');
    var thttltsuat = findChild(ttoan, 'THTTLTSuat');
    var ltsuatList = findChildren(thttltsuat, 'LTSuat');
    var dscks = findChild(hdon, 'DSCKS');

    var khms = getText(ttchung, 'KHMSHDon');
    var khhd = getText(ttchung, 'KHHDon');
    var serial = (khms ? khms.substring(0, 1) : '') + khhd;
    var shdon = padZero(getText(ttchung, 'SHDon'), 8);
    var nlap = getText(ttchung, 'NLap');
    var dvtte = getText(ttchung, 'DVTTe');
    var tgia = getText(ttchung, 'TGia');
    var httt = getText(ttchung, 'HTTToan');
    var tthdlqNode = findChild(ttchung, 'TTHDLQuan');
    var tthdlqText = '';
    if (tthdlqNode) {
      var gchu = getText(tthdlqNode, 'GChu');
      var shdlq = getText(tthdlqNode, 'SHDCLQuan');
      if (gchu) tthdlqText = gchu;
      else if (shdlq) {
        var tch = getText(tthdlqNode, 'TCHDon') === '1' ? 'Thay thế cho hóa đơn ' : 'Điều chỉnh cho hóa đơn ';
        tthdlqText = tch + 'Ký hiệu ' + getText(tthdlqNode, 'KHMSHDCLQuan') + getText(tthdlqNode, 'KHHDCLQuan') + ' Số ' + shdlq + ' ngày ' + getText(tthdlqNode, 'NLHDCLQuan');
      }
    }

    var sellerName = getText(nban, 'Ten');
    var sellerMst = getDeepText(nban, 'MST');
    var sellerAddr = getText(nban, 'DChi');
    var sellerPhone = getText(nban, 'SDThoai');
    var sellerFax = getText(nban, 'Fax');
    var sellerEmail = getText(nban, 'DCTDTu');
    var sellerWeb = getText(nban, 'Website');
    var sellerStk = getText(nban, 'STKNHang');
    var sellerBank = getText(nban, 'TNHang');

    var buyerFull = getText(nmua, 'HVTNMHang');
    var buyerComp = getText(nmua, 'Ten');
    var buyerMst = getText(nmua, 'MST');
    var buyerMdv = getText(nmua, 'MDVQHNSach');
    var buyerCccd = getText(nmua, 'CCCDan') || getText(nmua, 'SHChieu');
    var buyerPhone = getText(nmua, 'SDThoai');
    var buyerEmail = getText(nmua, 'DCTDTu');
    var buyerAddr = getText(nmua, 'DChi');
    var buyerStk = getText(nmua, 'STKNHang');
    var buyerBank = getText(nmua, 'TNHang');

    var mccqt = getText(hdon, 'MCCQT') || getText(dlhdon, 'MCCQT');
    var fkey = getText(hdon, 'Fkey');
    var qrUri = getText(hdon, 'QRCode');
    var invCancel = getText(hdon, 'Invcancel');
    var isDraftFlag = getText(hdon, 'isDraft') || getText(hdon, 'IsDraft');
    var invStatusFlag = getText(hdon, 'InvStatus');
    var errFlag = getText(hdon, 'Error') || getText(hdon, 'CQTError');
    var rawShdon = getText(ttchung, 'SHDon');
    var convertFlag = getText(hdon, 'convert');
    var convertDate = getText(hdon, 'ConvertDate');
    var convertBy = getText(hdon, 'ConvertBy');
    var imgNode = findChild(hdon, 'image');
    var imgText = imgNode ? (imgNode.textContent || '').trim() : '';
    var imgUri = imgNode ? (imgNode.getAttribute('URI') || '') : '';

    var nbanSigNode = findChild(dscks, 'NBan');
    var nbanHasSig = nbanSigNode && (nbanSigNode.textContent || '').trim() !== '';
    var nbanSignTime = getDeepText(nbanSigNode, 'SigningTime');
    var nmuaSigNode = findChild(dscks, 'NMua');
    var nmuaHasSig = nmuaSigNode && (nmuaSigNode.textContent || '').trim() !== '';
    var nmuaSignTime = getDeepText(nmuaSigNode, 'SigningTime');
    var cqtSigNode = findChild(dscks, 'CQT');
    var cqtHasSig = cqtSigNode && (cqtSigNode.textContent || '').trim() !== '';
    var cqtSignBy = getDeepText(cqtSigNode, 'X509SubjectName');
    var cqtSignTime = getDeepText(cqtSigNode, 'SigningTime');

    var dateHtml = '<div class="BTN-arising-date">';
    if (nlap && nlap.substring(0, 4) !== '1957') {
      dateHtml += '<span class="BTN-label">' + lbl('Ngày', 'Date', b) + '</span>'
        + '<span class="BTN-text">' + escHtml(nlap.substring(8, 10)) + '</span>'
        + '<span class="BTN-label">' + lbl('tháng', 'month', b) + '</span>'
        + '<span class="BTN-text">' + escHtml(nlap.substring(5, 7)) + '</span>'
        + '<span class="BTN-label">' + lbl('năm', 'year', b) + '</span>'
        + '<span class="BTN-text">20' + escHtml(nlap.substring(2, 4)) + '</span>';
    } else {
      dateHtml += '<span class="BTN-label">' + lbl('Ngày', 'Date', b) + '</span><span class="BTN-text BTN-empty">&nbsp;</span>'
        + '<span class="BTN-label">' + lbl('tháng', 'month', b) + '</span><span class="BTN-text BTN-empty">&nbsp;</span>'
        + '<span class="BTN-label">' + lbl('năm', 'year', b) + '</span><span class="BTN-text BTN-empty">&nbsp;</span>';
    }
    dateHtml += '</div>' + (tthdlqText ? '<div class="BTN-replace-banner">' + escHtml(tthdlqText) + '</div>' : '');

    var serialHtml = '<div class="BTN-info">'
      + '<div class="BTN-row"><span class="BTN-label">' + lbl('Ký hiệu', 'Serial', b) + ':</span><span id="BTN-SerialNo" class="BTN-text">' + escHtml(serial) + '</span></div>'
      + '<div class="BTN-row"><span class="BTN-label">' + lbl('Số', 'No', b) + ':</span><span class="BTN-text BTN-invoice-no">' + escHtml(shdon) + '</span></div>'
      + '</div>';

    var subHtml = invMeta.subTitleVi
      ? '<div class="BTN-subtitle">' + escHtml(invMeta.subTitleVi) + (b && invMeta.subTitleEn ? ' <span>' + escHtml(invMeta.subTitleEn) + '</span>' : '') + '</div>'
      : '';
    var titleHtml = '<div class="BTN-title"><span id="BTN-name">' + escHtml(invMeta.defaultTitleVi) + '</span>' + (b ? '<div class="BTN-en">' + escHtml(invMeta.defaultTitleEn) + '</div>' : '') + subHtml + '</div>';

    var decPlaces = parseInt(cfg.decimalPlaces, 10);
    if (isNaN(decPlaces)) decPlaces = 2;

    var tgTTTBSoPreview = getText(ttoan, 'TgTTTBSo');
    function buildVietQrHtmlPreview(extraClass) {
      if (!cfg.showVietQr) return '';
      var bank = String(cfg.vietQrBankId || 'vietinbank').trim().replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase() || 'vietinbank';
      var acc = String(cfg.vietQrAccountNo || '').trim().replace(/[^a-zA-Z0-9]/g, '') || String(sellerStk || '111000108013').replace(/[^a-zA-Z0-9]/g, '');
      var tpl = (cfg.vietQrTemplate === 'custom' && String(cfg.vietQrCustomTemplate || '').trim())
        ? String(cfg.vietQrCustomTemplate).trim().replace(/[^a-zA-Z0-9_-]/g, '')
        : (String(cfg.vietQrTemplate || 'compact2').replace(/[^a-zA-Z0-9_-]/g, '') || 'compact2');
      var prefix = encodeURIComponent(cfg.vietQrAddInfoPrefix !== undefined ? String(cfg.vietQrAddInfoPrefix) : 'HD So ');
      var accNameClean = ns.stripVietnamese ? ns.stripVietnamese(cfg.vietQrAccountName || '').toUpperCase() : String(cfg.vietQrAccountName || '').trim();
      var accNameParam = accNameClean ? ('&accountName=' + encodeURIComponent(accNameClean)) : '';
      var url = 'https://api.vietqr.io/image/' + bank + '-' + acc + '-' + tpl + '.jpg'
        + '?amount=' + encodeURIComponent(tgTTTBSoPreview || '0')
        + '&addInfo=' + prefix + encodeURIComponent(rawShdon || '0') + '%20KH%20' + encodeURIComponent(khhd || '')
        + accNameParam;
      var fallbackUri = helper.buildVietQrFallbackSvg ? helper.buildVietQrFallbackSvg(bank, acc) : '';
      var h = paper.isThermal
        ? Math.min(115, Math.max(70, parseInt(cfg.vietQrHeightPx, 10) || 100))
        : Math.max(65, Math.min(165, parseInt(cfg.vietQrHeightPx, 10) || 115));
      return '<div class="BTN-qrcode' + (extraClass ? (' ' + extraClass) : '') + '"><img class="BTN-vietqr-img" style="height:' + h + 'px;width:auto;display:block;margin:0 auto;" src="' + escHtml(url) + '" onerror="this.onerror=null;this.src=\'' + fallbackUri + '\';" alt="VietQR" /></div>';
    }

    function renderFieldRowsPreview(rows, snippetFn) {
      var out = '';
      for (var ri = 0; ri < rows.length; ri++) {
        var row = rows[ri];
        if (row.length === 1) {
          var s = snippetFn(row[0].id);
          if (!s || !s.visible) continue;
          out += '<div class="BTN-row">' + s.html + '</div>';
        } else {
          var sL = snippetFn(row[0].id);
          var sR = snippetFn(row[1].id);
          if ((!sL || !sL.visible) && (!sR || !sR.visible)) continue;
          var leftW = (row[1].id === 'bank' || row[1].id === 'address') ? '46%' : ((row[0].id === 'address' || row[0].id === 'company') ? '56%' : '50%');
          var rightW = (100 - parseInt(leftW, 10)) + '%';
          out += '<table class="BTN-meta-pair" cellpadding="0" cellspacing="0"><tr>'
            + '<td class="BTN-pair-cell BTN-pair-left" style="width:' + leftW + ';">' + (sL && sL.visible ? sL.html : '&nbsp;') + '</td>'
            + '<td class="BTN-pair-cell BTN-pair-right" style="width:' + rightW + ';">' + (sR && sR.visible ? sR.html : '&nbsp;') + '</td>'
            + '</tr></table>';
        }
      }
      return out;
    }

    var layoutFields = ns.normalizeLayoutFields(cfg);
    var bannerHtml = (!paper.isThermal && cfg.headerBannerBase64)
      ? '<div class="BTN-header-banner"><img src="' + cfg.headerBannerBase64 + '" style="max-height:' + Math.max(36, Math.min(180, parseInt(cfg.headerBannerHeightPx, 10) || 72)) + 'px;" alt="" /></div>'
      : '';
    var hasHeaderVietQr = !paper.isThermal && !!cfg.showVietQr && cfg.vietQrPosition === 'header_right';
    var headerVietQrHtml = hasHeaderVietQr ? buildVietQrHtmlPreview('BTN-qrcode-header') : '';

    function fmtIsoDateVi(iso) {
      if (!iso || iso.substring(0, 4) === '1957' || iso.length < 10) {
        return 'ngày ...... tháng ...... năm ......';
      }
      return 'ngày <b>' + escHtml(iso.substring(8, 10)) + '</b> tháng <b>' + escHtml(iso.substring(5, 7)) + '</b> năm <b>20' + escHtml(iso.substring(2, 4)) + '</b>';
    }

    var headerHtml = '';
    if (paper.isThermal) {
      headerHtml = '<div class="BTN-header BTN-header-k80">'
        + (cfg.showLogo ? '<div id="BTN-logo" class="BTN-logo BTN-logo-center">&nbsp;</div>' : '')
        + '<div id="BTN-ComName" class="BTN-company">' + escHtml(sellerName) + '</div>'
        + '<div class="BTN-k80-meta">MST: <b id="BTN-ComTaxCode">' + escHtml(sellerMst) + '</b>' + (sellerPhone ? ' | ĐT: ' + escHtml(sellerPhone) : '') + '</div>'
        + '<div class="BTN-k80-meta">' + escHtml(sellerAddr) + '</div>'
        + '<div class="BTN-k80-divider">&nbsp;</div>'
        + titleHtml + dateHtml
        + '<div class="BTN-k80-serial">Ký hiệu: <b id="BTN-SerialNo">' + escHtml(serial) + '</b> — Số: <b class="BTN-invoice-no">' + escHtml(shdon) + '</b></div>'
        + '</div>';
    } else {
      var sellerRowsHtml = '';
      if (invMeta.isTsc) {
        var sellerMdv = getDeepText(nban, 'MDVQHNSach');
        var sellerCode = sellerMst || sellerMdv || '';
        var sqdinh = getDeepText(nban, 'SQDinh');
        var nqdinh = getText(nban, 'NQDinh');
        var cqbh = getDeepText(nban, 'CQBHQDinh');
        var htban = getDeepText(nban, 'HTBan');
        sellerRowsHtml = ''
          + '<div class="BTN-row"><span class="BTN-label">' + lbl('Đơn vị bán tài sản nhà nước', 'Public asset seller', b) + ':</span> <span id="BTN-ComName" class="BTN-text BTN-company" style="font-size:108%;">' + escHtml(sellerName) + '</span></div>'
          + '<table class="BTN-meta-pair" cellpadding="0" cellspacing="0"><tr>'
          + '<td class="BTN-pair-cell BTN-pair-left" style="width:54%;"><span class="BTN-label">' + lbl('MST/MSĐVCQHVNS', 'Tax/Budget code', b) + ':</span> <span id="BTN-ComTaxCode" class="BTN-text BTN-tax-code">' + (sellerCode ? escHtml(sellerCode) : '&nbsp;') + '</span></td>'
          + '<td class="BTN-pair-cell BTN-pair-right" style="width:46%;"><span class="BTN-label">' + lbl('Điện thoại', 'Tel', b) + ':</span> <span id="BTN-ComPhone" class="BTN-text">' + (sellerPhone ? escHtml(sellerPhone) : '&nbsp;') + '</span></td>'
          + '</tr></table>'
          + '<div class="BTN-row"><span class="BTN-label">' + lbl('Địa chỉ', 'Address', b) + ':</span> <span id="BTN-ComAddress" class="BTN-text">' + escHtml(sellerAddr) + '</span></div>'
          + '<table class="BTN-meta-pair" cellpadding="0" cellspacing="0"><tr>'
          + '<td class="BTN-pair-cell BTN-pair-left" style="width:46%;"><span class="BTN-label">' + lbl('Số tài khoản', 'Account No', b) + ':</span> <span class="BTN-text">' + (sellerStk ? escHtml(sellerStk) : '&nbsp;') + '</span></td>'
          + '<td class="BTN-pair-cell BTN-pair-right" style="width:54%;"><span class="BTN-label">' + lbl('Ngân hàng', 'Bank', b) + ':</span> <span class="BTN-text">' + (sellerBank ? escHtml(sellerBank) : '&nbsp;') + '</span></td>'
          + '</tr></table>'
          + '<div class="BTN-row"><span class="BTN-label">' + lbl('Bán theo Quyết định số', 'Decision No', b) + ':</span> <span class="BTN-text"><b>' + (sqdinh ? escHtml(sqdinh) : '.........') + '</b> ' + fmtIsoDateVi(nqdinh) + ' của <b>' + (cqbh ? escHtml(cqbh) : '..................') + '</b></span></div>'
          + '<div class="BTN-row"><span class="BTN-label">' + lbl('Hình thức bán', 'Sale method', b) + ':</span> <span class="BTN-text">' + (htban ? escHtml(htban) : '&nbsp;') + '</span></div>';
      } else {
        function sellerSnippet(id) {
          if (id === 'company') return { visible: true, html: '<div id="BTN-ComName" class="BTN-text BTN-company">' + escHtml(sellerName) + '</div>' };
          if (id === 'mst') return { visible: true, html: '<span class="BTN-label">' + lbl('Mã số thuế', 'Tax code', b) + ':</span> <span id="BTN-ComTaxCode" class="BTN-text BTN-tax-code">' + escHtml(sellerMst) + '</span>' };
          if (id === 'address') return { visible: true, html: '<span class="BTN-label">' + lbl('Địa chỉ', 'Address', b) + ':</span> <span id="BTN-ComAddress" class="BTN-text">' + escHtml(sellerAddr) + '</span>' };
          if (id === 'phone') return { visible: true, html: '<span class="BTN-label">' + lbl('Điện thoại', 'Tel', b) + ':</span> <span id="BTN-ComPhone" class="BTN-text">' + (sellerPhone ? escHtml(sellerPhone) : '&nbsp;') + '</span>' };
          if (id === 'fax') return { visible: !!sellerFax, html: '<span class="BTN-label">Fax:</span> <span id="BTN-ComFax" class="BTN-text">' + escHtml(sellerFax) + '</span>' };
          if (id === 'email') return { visible: !!sellerEmail, html: '<span class="BTN-label">Email:</span> <span class="BTN-text">' + escHtml(sellerEmail) + '</span>' };
          if (id === 'website') return { visible: !!sellerWeb, html: '<span class="BTN-label">Website:</span> <span class="BTN-text">' + escHtml(sellerWeb) + '</span>' };
          if (id === 'bank') return { visible: !!sellerStk, html: '<span class="BTN-label">' + lbl('Số tài khoản', 'Account No', b) + ':</span> <span class="BTN-text">' + escHtml(sellerStk) + (sellerBank ? ' - ' + escHtml(sellerBank) : '') + '</span>' };
          return null;
        }
        var sellerRows = ns.groupFieldsIntoRows(layoutFields.sellerFields, true, false);
        sellerRowsHtml = renderFieldRowsPreview(sellerRows, sellerSnippet);
      }

      if (cfg.headerLayout === 'compact_one_tier') {
        headerHtml = '<div class="BTN-header BTN-header-compact">'
          + bannerHtml
          + '<div class="BTN-ID-font-color BTN-header-bottom BTN-compact-top">'
          + (cfg.showLogo ? '<div id="BTN-logo" class="BTN-logo BTN-logo-compact">&nbsp;</div>' : '<div class="BTN-logo-spacer">&nbsp;</div>')
          + '<div class="BTN-heading BTN-heading-compact">' + titleHtml + dateHtml + '</div>'
          + serialHtml
          + '</div>'
          + '<div class="BTN-header-top BTN-compact-seller">' + headerVietQrHtml + '<div class="BTN-seller ' + (hasHeaderVietQr ? 'BTN-seller-with-qr' : 'BTN-seller-full') + '">' + sellerRowsHtml + '</div></div>'
          + '</div>';
      } else if (cfg.headerLayout === 'centered') {
        headerHtml = '<div class="BTN-header BTN-header-centered">'
          + bannerHtml
          + '<div class="BTN-header-top BTN-centered-top">'
          + (cfg.showLogo ? '<div id="BTN-logo" class="BTN-logo BTN-logo-center">&nbsp;</div>' : '')
          + headerVietQrHtml
          + '<div class="BTN-seller BTN-seller-center">' + sellerRowsHtml + '</div></div>'
          + '<div class="BTN-ID-font-color BTN-header-bottom"><div class="BTN-heading">' + titleHtml + dateHtml + '</div>' + serialHtml + '</div>'
          + '</div>';
      } else {
        var sellerClass = cfg.showLogo
          ? (hasHeaderVietQr ? 'BTN-seller BTN-seller-mid-qr' : (cfg.logoPosition === 'right' ? 'BTN-seller BTN-seller-left' : 'BTN-seller'))
          : (hasHeaderVietQr ? 'BTN-seller BTN-seller-with-qr' : 'BTN-seller BTN-seller-full');
        var logoClass = (cfg.logoPosition === 'right' && !hasHeaderVietQr) ? 'BTN-logo BTN-logo-right' : 'BTN-logo';
        headerHtml = '<div class="BTN-header">'
          + bannerHtml
          + '<div class="BTN-header-top">'
          + (cfg.showLogo ? '<div id="BTN-logo" class="' + logoClass + '">&nbsp;</div>' : '')
          + headerVietQrHtml
          + '<div class="' + sellerClass + '">' + sellerRowsHtml + '</div>'
          + '</div>'
          + '<div class="BTN-ID-font-color BTN-header-bottom"><div class="BTN-heading">' + titleHtml + dateHtml + '</div>' + serialHtml + '</div>'
          + '</div>';
      }
    }

    // Buyer / PXK section
    var buyerHtml = '<div class="BTN-ID-font-color BTN-buyer">';
    if (invMeta.isPxk) {
      if (invMeta.pxkKind === 'vcnb') {
        buyerHtml += '<div class="BTN-row"><div class="BTN-label">' + lbl('Căn cứ lệnh điều động', 'Transfer order', b) + ':</div><div class="BTN-text">' + escHtml(getText(nban, 'LDDNBo')) + '</div></div>';
        buyerHtml += '<div class="BTN-row"><div class="BTN-label">' + lbl('Họ và tên người vận chuyển', 'Carrier', b) + ':</div><div class="BTN-text">' + escHtml(getText(nban, 'TNVChuyen')) + '</div></div>';
        buyerHtml += '<div class="BTN-row"><div class="BTN-label">' + lbl('Phương tiện vận chuyển', 'Vehicle', b) + ':</div><div class="BTN-text">' + escHtml(getText(nban, 'PTVChuyen')) + '</div></div>';
        buyerHtml += '<div class="BTN-row"><div class="BTN-label">' + lbl('Xuất tại kho', 'Export warehouse', b) + ':</div><div class="BTN-text">' + escHtml(getText(nban, 'DChiKXuat')) + '</div></div>';
        buyerHtml += '<div class="BTN-row"><div class="BTN-label">' + lbl('Nhập tại kho', 'Import warehouse', b) + ':</div><div class="BTN-text">' + escHtml(getText(nban, 'DChiKNhap')) + '</div></div>';
      } else {
        var hdNgay = getText(nban, 'HDKTNgay');
        buyerHtml += '<div class="BTN-row"><div class="BTN-label">' + lbl('Hợp đồng kinh tế số', 'Contract No', b) + ':</div><div class="BTN-text">' + escHtml(getText(nban, 'HDKTSo')) + (hdNgay ? ' ngày ' + escHtml(hdNgay) : '') + '</div></div>';
        buyerHtml += '<div class="BTN-row"><div class="BTN-label">' + lbl('Đơn vị nhận đại lý', 'Agent company', b) + ':</div><div class="BTN-text">' + escHtml(buyerComp) + '</div></div>';
        buyerHtml += '<div class="BTN-row"><div class="BTN-label">' + lbl('Mã số thuế đại lý', 'Tax code', b) + ':</div><div class="BTN-text">' + escHtml(buyerMst) + '</div></div>';
        var ptv = getText(nban, 'PTVChuyen');
        buyerHtml += '<div class="BTN-row"><div class="BTN-label">' + lbl('Họ tên người vận chuyển', 'Carrier', b) + ':</div><div class="BTN-text">' + escHtml(getText(nban, 'TNVChuyen')) + (ptv ? ' — ' + lbl('Phương tiện', 'Vehicle', b) + ': ' + escHtml(ptv) : '') + '</div></div>';
        buyerHtml += '<div class="BTN-row"><div class="BTN-label">' + lbl('Xuất tại kho', 'Export warehouse', b) + ':</div><div class="BTN-text">' + escHtml(getText(nban, 'DChiKXuat')) + '</div></div>';
        buyerHtml += '<div class="BTN-row"><div class="BTN-label">' + lbl('Nhập tại kho đại lý', 'Agent warehouse', b) + ':</div><div class="BTN-text">' + escHtml(getText(nban, 'DChiKNhap')) + '</div></div>';
      }
    } else if (invMeta.isTsc) {
      var buyerCodeTsc = buyerMst || buyerMdv || '';
      var ddvch = getDeepText(nmua, 'DDVCHDen');
      var tgTu = getText(nmua, 'TGVCHDTu');
      var tgDen = getText(nmua, 'TGVCHDDen');
      buyerHtml += '<table class="BTN-meta-pair" cellpadding="0" cellspacing="0"><tr>'
        + '<td class="BTN-pair-cell BTN-pair-left" style="width:54%;"><span class="BTN-label">' + lbl('Người mua tài sản nhà nước', 'Asset buyer', b) + ':</span> <span class="BTN-text" style="font-weight:bold;text-transform:uppercase;">' + (buyerFull ? escHtml(buyerFull) : '&nbsp;') + '</span></td>'
        + '<td class="BTN-pair-cell BTN-pair-right" style="width:46%;"><span class="BTN-label">' + lbl('MST/MSĐVCQHVNS', 'Tax/Budget code', b) + ':</span> <span class="BTN-text BTN-buyer-mst">' + (buyerCodeTsc ? escHtml(buyerCodeTsc) : '&nbsp;') + '</span></td>'
        + '</tr></table>';
      buyerHtml += '<div class="BTN-row"><span class="BTN-label">' + lbl('Đơn vị', 'Organization', b) + ':</span> <span class="BTN-text BTN-buyer-company">' + (buyerComp ? escHtml(buyerComp) : '&nbsp;') + '</span></div>';
      buyerHtml += '<div class="BTN-row"><span class="BTN-label">' + lbl('Địa chỉ', 'Address', b) + ':</span> <span class="BTN-text">' + (buyerAddr ? escHtml(buyerAddr) : '&nbsp;') + '</span></div>';
      buyerHtml += '<table class="BTN-meta-pair" cellpadding="0" cellspacing="0"><tr>'
        + '<td class="BTN-pair-cell BTN-pair-left" style="width:46%;"><span class="BTN-label">' + lbl('Số tài khoản', 'Account No', b) + ':</span> <span class="BTN-text">' + (buyerStk ? escHtml(buyerStk) : '&nbsp;') + '</span></td>'
        + '<td class="BTN-pair-cell BTN-pair-right" style="width:54%;"><span class="BTN-label">' + lbl('Ngân hàng', 'Bank', b) + ':</span> <span class="BTN-text">' + (buyerBank ? escHtml(buyerBank) : '&nbsp;') + '</span></td>'
        + '</tr></table>';
      buyerHtml += '<div class="BTN-row"><span class="BTN-label">' + lbl('Hình thức thanh toán', 'Payment method', b) + ':</span> <span class="BTN-text">' + mapPaymentMethod(httt) + '</span></div>';
      buyerHtml += '<div class="BTN-row"><span class="BTN-label">' + lbl('Địa điểm vận chuyển hàng đến (*)', 'Delivery destination (*)', b) + ':</span> <span class="BTN-text">' + (ddvch ? escHtml(ddvch) : '&nbsp;') + '</span></div>';
      buyerHtml += '<div class="BTN-row"><span class="BTN-label">' + lbl('Thời gian vận chuyển (*)', 'Transport period (*)', b) + ':</span> <span class="BTN-text">Từ ' + fmtIsoDateVi(tgTu) + ' đến ' + fmtIsoDateVi(tgDen) + '</span></div>';
    } else {
      function buyerSnippet(id) {
        if (id === 'buyerName') return { visible: true, html: '<span class="BTN-label">' + lbl('Họ tên người mua hàng', 'Buyer', b) + ':</span> <span class="BTN-text">' + (buyerFull ? escHtml(buyerFull) : '&nbsp;') + '</span>' };
        if (id === 'company') return { visible: true, html: '<span class="BTN-label">' + lbl('Tên đơn vị', 'Company', b) + ':</span> <span class="BTN-text BTN-buyer-company">' + (buyerComp ? escHtml(buyerComp) : '&nbsp;') + '</span>' };
        if (id === 'mst') return { visible: true, html: '<span class="BTN-label">' + lbl('Mã số thuế', 'Tax code', b) + ':</span> <span class="BTN-text BTN-buyer-mst">' + (buyerMst ? escHtml(buyerMst) : '&nbsp;') + '</span>' };
        if (id === 'budgetCode') {
          var mdvVal = buyerMdv || getTTKhac(nmua, 'MDVQHNSach') || '';
          return { visible: true, html: '<span class="BTN-label">' + lbl('Mã đơn vị quan hệ ngân sách', 'Budget relation code', b) + ':</span> <span class="BTN-text">' + (mdvVal ? escHtml(mdvVal) : '&nbsp;') + '</span>' };
        }
        if (id === 'cccd') {
          if (paper.isThermal) return null;
          return { visible: true, html: '<span class="BTN-label">' + lbl('Căn cước công dân / Hộ chiếu', 'Citizen ID / Passport', b) + ':</span> <span class="BTN-text">' + (buyerCccd ? escHtml(buyerCccd) : '&nbsp;') + '</span>' };
        }
        if (id === 'address') return { visible: true, html: '<span class="BTN-label">' + lbl('Địa chỉ', 'Address', b) + ':</span> <span class="BTN-text">' + (buyerAddr ? escHtml(buyerAddr) : '&nbsp;') + '</span>' };
        if (id === 'phone') {
          if (paper.isThermal) return null;
          return { visible: !!buyerPhone, html: '<span class="BTN-label">' + lbl('Điện thoại', 'Tel', b) + ':</span> <span class="BTN-text">' + escHtml(buyerPhone) + '</span>' };
        }
        if (id === 'email') {
          if (paper.isThermal) return null;
          return { visible: !!buyerEmail, html: '<span class="BTN-label">Email:</span> <span class="BTN-text">' + escHtml(buyerEmail) + '</span>' };
        }
        if (id === 'payment') return { visible: true, html: '<span class="BTN-label">' + lbl('Hình thức thanh toán', 'Payment method', b) + ':</span> <span class="BTN-text">' + mapPaymentMethod(httt) + '</span>' };
        if (id === 'bank') {
          if (paper.isThermal) return null;
          return { visible: true, html: '<span class="BTN-label">' + lbl('Số tài khoản', 'Account No', b) + ':</span> <span class="BTN-text">' + (buyerStk ? escHtml(buyerStk) + (buyerBank ? ' tại ' + escHtml(buyerBank) : '') : '&nbsp;') + '</span>' };
        }
        if (id === 'custom1' || id === 'custom2') {
          var is1 = id === 'custom1';
          var tag = String(is1 ? cfg.buyerCustom1Tag : cfg.buyerCustom2Tag || '').trim() || (is1 ? 'SoHopDong' : 'MaKH');
          var lblVi = (is1 ? cfg.buyerCustom1LabelVi : cfg.buyerCustom2LabelVi) || (is1 ? 'Số hợp đồng' : 'Mã khách hàng');
          var lblEn = (is1 ? cfg.buyerCustom1LabelEn : cfg.buyerCustom2LabelEn) || '';
          var cVal = getTTKhac(nmua, tag) || getTTKhac(ttchung, tag) || '';
          return { visible: true, html: '<span class="BTN-label">' + lbl(lblVi, lblEn, b) + ':</span> <span class="BTN-text">' + (cVal ? escHtml(cVal) : '&nbsp;') + '</span>' };
        }
        return null;
      }
      var buyerGrouped = ns.groupFieldsIntoRows(layoutFields.buyerFields, false, !!paper.isThermal);
      buyerHtml += renderFieldRowsPreview(buyerGrouped, buyerSnippet);

      if (dvtte && dvtte !== 'VND') {
        buyerHtml += '<div class="BTN-row BTN-currency-row"><span class="BTN-label">' + lbl('Đơn vị tiền tệ', 'Currency', b) + ':</span> <span class="BTN-text" style="font-weight:bold;padding-right:18px;">' + escHtml(dvtte) + '</span>'
          + (tgia && Number(tgia) !== 1 ? '<span class="BTN-label">' + lbl('Tỷ giá', 'Exchange rate', b) + ':</span> <span class="BTN-text" style="font-weight:bold;">' + escHtml(fmtNum(tgia, 2)) + ' VND/' + escHtml(dvtte) + '</span>' : '')
          + '</div>';
      }
    }
    buyerHtml += '</div>';

    // Bảng hàng hóa
    var itemColgroup = '<colgroup>';
    var titleTds = '';
    var indexTds = '';
    var pctSum = 0;
    for (var i = 0; i < colInfo.cols.length; i++) {
      var col = colInfo.cols[i];
      var pct = (i === colInfo.cols.length - 1) ? (100 - pctSum).toFixed(3) : (col.w * 100 / colInfo.innerWidth).toFixed(3);
      pctSum += parseFloat(pct);
      itemColgroup += '<col style="width:' + pct + '%;" />';
      titleTds += '<td' + (col.key === 'stt' ? ' class="BTN-col-stt"' : '') + '><div>' + lblBr(col.vi, col.en, b) + '</div></td>';
      indexTds += '<td><div>' + escHtml(col.idx) + '</div></td>';
    }
    itemColgroup += '</colgroup>';

    var rowsHtml = '';
    var autoSttCounter = 0;
    for (var r = 0; r < items.length; r++) {
      var it = items[r];
      var tchat = Number(getText(it, 'TChat')) || 1;
      var mhh = getText(it, 'MHHDVu');
      var thh = getText(it, 'THHDVu');
      var dvt = getText(it, 'DVTinh');
      var sluong = getText(it, 'SLuong');
      var dgia = getText(it, 'DGia');
      var stck = getText(it, 'STCKhau');
      var thtien = getText(it, 'ThTien');
      var tsuat = getText(it, 'TSuat');
      var remark = getTTKhac(it, 'Remark');
      var vatAmt = getTTKhac(it, 'VATAmount');
      var postAmt = getTTKhac(it, 'Amount');

      var countsForStt = (tchat !== 4) && ((thtien !== '' && Number(thtien) !== 0) || tchat === 2) && (remark !== '.');
      if (countsForStt) autoSttCounter++;

      var rowCls = tchat === 4 ? 'BTN-line BTN-row-note' : (tchat === 3 ? 'BTN-line BTN-row-disc' : 'BTN-line');
      rowsHtml += '<tr class="' + rowCls + '">';
      for (var c = 0; c < colInfo.cols.length; c++) {
        var k = colInfo.cols[c].key;
        if (k === 'stt') {
          var sttVal = '&nbsp;';
          if (countsForStt) {
            if (remark) sttVal = escHtml(remark);
            else sttVal = String(autoSttCounter);
          }
          rowsHtml += '<td class="BTN-text-center"><div>' + sttVal + '</div></td>';
        } else if (k === 'code') {
          rowsHtml += '<td class="BTN-text-center"><div>' + (tchat !== 4 && mhh ? escHtml(mhh) : '&nbsp;') + '</div></td>';
        } else if (k === 'name') {
          rowsHtml += '<td class="BTN-prod-name"><div>' + splitSemicolon(thh) + '</div></td>';
        } else if (k === 'custom1' || k === 'custom2') {
          var cTagVal = tchat === 4 ? '' : (getTTKhac(it, colInfo.cols[c].tag) || '');
          rowsHtml += '<td class="BTN-text-center"><div>' + (cTagVal ? escHtml(cTagVal) : '&nbsp;') + '</div></td>';
        } else if (k === 'unit') {
          rowsHtml += '<td class="BTN-text-center"><div>' + (tchat !== 4 && dvt && dvt !== '0' ? escHtml(dvt) : '&nbsp;') + '</div></td>';
        } else if (k === 'qty') {
          rowsHtml += '<td class="BTN-text-center"><div>' + (tchat !== 4 && sluong && Number(sluong.replace(',', '.')) !== 0 ? escHtml(fmtNum(sluong, decPlaces)) : '&nbsp;') + '</div></td>';
        } else if (k === 'price') {
          rowsHtml += '<td class="BTN-text-right"><div>' + (tchat !== 4 && dgia && Number(dgia.replace(',', '.')) !== 0 ? escHtml(fmtNum(dgia, decPlaces)) : '&nbsp;') + '</div></td>';
        } else if (k === 'disc') {
          rowsHtml += '<td class="BTN-text-right"><div>' + (tchat !== 4 && stck && Number(stck.replace(',', '.')) !== 0 ? escHtml(fmtNum(stck, 2)) : '&nbsp;') + '</div></td>';
        } else if (k === 'preTax') {
          rowsHtml += '<td class="BTN-text-right"><div>' + (tchat !== 4 && thtien && Number(thtien.replace(',', '.')) !== 0 ? escHtml(fmtNum(thtien, 2)) : '&nbsp;') + '</div></td>';
        } else if (k === 'vatRate') {
          var vr = (tchat === 4 || !tsuat) ? '&nbsp;' : ((tsuat === '-1' || tsuat === '-2') ? 'x' : escHtml(tsuat));
          rowsHtml += '<td class="BTN-text-right"><div>' + vr + '</div></td>';
        } else if (k === 'vatAmt') {
          var va = tchat === 4 ? '&nbsp;' : '0';
          if (tchat !== 4 && vatAmt !== null) {
            if (vatAmt === '') va = '&nbsp;';
            else if (Number(vatAmt.replace(',', '.')) === 0) va = '0';
            else va = escHtml(fmtNum(vatAmt, 2));
          }
          rowsHtml += '<td class="BTN-text-right"><div>' + va + '</div></td>';
        } else if (k === 'postTax') {
          var pa = '&nbsp;';
          if (tchat !== 4 && postAmt && Number(postAmt.replace(',', '.')) !== 0) pa = escHtml(fmtNum(postAmt, 2));
          rowsHtml += '<td class="BTN-text-right"><div>' + pa + '</div></td>';
        }
      }
      rowsHtml += '</tr>';
    }

    // Bảng tổng hợp
    var tgTCThue = getText(ttoan, 'TgTCThue');
    var tgTThue = getText(ttoan, 'TgTThue');
    var ttck = getText(ttoan, 'TTCKTMai');
    var tgTTTBSo = getText(ttoan, 'TgTTTBSo');
    var tgTTTBChu = getText(ttoan, 'TgTTTBChu');
    var amtWordsHtml = '<span class="BTN-label">' + lbl('Số tiền viết bằng chữ', 'Amount in words', b) + ':</span><span class="BTN-text">' + escHtml(tgTTTBChu) + '</span>';

    var summaryColgroup = '';
    var summaryRows = '';
    if (invMeta.isMultiVat && !paper.isThermal) {
      var g1 = 0, g2 = 0, g3 = 0, g4 = 0;
      for (var m = 0; m < colInfo.cols.length; m++) {
        var ck = colInfo.cols[m].key;
        if (ck === 'stt' || ck === 'code' || ck === 'name' || ck === 'custom1' || ck === 'custom2') g1 += colInfo.cols[m].w;
        else if (ck === 'unit' || ck === 'qty' || ck === 'price' || ck === 'disc') g2 += colInfo.cols[m].w;
        else if (ck === 'preTax' || ck === 'vatRate') g3 += colInfo.cols[m].w;
        else g4 += colInfo.cols[m].w;
      }
      var tw = g1 + g2 + g3 + g4;
      var p1 = (g1 * 100 / tw).toFixed(3);
      var p2 = (g2 * 100 / tw).toFixed(3);
      var p3 = (g3 * 100 / tw).toFixed(3);
      var p4 = (100 - parseFloat(p1) - parseFloat(p2) - parseFloat(p3)).toFixed(3);
      summaryColgroup = '<colgroup><col style="width:' + p1 + '%;" /><col style="width:' + p2 + '%;" /><col style="width:' + p3 + '%;" /><col style="width:' + p4 + '%;" /></colgroup>';

      function findVat(code) {
        for (var v = 0; v < ltsuatList.length; v++) {
          if (getText(ltsuatList[v], 'TSuat') === code) return { pre: getText(ltsuatList[v], 'ThTien'), tax: getText(ltsuatList[v], 'TThue') };
        }
        return null;
      }
      function renderVatRow(labelVi, labelEn, num, code, hasTax) {
        var rec = findVat(code);
        var preNum = rec && rec.pre && Number(rec.pre) !== 0 ? Number(rec.pre) : 0;
        var taxNum = rec && rec.tax && Number(rec.tax) !== 0 ? Number(rec.tax) : 0;
        var preCell = preNum ? escHtml(fmtNum(preNum, 4)) : '';
        var taxCell = hasTax ? (taxNum ? escHtml(fmtNum(taxNum, 4)) : '') : '&nbsp;';
        var totCell = preNum ? escHtml(fmtNum(hasTax ? (preNum + taxNum) : preNum, 4)) : '';
        return '<tr class="BTN-line BTN-total">'
          + '<td class="BTN-label" style="text-align:left"><div>' + escHtml(labelVi) + (b ? ' <i style="font-size:8pt;">(' + escHtml(labelEn) + ')</i>' : '') + ' (' + num + ') :</div></td>'
          + '<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>' + preCell + '</div></td>'
          + '<td class="BTN-sum-num" style="text-align:right;"><div>' + taxCell + '</div></td>'
          + '<td class="BTN-sum-num" style="text-align:right;"><div>' + totCell + '</div></td>'
          + '</tr>';
      }

      summaryRows = '<tr class="BTN-line BTN-total BTN-summary-head">'
        + '<td class="BTN-label" style="text-align:center"><div><b>Tổng hợp</b>' + (b ? '<br /><i style="font-size:8.5pt">(Summary table)</i>' : '') + '</div></td>'
        + '<td class="BTN-label" style="text-align:center"><div><b>Thành tiền chưa có thuế GTGT</b>' + (b ? '<br /><i style="font-size:8.5pt">(Amount)</i>' : '') + '</div></td>'
        + '<td class="BTN-label" style="text-align:center"><div><b>Tiền thuế GTGT</b>' + (b ? '<br /><i style="font-size:8.5pt">(VAT amount)</i>' : '') + '</div></td>'
        + '<td class="BTN-label" style="text-align:center"><div><b>Thành tiền có thuế GTGT</b>' + (b ? '<br /><i style="font-size:8.5pt">(Total Amount)</i>' : '') + '</div></td>'
        + '</tr>'
        + renderVatRow('Không tính thuế GTGT', 'Not required to declare and pay VAT', 1, 'KKKNT', false)
        + renderVatRow('Không chịu thuế GTGT', 'VAT exemption', 2, 'KCT', false)
        + renderVatRow('Thuế suất 0%', 'VAT rate 0%', 3, '0%', true)
        + renderVatRow('Thuế suất 5%', 'VAT rate 5%', 4, '5%', true)
        + renderVatRow('Thuế suất 8%', 'VAT rate 8%', 5, '8%', true)
        + renderVatRow('Thuế suất 10%', 'VAT rate 10%', 6, '10%', true)
        + (ttck && Number(ttck) !== 0 ? '<tr class="BTN-line BTN-total"><td colspan="3" class="BTN-label" style="text-align:right;padding-right:8px;"><div>' + lbl('Chiết khấu thương mại', 'Commercial discount', b) + ':</div></td><td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>' + escHtml(fmtNum(ttck, 2)) + '</div></td></tr>' : '')
        + '<tr class="BTN-line BTN-total BTN-grand-total">'
        + '<td class="BTN-label" style="text-align:left"><div><b>Tổng cộng</b>' + (b ? ' <i style="font-size:8pt;">(Total)</i>' : '') + ' (1+2+3+4+5+6) :</div></td>'
        + '<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>' + (tgTCThue ? escHtml(fmtNum(tgTCThue, 4)) : '') + '</div></td>'
        + '<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>' + (tgTThue && Number(tgTThue) !== 0 ? escHtml(fmtNum(tgTThue, 4)) : '') + '</div></td>'
        + '<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>' + (tgTTTBSo ? escHtml(fmtNum(tgTTTBSo, 2)) : '') + '</div></td>'
        + '</tr>'
        + '<tr class="BTN-line BTN-amount-word"><td colspan="4"><div>' + amtWordsHtml + '</div></td></tr>';
    } else {
      var isSales = !!invMeta.isSalesInvoice;
      var isPxk = !!invMeta.isPxk;
      var isTsc = !!invMeta.isTsc;
      var showVatRow = !isPxk && !isTsc && !isSales && !!invMeta.showVatSummaryRow;
      var lastW = colInfo.cols[colInfo.cols.length - 1].w;
      var pR = paper.isThermal ? '34.000' : (lastW * 100 / colInfo.innerWidth).toFixed(3);
      var pL = (100 - parseFloat(pR)).toFixed(3);
      summaryColgroup = '<colgroup><col style="width:' + pL + '%;" /><col style="width:' + pR + '%;" /></colgroup>';

      if (isSales && !isPxk && !isTsc) {
        if (ttck && Number(ttck) !== 0) {
          var subValS = tgTCThue ? escHtml(fmtNum(tgTCThue, 2)) : (tgTTTBSo ? escHtml(fmtNum(tgTTTBSo, 2)) : '&nbsp;');
          summaryRows += '<tr class="BTN-line BTN-total">'
            + '<td class="BTN-label" style="text-align:right;padding-right:6px;"><div>' + lbl('Cộng tiền bán hàng hóa, dịch vụ', 'Sub total', b) + ':</div></td>'
            + '<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>' + subValS + '</div></td>'
            + '</tr>'
            + '<tr class="BTN-line BTN-total">'
            + '<td class="BTN-label" style="text-align:right;padding-right:6px;"><div>' + lbl('Chiết khấu thương mại', 'Commercial discount', b) + ':</div></td>'
            + '<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>' + escHtml(fmtNum(ttck, 2)) + '</div></td>'
            + '</tr>';
        }
      } else if (!isPxk && !isTsc) {
        var subVal = tgTCThue ? escHtml(fmtNum(tgTCThue, 2)) : (tgTTTBSo ? escHtml(fmtNum(tgTTTBSo, 2)) : '&nbsp;');
        summaryRows += '<tr class="BTN-line BTN-total">'
          + '<td class="BTN-label" style="text-align:right;padding-right:6px;"><div>' + lbl('Cộng tiền hàng', 'Sub total', b) + ':</div></td>'
          + '<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>' + subVal + '</div></td>'
          + '</tr>';
        if (ttck && Number(ttck) !== 0) {
          summaryRows += '<tr class="BTN-line BTN-total">'
            + '<td class="BTN-label" style="text-align:right;padding-right:6px;"><div>' + lbl('Chiết khấu thương mại', 'Commercial discount', b) + ':</div></td>'
            + '<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>' + escHtml(fmtNum(ttck, 2)) + '</div></td>'
            + '</tr>';
        }
        if (showVatRow) {
          var firstRate = (ltsuatList[0] && getText(ltsuatList[0], 'TSuat')) || (items[0] && getText(items[0], 'TSuat')) || '---';
          var taxValNum = (tgTThue && Number(tgTThue) !== 0) ? Number(tgTThue) : 0;
          if (!taxValNum && ltsuatList.length > 0) {
            for (var lv = 0; lv < ltsuatList.length; lv++) taxValNum += Number(getText(ltsuatList[lv], 'TThue')) || 0;
          }
          if (!taxValNum && tgTTTBSo && tgTCThue && (Number(tgTTTBSo) - Number(tgTCThue)) > 0) {
            taxValNum = Number(tgTTTBSo) - Number(tgTCThue);
          }
          var leftVat = paper.isThermal
            ? '<div>' + lbl('Tiền thuế GTGT', 'VAT', b) + ' (' + escHtml(firstRate) + '):</div>'
            : '<div class="BTN-single-vat-line"><span class="BTN-vat-rate-left">' + lbl('Thuế suất GTGT', 'VAT rate', b) + ': <b>' + escHtml(firstRate) + '</b></span><span class="BTN-vat-amt-right">' + lbl('Tiền thuế GTGT', 'VAT amount', b) + ':</span></div>';
          summaryRows += '<tr class="BTN-line BTN-total">'
            + '<td class="BTN-label" style="' + (paper.isThermal ? 'text-align:right;padding-right:6px;' : 'padding:0 8px;') + '">' + leftVat + '</td>'
            + '<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>' + (taxValNum ? escHtml(fmtNum(taxValNum, 2)) : '0') + '</div></td>'
            + '</tr>';
        }
      }
      var grandLbl = isPxk
        ? lbl('Cộng tổng giá trị hàng xuất', 'Total value', b)
        : (isTsc ? lbl('Cộng tiền bán tài sản', 'Total asset sale amount', b) : lbl('Tổng cộng tiền thanh toán', 'Total payment', b));
      var grandVal = tgTTTBSo ? escHtml(fmtNum(tgTTTBSo, 2)) : (tgTCThue ? escHtml(fmtNum(tgTCThue, 2)) : '');
      summaryRows += '<tr class="BTN-line BTN-total BTN-grand-total">'
        + '<td class="BTN-label" style="text-align:right;padding-right:6px;"><div><b>' + grandLbl + ':</b></div></td>'
        + '<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>' + grandVal + '</div></td>'
        + '</tr>'
        + '<tr class="BTN-line BTN-amount-word"><td colspan="2"><div>' + amtWordsHtml + '</div></td></tr>';
    }

    // Footer & Chữ ký
    var sigFontPx = paper.isThermal ? 9 : (paper.compactMode ? 10 : 12);
    var sigStyle = 'background-image:url(' + escHtml(imgUri) + ');background-repeat:no-repeat;background-position:center;background-size:contain;-webkit-background-size:contain;background-origin:content-box;';
    var buyerSigHtml = nmuaHasSig
      ? '<div class="BTN-sig-box" style="' + sigStyle + '"><p style="margin:1px;font-size:' + sigFontPx + 'px;">' + escHtml(imgText) + '</p><p style="margin:1px;font-size:' + sigFontPx + 'px;">Ký bởi: ' + escHtml(buyerComp) + '<span id="BTN-sign-date-buyer"><br />Ký ngày: ' + escHtml(fmtSignDate(nmuaSignTime)) + '</span></p></div>'
      : '&nbsp;';
    var sellerSigHtml = imgText
      ? '<div class="BTN-sig-box" style="' + sigStyle + '"><p style="margin:1px;font-size:' + sigFontPx + 'px;">' + escHtml(imgText) + '</p><p style="margin:1px;font-size:' + sigFontPx + 'px;">Ký bởi: <span id="BTN-sign-seller">' + escHtml(sellerName) + '</span><span id="BTN-sign-date-seller"><br />Ký ngày: ' + escHtml(fmtSignDate(nbanSignTime)) + '</span></p></div>'
      : '&nbsp;';

    var centerVietQrHtml = (cfg.showVietQr && cfg.vietQrPosition === 'footer_center' && !paper.isThermal)
      ? buildVietQrHtmlPreview('BTN-qrcode-center')
      : '&nbsp;';
    var lookupVietQrHtml = (cfg.showVietQr && (cfg.vietQrPosition === 'footer_lookup' || !cfg.vietQrPosition || paper.isThermal || invMeta.isPxk))
      ? buildVietQrHtmlPreview('BTN-qrcode-lookup')
      : '';
    var footerCustomNoteHtml = String(cfg.footerCustomNote || '').trim()
      ? ('<div class="BTN-footer-custom-note">' + escHtml(String(cfg.footerCustomNote).trim()) + '</div>')
      : '';

    var convertHtml = centerVietQrHtml;
    if (convertFlag) {
      if (convertDate && convertDate !== 'check') {
        convertHtml = '<div id="BTN-convert" class="BTN-note-einvoice"><div><span>HÓA ĐƠN CHUYỂN ĐỔI TỪ HÓA ĐƠN ĐIỆN TỬ</span><p>Ngày <b>' + escHtml(convertDate.substring(0, 2)) + '</b> tháng <b>' + escHtml(convertDate.substring(3, 5)) + '</b> năm <b>' + escHtml(convertDate.substring(6, 10)) + '</b></p><p>Người chuyển đổi</p><p>' + escHtml(convertBy) + '</p></div></div>';
      } else {
        convertHtml = '<div id="BTN-convert" class="BTN-note-einvoice"><div><span>HÓA ĐƠN CHUYỂN ĐỔI TỪ HÓA ĐƠN ĐIỆN TỬ</span><p>Ngày <b>&nbsp;</b> tháng <b>&nbsp;</b> năm <b>&nbsp;</b></p><p>Người chuyển đổi</p><p>' + escHtml(convertBy) + '</p></div></div>';
      }
    }

    var cqtSigHtml = cqtHasSig
      ? '<div class="BTN-sig-box" style="' + sigStyle + '"><p style="margin:1px;font-size:' + sigFontPx + 'px;">' + escHtml(imgText || 'Signature Valid') + '</p><p style="margin:1px;font-size:' + sigFontPx + 'px;">Ký bởi: ' + escHtml(cqtSignBy || 'Cơ quan Thuế') + (cqtSignTime ? ('<br />Ký ngày: ' + escHtml(fmtSignDate(cqtSignTime))) : '') + '</p></div>'
      : '&nbsp;';

    var sigSectionHtml = '';
    if (paper.isThermal) {
      sigSectionHtml = '<div class="BTN-signature BTN-sig-k80"><div class="BTN-title">' + lbl('Người bán hàng', 'Seller', b) + '</div><div class="BTN-text">' + sellerSigHtml + '</div></div>';
    } else if (invMeta.isPxk) {
      sigSectionHtml = '<div class="BTN-signature BTN-sig-pxk">'
        + '<div class="BTN-pxk-col"><div class="BTN-title">' + lbl('Người lập phiếu', 'Creator', b) + '</div><div class="BTN-description">(Ký, ghi rõ họ tên)</div><div class="BTN-text">&nbsp;</div></div>'
        + '<div class="BTN-pxk-col"><div class="BTN-title">' + lbl('Người vận chuyển', 'Carrier', b) + '</div><div class="BTN-description">(Ký, ghi rõ họ tên)</div><div class="BTN-text">&nbsp;</div></div>'
        + '<div class="BTN-pxk-col"><div class="BTN-title">' + lbl('Thủ kho nhập', 'Receiver', b) + '</div><div class="BTN-description">(Ký, ghi rõ họ tên)</div><div class="BTN-text">&nbsp;</div></div>'
        + '<div class="BTN-pxk-col BTN-pxk-seller"><div class="BTN-title">' + lbl('Thủ kho xuất / Người xuất', 'Issuer', b) + '</div><div class="BTN-description">(Ký, ghi rõ họ tên)</div><div class="BTN-text">' + sellerSigHtml + '</div></div>'
        + '</div>';
    } else if (invMeta.isTsc) {
      sigSectionHtml = '<div class="BTN-signature BTN-has-note-einvoice">'
        + '<div class="BTN-signature-buyer"><div class="BTN-title">' + lbl('Người mua tài sản', 'Asset buyer', b) + '</div><div class="BTN-description">(Ký, ghi rõ họ tên)' + (b ? ' <span class="BTN-en">(Sign, fullname)</span>' : '') + '</div><div class="BTN-text">' + buyerSigHtml + '</div></div>'
        + '<div class="BTN-note-einvoice-container"><div class="BTN-title">' + lbl('Cơ quan thuế', 'Tax authority', b) + '</div><div class="BTN-description">' + (cqtHasSig ? '(Chữ ký số CQT)' : '&nbsp;') + '</div><div class="BTN-text">' + (cqtHasSig ? cqtSigHtml : convertHtml) + '</div></div>'
        + '<div class="BTN-signature-seller"><div class="BTN-title">' + lbl('Đơn vị bán tài sản nhà nước', 'Public asset seller', b) + '</div><div class="BTN-description">(Ký, đóng dấu, ghi rõ họ tên)' + (b ? ' <span class="BTN-en">(Sign, stamp, fullname)</span>' : '') + '</div><div class="BTN-text">' + sellerSigHtml + '</div></div>'
        + '</div>';
    } else {
      sigSectionHtml = '<div class="BTN-signature BTN-has-note-einvoice">'
        + '<div class="BTN-signature-buyer"><div class="BTN-title">' + lbl('Người mua hàng', 'Buyer', b) + '</div><div class="BTN-description">(Ký, ghi rõ họ tên)' + (b ? ' <span class="BTN-en">(Sign, fullname)</span>' : '') + '</div><div class="BTN-text">' + buyerSigHtml + '</div></div>'
        + '<div class="BTN-note-einvoice-container"><div class="BTN-row">' + convertHtml + '</div></div>'
        + '<div class="BTN-signature-seller"><div class="BTN-title">' + lbl('Người bán hàng', 'Seller', b) + '</div><div class="BTN-description">(Ký, ghi rõ họ tên)' + (b ? ' <span class="BTN-en">(Sign, fullname)</span>' : '') + '</div><div class="BTN-text">' + sellerSigHtml + '</div></div>'
        + '</div>';
    }

    var tscExtensionHtml = (invMeta.isTsc && cfg.showTscExtension !== false && !paper.isThermal)
      ? ('<div class="BTN-tsc-ext">'
        + '<div class="BTN-tsc-ext-title">Phần gia hạn thời gian vận chuyển (nếu có) (*):</div>'
        + '<div class="BTN-tsc-ext-line">- Lý do gia hạn: ................................................................................................................................................</div>'
        + '<div class="BTN-tsc-ext-line">- Thời gian gia hạn vận chuyển: Từ ngày ........ tháng ........ năm ........ đến ngày ........ tháng ........ năm ........</div>'
        + '<div class="BTN-tsc-ext-line">- Đơn vị gia hạn: ..............................................................................................................................................</div>'
        + '<div class="BTN-tsc-ext-note">(Các tiêu chí có dấu (*) chỉ áp dụng đối với tài sản là hàng hóa nhập khẩu bị tịch thu)</div>'
        + '</div>')
      : '';

    var qrSrcFinal = qrUri ? (qrUri.indexOf('data:') === 0 ? qrUri : ('data:image/png;base64,' + qrUri)) : '';
    var qrHtml = cfg.showQrBox
      ? '<div class="BTN-qr-box">' + (qrSrcFinal ? '<img src="' + escHtml(qrSrcFinal) + '" alt="QR" />' : '<span>QR Code</span>') + '</div>'
      : '';
    var mccqtHtml = (cfg.hideEmptyMccqt && !mccqt)
      ? ''
      : '<p><span class="BTN-label">Mã cơ quan thuế:</span><span class="BTN-text">' + escHtml(mccqt) + '</span></p>';
    var portalDomain = getText(hdon, 'PortalDomain');
    var lookupUrlText = portalDomain || ('https://' + sellerMst + (cfg.lookupDomainSuffix || '-tt78.vnpt-invoice.com.vn'));

    var footerHtml = '<div class="BTN-footer">'
      + sigSectionHtml
      + tscExtensionHtml
      + '<div class="BTN-note-receive-einvoice">(Cần kiểm tra, đối chiếu khi lập, giao nhận hóa đơn)</div>'
      + '<div id="BTN-link-lookup" class="BTN-look-up">'
      + lookupVietQrHtml
      + qrHtml
      + '<div class="BTN-look-up-text">'
      + mccqtHtml
      + '<p><span class="BTN-label">Mã nhận hóa đơn:</span><span class="BTN-text">' + escHtml(fkey) + '</span></p>'
      + '<p><span class="BTN-label">Tra cứu tại website:</span><span class="BTN-text">' + escHtml(lookupUrlText) + '</span></p>'
      + '</div></div>'
      + footerCustomNoteHtml
      + '</div>';

    var brandHtml = cfg.showBrandLine ? '<div class="BTN-brand">' + escHtml(cfg.brandText) + '</div>' : '';
    var stampPosStyle = paper.isThermal
      ? 'position:absolute;left:4%;top:120px;width:92%;height:auto;z-index:25;pointer-events:none;'
      : (paper.id === 'A5_LANDSCAPE'
        ? 'position:absolute;left:21%;top:85px;width:58%;height:auto;z-index:25;pointer-events:none;'
        : (paper.compactMode
          ? 'position:absolute;left:8%;top:185px;width:84%;height:auto;z-index:25;pointer-events:none;'
          : 'position:absolute;left:8%;top:245px;width:84%;height:auto;z-index:25;pointer-events:none;'));
    var shdonEmpty = !rawShdon || rawShdon.replace(/0/g, '') === '';
    var nlapEmpty = !nlap || nlap.indexOf('1957') === 0;
    var isCodedInv = (khms === '1' || khms === '2' || khms === '3') && (khhd.charAt(0) === 'C' || khhd.charAt(1) === 'C');
    var isDraftInvoice = shdonEmpty
      || nlapEmpty
      || (!nbanHasSig && !imgText)
      || isDraftFlag === '1'
      || invStatusFlag === '0'
      || invStatusFlag === '5'
      || !!errFlag
      || (cfg.draftWhenMissingMccqt !== false && isCodedInv && !mccqt);

    var statusStampHtml = '';
    if (invCancel) {
      statusStampHtml = '<img class="BTN-status-stamp" style="' + stampPosStyle + '" src="' + helper.buildCancelStampUri() + '" />';
    } else if (cfg.showDraftStamp !== false && isDraftInvoice) {
      statusStampHtml = '<img class="BTN-status-stamp" style="' + stampPosStyle + '" src="' + helper.buildDraftStampUri() + '" />';
    }
    var extracted = extractFromCompiledXslt(compiledXslt || '');

    return '<!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><head>'
      + '<meta charset="utf-8" />'
      + '<title>' + escHtml(cfg.templateName || 'VNPT E-Invoice') + '</title>'
      + extracted.paginationScript
      + extracted.styleTag
      + '</head><body><div id="printView" style="position: relative;">'
      + statusStampHtml
      + '<div id="BTN-body" class="BTN-VATTEMP VATTEMP"><div class="pagecurrent" id="page_1">'
      + '<table class="BTN-outer-frame" cellpadding="0" cellspacing="0">'
      + '<thead class="BTN-outer-thead"><tr class="BTN-outer-brand-row"><td class="BTN-outer-brand-cell">' + brandHtml + '</td></tr><tr class="BTN-outer-top-row"><td class="BTN-outer-top-cell">&nbsp;</td></tr></thead>'
      + '<tfoot class="BTN-outer-tfoot"><tr class="BTN-outer-bottom-row"><td class="BTN-outer-bottom-cell">&nbsp;</td></tr></tfoot>'
      + '<tbody class="BTN-outer-tbody"><tr class="BTN-outer-body-row"><td id="BTN-border" class="BTN-VATBound VATBound BTN-outer-body-cell">'
      + '<div class="BTN-static-wrap" style="position: relative;">'
      + headerHtml
      + buyerHtml
      + '<div class="BTN-statistics statistics BTN-items-section"><div class="BTN-items-wrapper">'
      + '<table class="BTN-items-table" cellpadding="0" cellspacing="0">'
      + itemColgroup
      + '<thead class="BTN-items-thead"><tr class="BTN-title">' + titleTds + '</tr>' + (paper.isThermal ? '' : '<tr class="BTN-title-index">' + indexTds + '</tr>') + '</thead>'
      + '<tbody>' + rowsHtml + '</tbody>'
      + '</table>'
      + '</div></div>'
      + '<div class="BTN-last-block">'
      + '<div class="BTN-statistics statistics BTN-summary-section"><div>'
      + '<table class="BTN-summary-table" cellpadding="0" cellspacing="0">' + summaryColgroup + '<tbody>' + summaryRows + '</tbody></table>'
      + '</div></div>'
      + footerHtml
      + '</div>'
      + '<div id="BTN-background" class="BTN-statistics-background"></div>'
      + '</div>'
      + '</td></tr></tbody></table>'
      + '</div></div>'
      + '<div id="bt" class="BTN-BUTTON-TOOL">&nbsp;</div>'
      + '</div><script>ShowCurrentPage();</script></body></html>';
  };
})(window.VNPTStudio);
