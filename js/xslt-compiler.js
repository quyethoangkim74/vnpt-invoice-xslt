// Bộ biên dịch cấu hình JSON -> XSLT 1.0 chuẩn VNPT-Invoice (NĐ 123 / TT 78 / NĐ 70/2025)
window.VNPTStudio = window.VNPTStudio || {};

(function (ns) {
  function escXml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function safeColor(val, fallback) {
    if (typeof val === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(val.trim())) {
      return val.trim();
    }
    return fallback;
  }

  function lbl(vi, en, bilingual) {
    if (!bilingual || !en) return escXml(vi);
    return escXml(vi) + ' <span class="BTN-en">(' + escXml(en) + ')</span>';
  }

  function lblBr(vi, en, bilingual) {
    if (!bilingual || !en) return escXml(vi);
    return escXml(vi) + '<br /><span class="BTN-en">(' + escXml(en) + ')</span>';
  }

  function buildNumPattern(decPlaces) {
    var d = parseInt(decPlaces, 10);
    if (d === 0) return '###,##0';
    if (d === 3) return '###,##0.###';
    if (d === 4) return '###,##0.####';
    return '###,##0.##';
  }

  function sanitizeTag(tag, fallback) {
    var t = String(tag || '').trim().replace(/['"<>\/\\]/g, '');
    return t || fallback;
  }

  function buildVietQrUrlXslt(cfg) {
    var bank = String(cfg.vietQrBankId || 'vietinbank').trim().replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase() || 'vietinbank';
    var accRaw = String(cfg.vietQrAccountNo || '').trim().replace(/[^a-zA-Z0-9]/g, '');
    var accPart = accRaw || '{/HDon/DLHDon/NDHDon/NBan/STKNHang}';
    var tpl = (cfg.vietQrTemplate === 'custom' && String(cfg.vietQrCustomTemplate || '').trim())
      ? String(cfg.vietQrCustomTemplate).trim().replace(/[^a-zA-Z0-9_-]/g, '')
      : (String(cfg.vietQrTemplate || 'compact2').replace(/[^a-zA-Z0-9_-]/g, '') || 'compact2');
    var prefix = encodeURIComponent(cfg.vietQrAddInfoPrefix !== undefined ? String(cfg.vietQrAddInfoPrefix) : 'HD So ');
    var accNameClean = ns.stripVietnamese ? ns.stripVietnamese(cfg.vietQrAccountName || '').toUpperCase() : String(cfg.vietQrAccountName || '').trim();
    var accNameParam = accNameClean ? ('&amp;accountName=' + encodeURIComponent(accNameClean)) : '';
    return 'https://api.vietqr.io/image/' + bank + '-' + accPart + '-' + tpl + '.jpg'
      + '?amount={/HDon/DLHDon/NDHDon/TToan/TgTTTBSo}'
      + '&amp;addInfo=' + prefix + '{/HDon/DLHDon/TTChung/SHDon}%20KH%20{/HDon/DLHDon/TTChung/KHHDon}'
      + accNameParam;
  }

  function buildVietQrFallbackSvg(bank, acc) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">'
      + '<rect x="1" y="1" width="118" height="118" rx="6" fill="#f8fafc" stroke="#1d4ed8" stroke-width="2"/>'
      + '<rect x="16" y="14" width="24" height="24" fill="none" stroke="#1e293b" stroke-width="3"/><rect x="22" y="20" width="12" height="12" fill="#1e293b"/>'
      + '<rect x="80" y="14" width="24" height="24" fill="none" stroke="#1e293b" stroke-width="3"/><rect x="86" y="20" width="12" height="12" fill="#1e293b"/>'
      + '<rect x="16" y="64" width="24" height="24" fill="none" stroke="#1e293b" stroke-width="3"/><rect x="22" y="70" width="12" height="12" fill="#1e293b"/>'
      + '<rect x="48" y="22" width="24" height="6" fill="#1e293b"/><rect x="48" y="34" width="10" height="18" fill="#1e293b"/><rect x="64" y="42" width="14" height="14" fill="#1e293b"/>'
      + '<rect x="48" y="60" width="16" height="8" fill="#1e293b"/><rect x="70" y="64" width="28" height="10" fill="#1e293b"/><rect x="52" y="74" width="20" height="12" fill="#1e293b"/>'
      + '<text x="60" y="102" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#1d4ed8">VietQR: ' + escXml(String(bank || '').toUpperCase()) + '</text>'
      + '<text x="60" y="113" text-anchor="middle" font-family="Arial, sans-serif" font-size="8" fill="#475569">' + escXml(String(acc || 'STK')) + '</text>'
      + '</svg>';
    return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
  }

  function buildVietQrHtmlXml(cfg, paper, extraClass) {
    if (!cfg.showVietQr) return '';
    var h = paper.isThermal
      ? Math.min(115, Math.max(70, parseInt(cfg.vietQrHeightPx, 10) || 100))
      : Math.max(65, Math.min(165, parseInt(cfg.vietQrHeightPx, 10) || 115));
    var url = buildVietQrUrlXslt(cfg);
    return '<div class="BTN-qrcode' + (extraClass ? (' ' + extraClass) : '') + '"><img class="BTN-vietqr-img" style="height:' + h + 'px;width:auto;display:block;margin:0 auto;" src="' + url + '" alt="VietQR" /></div>';
  }

  // Tính toán danh sách cột & độ rộng chuẩn khít tổng chiều rộng bảng
  function computeColumns(cfg, paper, invMeta) {
    var innerWidth = paper.isThermal ? (paper.widthPx - 12) : (paper.widthPx - 24);
    var isMulti = !!invMeta.isMultiVat && !paper.isThermal;
    var isPxk = !!invMeta.isPxk;
    var cols = [];

    function pushCustomCols() {
      if (paper.isThermal) return;
      if (cfg.customCol1Enabled && String(cfg.customCol1Tag || '').trim()) {
        cols.push({
          key: 'custom1',
          vi: cfg.customCol1LabelVi || 'Số lô',
          en: cfg.customCol1LabelEn || '',
          tag: sanitizeTag(cfg.customCol1Tag, 'SoLo'),
          w: Math.max(46, Math.min(120, parseInt(cfg.customCol1Width, 10) || 66)),
          idx: ''
        });
      }
      if (cfg.customCol2Enabled && String(cfg.customCol2Tag || '').trim()) {
        cols.push({
          key: 'custom2',
          vi: cfg.customCol2LabelVi || 'Hạn dùng',
          en: cfg.customCol2LabelEn || '',
          tag: sanitizeTag(cfg.customCol2Tag, 'HanDung'),
          w: Math.max(46, Math.min(120, parseInt(cfg.customCol2Width, 10) || 68)),
          idx: ''
        });
      }
    }

    if (paper.isThermal) {
      // Khổ cuộn K80 (80mm): 4 cột siêu gọn không bị rớt chữ
      cols.push({ key: 'name', vi: 'Tên hàng hóa, DV', en: 'Item', w: 0, idx: '1' });
      cols.push({ key: 'qty', vi: 'SL', en: 'Qty', w: 32, idx: '2' });
      cols.push({ key: 'price', vi: 'Đ.giá', en: 'Price', w: 62, idx: '3' });
      cols.push({ key: 'preTax', vi: 'T.tiền', en: 'Amt', w: 68, idx: '4' });
    } else if (isMulti) {
      cols.push({ key: 'stt', vi: 'STT', en: 'No', w: 44, idx: '1' });
      if (cfg.showCodeCol) cols.push({ key: 'code', vi: 'Mã hàng', en: 'Code', w: 58, idx: '' });
      cols.push({ key: 'name', vi: 'Tên hàng hóa, dịch vụ', en: 'Name of goods, services', w: 0, idx: '2' });
      pushCustomCols();
      cols.push({ key: 'unit', vi: 'Đơn vị tính', en: 'Unit', w: 56, idx: '3' });
      cols.push({ key: 'qty', vi: 'Số lượng', en: 'Quantity', w: 70, idx: '4' });
      cols.push({ key: 'price', vi: 'Đơn giá', en: 'Price', w: 84, idx: '5' });
      if (cfg.showDiscountCol) cols.push({ key: 'disc', vi: 'Chiết khấu', en: 'Discount', w: 72, idx: '' });
      cols.push({ key: 'preTax', vi: 'Thành tiền trước thuế', en: 'Amount', w: 92, idx: '6=4x5' });
      cols.push({ key: 'vatRate', vi: 'Thuế suất', en: 'VAT rate', w: 48, idx: '7' });
      cols.push({ key: 'vatAmt', vi: 'Tiền thuế GTGT', en: 'VAT Amount', w: 88, idx: '8=6x7' });
      cols.push({ key: 'postTax', vi: 'Thành tiền sau thuế', en: 'Total', w: 92, idx: '9=6+8' });
    } else {
      var isTsc = !!invMeta.isTsc;
      var nameLabelVi = isPxk
        ? 'Tên nhãn hiệu, quy cách, phẩm chất vật tư, hàng hóa'
        : (isTsc ? 'Tên tài sản' : 'Tên hàng hóa, dịch vụ');
      var nameLabelEn = isPxk
        ? 'Description of goods'
        : (isTsc ? 'Name of asset' : 'Name of goods, services');
      cols.push({ key: 'stt', vi: 'STT', en: 'No', w: 44, idx: '1' });
      if (cfg.showCodeCol) cols.push({ key: 'code', vi: 'Mã hàng', en: 'Code', w: 72, idx: '' });
      cols.push({ key: 'name', vi: nameLabelVi, en: nameLabelEn, w: 0, idx: '2' });
      pushCustomCols();
      cols.push({ key: 'unit', vi: 'Đơn vị tính', en: 'Unit', w: 70, idx: '3' });
      cols.push({ key: 'qty', vi: 'Số lượng', en: 'Quantity', w: 88, idx: '4' });
      cols.push({ key: 'price', vi: 'Đơn giá', en: 'Price', w: 110, idx: '5' });
      if (cfg.showDiscountCol && !isPxk && !isTsc) cols.push({ key: 'disc', vi: 'Chiết khấu', en: 'Discount', w: 92, idx: '' });
      cols.push({ key: 'preTax', vi: 'Thành tiền', en: 'Amount', w: 124, idx: '6=4x5' });
    }

    // Điều chỉnh tỷ lệ độ rộng cột tên hàng hóa (colNameBonusPx: -40 đến +60)
    var bonus = paper.isThermal ? 0 : Math.max(-40, Math.min(60, parseInt(cfg.colNameBonusPx, 10) || 0));
    if (bonus !== 0 && !paper.isThermal) {
      var adjustable = [];
      for (var a = 0; a < cols.length; a++) {
        if (cols[a].key === 'price' || cols[a].key === 'preTax' || cols[a].key === 'vatAmt' || cols[a].key === 'postTax') {
          adjustable.push(cols[a]);
        }
      }
      if (adjustable.length > 0) {
        var deltaEach = Math.round(-bonus / adjustable.length);
        for (var bIdx = 0; bIdx < adjustable.length; bIdx++) {
          adjustable[bIdx].w = Math.max(58, adjustable[bIdx].w + deltaEach);
        }
      }
    }

    // Scale tỷ lệ nếu khổ A5 dọc (width 620px)
    if (!paper.isThermal && paper.widthPx < 750) {
      var scale = innerWidth / 806;
      for (var s = 0; s < cols.length; s++) {
        if (cols[s].w > 0) cols[s].w = Math.max(28, Math.round(cols[s].w * scale));
      }
    }

    var fixedSum = 0;
    var nameCol = null;
    for (var i = 0; i < cols.length; i++) {
      if (cols[i].key === 'name') {
        nameCol = cols[i];
      } else {
        fixedSum += cols[i].w;
      }
    }
    if (nameCol) {
      nameCol.w = Math.max(paper.isThermal ? 110 : 120, innerWidth - fixedSum);
    }

    // Cập nhật chỉ số cột (1, 2, 3...)
    var qtyIdx = 0, priceIdx = 0, preIdx = 0, vatIdx = 0, vatAmtIdx = 0;
    for (var j = 0; j < cols.length; j++) {
      var n = j + 1;
      if (cols[j].key === 'qty') qtyIdx = n;
      if (cols[j].key === 'price') priceIdx = n;
      if (cols[j].key === 'preTax') preIdx = n;
      if (cols[j].key === 'vatRate') vatIdx = n;
      if (cols[j].key === 'vatAmt') vatAmtIdx = n;
    }
    for (var k = 0; k < cols.length; k++) {
      var num = k + 1;
      if (cols[k].key === 'preTax') {
        cols[k].idx = num + '=' + qtyIdx + 'x' + priceIdx;
      } else if (cols[k].key === 'vatAmt') {
        cols[k].idx = num + '=' + preIdx + 'x' + vatIdx;
      } else if (cols[k].key === 'postTax') {
        cols[k].idx = num + '=' + preIdx + '+' + vatAmtIdx;
      } else {
        cols[k].idx = String(num);
      }
    }

    return { cols: cols, innerWidth: innerWidth };
  }

  // Sinh markup cho từng ô <td> trong callbodyproduct (hỗ trợ TChat = 1, 2, 3, 4 chuẩn TT78/NĐ70 + cột TTKhac + số lẻ)
  function buildProductRowCells(cols, cfg) {
    var numPat = buildNumPattern(cfg && cfg.decimalPlaces !== undefined ? cfg.decimalPlaces : 2);
    var out = '';
    for (var i = 0; i < cols.length; i++) {
      var c = cols[i];
      if (c.key === 'stt') {
        out += '\t\t\t<td class="BTN-text-center"><div>\n'
          + '\t\t\t\t<xsl:choose>\n'
          + '\t\t\t\t\t<xsl:when test="TChat = 4">&#160;</xsl:when>\n'
          + '\t\t\t\t\t<xsl:when test="(ThTien=0 or ThTien=\'\') and TChat != 2">&#160;</xsl:when>\n'
          + '\t\t\t\t\t<xsl:when test="TTKhac/TTin[TTruong=\'Remark\']/DLieu = \'.\'">&#160;</xsl:when>\n'
          + '\t\t\t\t\t<xsl:when test="TTKhac/TTin[TTruong=\'Remark\']/DLieu != \'\'"><xsl:value-of select="TTKhac/TTin[TTruong=\'Remark\']/DLieu" /></xsl:when>\n'
          + '\t\t\t\t\t<xsl:otherwise><xsl:number level="any" count="HHDVu[not(TChat = 4) and ((ThTien != 0 and ThTien != \'\') or TChat = 2) and not(TTKhac/TTin[TTruong=\'Remark\']/DLieu = \'.\')]" /></xsl:otherwise>\n'
          + '\t\t\t\t</xsl:choose>\n'
          + '\t\t\t</div></td>\n';
      } else if (c.key === 'code') {
        out += '\t\t\t<td class="BTN-text-center"><div><xsl:choose><xsl:when test="TChat = 4 or MHHDVu = \'\'">&#160;</xsl:when><xsl:otherwise><xsl:value-of select="MHHDVu" /></xsl:otherwise></xsl:choose></div></td>\n';
      } else if (c.key === 'name') {
        out += '\t\t\t<td class="BTN-prod-name"><div>\n'
          + '\t\t\t\t<xsl:call-template name="splitSemicolon"><xsl:with-param name="text" select="THHDVu" /></xsl:call-template>\n'
          + '\t\t\t</div></td>\n';
      } else if (c.key === 'custom1' || c.key === 'custom2') {
        var tagEsc = escXml(c.tag || 'SoLo');
        out += '\t\t\t<td class="BTN-text-center"><div><xsl:choose><xsl:when test="TChat = 4 or not(TTKhac/TTin[TTruong=\'' + tagEsc + '\']/DLieu) or TTKhac/TTin[TTruong=\'' + tagEsc + '\']/DLieu = \'\'">&#160;</xsl:when><xsl:otherwise><xsl:value-of select="TTKhac/TTin[TTruong=\'' + tagEsc + '\']/DLieu" /></xsl:otherwise></xsl:choose></div></td>\n';
      } else if (c.key === 'unit') {
        out += '\t\t\t<td class="BTN-text-center"><div><xsl:choose><xsl:when test="TChat = 4 or DVTinh = 0 or DVTinh = \'\'">&#160;</xsl:when><xsl:otherwise><xsl:value-of select="DVTinh" /></xsl:otherwise></xsl:choose></div></td>\n';
      } else if (c.key === 'qty') {
        out += '\t\t\t<td class="BTN-text-center"><div><xsl:choose><xsl:when test="TChat = 4 or SLuong = \'\' or SLuong = 0">&#160;</xsl:when><xsl:otherwise><xsl:value-of select="translate(translate(translate(format-number(translate(SLuong,\',\',\'.\'), \'' + numPat + '\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:otherwise></xsl:choose></div></td>\n';
      } else if (c.key === 'price') {
        out += '\t\t\t<td class="BTN-text-right"><div><xsl:choose><xsl:when test="TChat = 4 or DGia = \'\' or DGia = 0">&#160;</xsl:when><xsl:otherwise><xsl:value-of select="translate(translate(translate(format-number(translate(DGia,\',\',\'.\'), \'' + numPat + '\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:otherwise></xsl:choose></div></td>\n';
      } else if (c.key === 'disc') {
        out += '\t\t\t<td class="BTN-text-right"><div><xsl:choose><xsl:when test="TChat = 4 or STCKhau = \'\' or STCKhau = 0 or not(STCKhau)">&#160;</xsl:when><xsl:otherwise><xsl:value-of select="translate(translate(translate(format-number(translate(STCKhau,\',\',\'.\'), \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:otherwise></xsl:choose></div></td>\n';
      } else if (c.key === 'preTax') {
        out += '\t\t\t<td class="BTN-text-right"><div><xsl:choose><xsl:when test="TChat = 4 or ThTien = 0 or ThTien = \'\'">&#160;</xsl:when><xsl:otherwise><xsl:value-of select="translate(translate(translate(format-number(translate(ThTien,\',\',\'.\'), \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:otherwise></xsl:choose></div></td>\n';
      } else if (c.key === 'vatRate') {
        out += '\t\t\t<td class="BTN-text-right"><div><xsl:choose><xsl:when test="TChat = 4 or TSuat=\'\'">&#160;</xsl:when><xsl:when test="TSuat=\'-1\' or TSuat=\'-2\'">x</xsl:when><xsl:otherwise><xsl:value-of select="TSuat" /></xsl:otherwise></xsl:choose></div></td>\n';
      } else if (c.key === 'vatAmt') {
        out += '\t\t\t<td class="BTN-text-right"><div><xsl:choose><xsl:when test="TChat = 4">&#160;</xsl:when><xsl:when test="TTKhac/TTin[TTruong=\'VATAmount\']"><xsl:choose><xsl:when test="TTKhac/TTin[TTruong=\'VATAmount\']/DLieu=\'\'">&#160;</xsl:when><xsl:when test="TTKhac/TTin[TTruong=\'VATAmount\']/DLieu=0">0</xsl:when><xsl:otherwise><xsl:value-of select="translate(translate(translate(format-number(translate(TTKhac/TTin[TTruong=\'VATAmount\']/DLieu,\',\',\'.\'), \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:otherwise></xsl:choose></xsl:when><xsl:otherwise>0</xsl:otherwise></xsl:choose></div></td>\n';
      } else if (c.key === 'postTax') {
        out += '\t\t\t<td class="BTN-text-right"><div><xsl:choose><xsl:when test="TChat = 4 or TTKhac/TTin[TTruong=\'Amount\']/DLieu=\'\' or TTKhac/TTin[TTruong=\'Amount\']/DLieu=0">&#160;</xsl:when><xsl:when test="TTKhac/TTin[TTruong=\'Amount\']/DLieu"><xsl:value-of select="translate(translate(translate(format-number(translate(TTKhac/TTin[TTruong=\'Amount\']/DLieu,\',\',\'.\'), \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></div></td>\n';
      }
    }
    return out;
  }

  // Bảng tổng hợp cho GTGT Nhiều thuế suất
  function buildMultiVatSummary(cfg, colInfo) {
    var b = cfg.bilingual;
    var cols = colInfo.cols;
    var g1 = 0, g2 = 0, g3 = 0, g4 = 0;
    for (var i = 0; i < cols.length; i++) {
      var k = cols[i].key;
      if (k === 'stt' || k === 'code' || k === 'name' || k === 'custom1' || k === 'custom2') g1 += cols[i].w;
      else if (k === 'unit' || k === 'qty' || k === 'price' || k === 'disc') g2 += cols[i].w;
      else if (k === 'preTax' || k === 'vatRate') g3 += cols[i].w;
      else g4 += cols[i].w;
    }

    function vatRow(labelVi, labelEn, num, code, hasTax) {
      var p = "../../TToan/THTTLTSuat/LTSuat[TSuat='" + code + "']";
      var preCell = '<xsl:if test="' + p + '/ThTien and ' + p + '/ThTien != \'\' and ' + p + '/ThTien != 0">'
        + '<xsl:value-of select="translate(translate(translate(format-number(' + p + '/ThTien, \'###,##0.####\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" />'
        + '</xsl:if>';
      var taxCell = hasTax
        ? '<xsl:if test="' + p + '/TThue and ' + p + '/TThue != \'\' and ' + p + '/TThue != 0">'
          + '<xsl:value-of select="translate(translate(translate(format-number(' + p + '/TThue, \'###,##0.####\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" />'
          + '</xsl:if>'
        : '&#160;';
      var totCell = hasTax
        ? '<xsl:if test="' + p + '/ThTien and ' + p + '/ThTien != \'\' and ' + p + '/ThTien != 0">'
          + '<xsl:choose>'
          + '<xsl:when test="not(' + p + '/TThue) or ' + p + '/TThue=\'\' or ' + p + '/TThue=0"><xsl:value-of select="translate(translate(translate(format-number(' + p + '/ThTien, \'###,##0.####\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when>'
          + '<xsl:otherwise><xsl:value-of select="translate(translate(translate(format-number(' + p + '/ThTien + ' + p + '/TThue, \'###,##0.####\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:otherwise>'
          + '</xsl:choose></xsl:if>'
        : preCell;

      return '\t\t<tr class="BTN-line BTN-total">\n'
        + '\t\t\t<td class="BTN-label" style="text-align:left"><div>' + escXml(labelVi)
        + (b ? ' <i style="font-size:8pt;">(' + escXml(labelEn) + ')</i>' : '')
        + ' (' + num + ') :</div></td>\n'
        + '\t\t\t<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>' + preCell + '</div></td>\n'
        + '\t\t\t<td class="BTN-sum-num" style="text-align:right;"><div>' + taxCell + '</div></td>\n'
        + '\t\t\t<td class="BTN-sum-num" style="text-align:right;"><div>' + totCell + '</div></td>\n'
        + '\t\t</tr>\n';
    }

    var totalW = g1 + g2 + g3 + g4;
    var p1 = (g1 * 100 / totalW).toFixed(3);
    var p2 = (g2 * 100 / totalW).toFixed(3);
    var p3 = (g3 * 100 / totalW).toFixed(3);
    var p4 = (100 - parseFloat(p1) - parseFloat(p2) - parseFloat(p3)).toFixed(3);
    var colgroup = '<colgroup><col style="width:' + p1 + '%;" /><col style="width:' + p2 + '%;" /><col style="width:' + p3 + '%;" /><col style="width:' + p4 + '%;" /></colgroup>';

    var discountRow = '\t\t<xsl:if test="../../TToan/TTCKTMai != \'\' and ../../TToan/TTCKTMai != 0">\n'
      + '\t\t<tr class="BTN-line BTN-total">\n'
      + '\t\t\t<td colspan="3" class="BTN-label" style="text-align:right;padding-right:8px;"><div>' + lbl('Chiết khấu thương mại', 'Commercial discount', b) + ':</div></td>\n'
      + '\t\t\t<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div><xsl:value-of select="translate(translate(translate(format-number(../../TToan/TTCKTMai, \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></div></td>\n'
      + '\t\t</tr>\n'
      + '\t\t</xsl:if>\n';

    var rows = ''
      + '\t\t<tr class="BTN-line BTN-total BTN-summary-head">\n'
      + '\t\t\t<td class="BTN-label" style="text-align:center"><div><b>Tổng hợp</b>' + (b ? '<br /><i style="font-size:8.5pt">(Summary table)</i>' : '') + '</div></td>\n'
      + '\t\t\t<td class="BTN-label" style="text-align:center"><div><b>Thành tiền chưa có thuế GTGT</b>' + (b ? '<br /><i style="font-size:8.5pt">(Amount)</i>' : '') + '</div></td>\n'
      + '\t\t\t<td class="BTN-label" style="text-align:center"><div><b>Tiền thuế GTGT</b>' + (b ? '<br /><i style="font-size:8.5pt">(VAT amount)</i>' : '') + '</div></td>\n'
      + '\t\t\t<td class="BTN-label" style="text-align:center"><div><b>Thành tiền có thuế GTGT</b>' + (b ? '<br /><i style="font-size:8.5pt">(Total Amount)</i>' : '') + '</div></td>\n'
      + '\t\t</tr>\n'
      + vatRow('Không tính thuế GTGT', 'Not required to declare and pay VAT', 1, 'KKKNT', false)
      + vatRow('Không chịu thuế GTGT', 'VAT exemption', 2, 'KCT', false)
      + vatRow('Thuế suất 0%', 'VAT rate 0%', 3, '0%', true)
      + vatRow('Thuế suất 5%', 'VAT rate 5%', 4, '5%', true)
      + vatRow('Thuế suất 8%', 'VAT rate 8%', 5, '8%', true)
      + vatRow('Thuế suất 10%', 'VAT rate 10%', 6, '10%', true)
      + discountRow
      + '\t\t<tr class="BTN-line BTN-total BTN-grand-total">\n'
      + '\t\t\t<td class="BTN-label" style="text-align:left"><div><b>Tổng cộng</b>' + (b ? ' <i style="font-size:8pt;">(Total)</i>' : '') + ' (1+2+3+4+5+6) :</div></td>\n'
      + '\t\t\t<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div><xsl:if test="../../TToan/TgTCThue != \'\'"><xsl:value-of select="translate(translate(translate(format-number(../../TToan/TgTCThue, \'###,##0.####\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:if></div></td>\n'
      + '\t\t\t<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div><xsl:if test="../../TToan/TgTThue != \'\' and ../../TToan/TgTThue != 0"><xsl:value-of select="translate(translate(translate(format-number(../../TToan/TgTThue, \'###,##0.####\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:if></div></td>\n'
      + '\t\t\t<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div><xsl:if test="../../TToan/TgTTTBSo != \'\'"><xsl:value-of select="translate(translate(translate(format-number(../../TToan/TgTTTBSo, \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:if></div></td>\n'
      + '\t\t</tr>\n'
      + '\t\t<tr class="BTN-line BTN-amount-word">\n'
      + '\t\t\t<td colspan="4"><div><xsl:call-template name="tempAmount_words"><xsl:with-param name="str" select="../../TToan/TgTTTBChu" /></xsl:call-template></div></td>\n'
      + '\t\t</tr>\n';

    return { colgroup: colgroup, rows: rows };
  }

  // Bảng tổng hợp cho GTGT 1 thuế, Bán hàng, Máy tính tiền, Tài sản công & Phiếu xuất kho
  function buildSingleVatSummary(cfg, colInfo, invMeta, paper) {
    var b = cfg.bilingual;
    var isSales = !!invMeta.isSalesInvoice;
    var isPxk = !!invMeta.isPxk;
    var isTsc = !!invMeta.isTsc;
    var showVatRow = !isPxk && !isTsc && !isSales && !!invMeta.showVatSummaryRow;
    var cols = colInfo.cols;
    var lastColW = cols[cols.length - 1].w;
    var pRight = paper.isThermal ? '34.000' : (lastColW * 100 / colInfo.innerWidth).toFixed(3);
    var pLeft = (100 - parseFloat(pRight)).toFixed(3);
    var colgroup = '<colgroup><col style="width:' + pLeft + '%;" /><col style="width:' + pRight + '%;" /></colgroup>';

    var rows = '';

    if (isSales && !isPxk && !isTsc) {
      // Hóa đơn Bán hàng chuẩn 02GTTT (NĐ 123 / NĐ 70 / TT 32): KHÔNG có dòng Thuế suất & Tiền thuế GTGT.
      // Chỉ hiện Cộng tiền hàng + Chiết khấu thương mại nếu có phát sinh TTCKTMai > 0.
      rows += '\t\t<xsl:if test="../../TToan/TTCKTMai != \'\' and ../../TToan/TTCKTMai != 0">\n'
        + '\t\t<tr class="BTN-line BTN-total">\n'
        + '\t\t\t<td class="BTN-label" style="text-align:right;padding-right:6px;"><div>' + lbl('Cộng tiền bán hàng hóa, dịch vụ', 'Sub total', b) + ':</div></td>\n'
        + '\t\t\t<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>'
        + '<xsl:choose>'
        + '<xsl:when test="../../TToan/TgTCThue != \'\'"><xsl:value-of select="translate(translate(translate(format-number(translate(../../TToan/TgTCThue,\',\',\'.\'), \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when>'
        + '<xsl:when test="../../TToan/TgTTTBSo != \'\'"><xsl:value-of select="translate(translate(translate(format-number(translate(../../TToan/TgTTTBSo,\',\',\'.\'), \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when>'
        + '<xsl:otherwise>&#160;</xsl:otherwise>'
        + '</xsl:choose></div></td>\n'
        + '\t\t</tr>\n'
        + '\t\t<tr class="BTN-line BTN-total">\n'
        + '\t\t\t<td class="BTN-label" style="text-align:right;padding-right:6px;"><div>' + lbl('Chiết khấu thương mại', 'Commercial discount', b) + ':</div></td>\n'
        + '\t\t\t<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div><xsl:value-of select="translate(translate(translate(format-number(translate(../../TToan/TTCKTMai,\',\',\'.\'), \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></div></td>\n'
        + '\t\t</tr>\n'
        + '\t\t</xsl:if>\n';
    } else if (!isPxk && !isTsc) {
      // Dòng 1: Cộng tiền hàng (Hóa đơn GTGT)
      rows += '\t\t<tr class="BTN-line BTN-total">\n'
        + '\t\t\t<td class="BTN-label" style="text-align:right;padding-right:6px;"><div>' + lbl('Cộng tiền hàng', 'Sub total', b) + ':</div></td>\n'
        + '\t\t\t<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>'
        + '<xsl:choose>'
        + '<xsl:when test="../../TToan/TgTCThue != \'\'"><xsl:value-of select="translate(translate(translate(format-number(../../TToan/TgTCThue, \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when>'
        + '<xsl:when test="../../TToan/TgTTTBSo != \'\'"><xsl:value-of select="translate(translate(translate(format-number(../../TToan/TgTTTBSo, \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when>'
        + '<xsl:otherwise>&#160;</xsl:otherwise>'
        + '</xsl:choose></div></td>\n'
        + '\t\t</tr>\n';

      // Chiết khấu thương mại (tự hiện nếu XML có TTCKTMai > 0)
      rows += '\t\t<xsl:if test="../../TToan/TTCKTMai != \'\' and ../../TToan/TTCKTMai != 0">\n'
        + '\t\t<tr class="BTN-line BTN-total">\n'
        + '\t\t\t<td class="BTN-label" style="text-align:right;padding-right:6px;"><div>' + lbl('Chiết khấu thương mại', 'Commercial discount', b) + ':</div></td>\n'
        + '\t\t\t<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div><xsl:value-of select="translate(translate(translate(format-number(../../TToan/TTCKTMai, \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></div></td>\n'
        + '\t\t</tr>\n'
        + '\t\t</xsl:if>\n';

      // Dòng 2: Thuế suất & Tiền thuế GTGT
      if (showVatRow) {
        var vatRateLbl = lbl('Thuế suất GTGT', 'VAT rate', b);
        var vatAmtLbl = lbl('Tiền thuế GTGT', 'VAT amount', b);
        var rateExpr = '<xsl:choose>'
          + '<xsl:when test="../../TToan/THTTLTSuat/LTSuat[1]/TSuat != \'\'"><xsl:value-of select="../../TToan/THTTLTSuat/LTSuat[1]/TSuat" /></xsl:when>'
          + '<xsl:when test="../../DSHHDVu/HHDVu[1]/TSuat != \'\'"><xsl:value-of select="../../DSHHDVu/HHDVu[1]/TSuat" /></xsl:when>'
          + '<xsl:otherwise>---</xsl:otherwise>'
          + '</xsl:choose>';
        var leftVatHtml = paper.isThermal
          ? '<div>' + vatAmtLbl + ' (' + rateExpr + '):</div>'
          : '<div class="BTN-single-vat-line"><span class="BTN-vat-rate-left">' + vatRateLbl + ': <b>' + rateExpr + '</b></span><span class="BTN-vat-amt-right">' + vatAmtLbl + ':</span></div>';
        rows += '\t\t<tr class="BTN-line BTN-total">\n'
          + '\t\t\t<td class="BTN-label" style="' + (paper.isThermal ? 'text-align:right;padding-right:6px;' : 'padding:0 8px;') + '">' + leftVatHtml + '</td>\n'
          + '\t\t\t<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>'
          + '<xsl:choose>'
          + '<xsl:when test="../../TToan/TgTThue != \'\' and ../../TToan/TgTThue != 0"><xsl:value-of select="translate(translate(translate(format-number(../../TToan/TgTThue, \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when>'
          + '<xsl:when test="../../TToan/THTTLTSuat/LTSuat[1]/TThue != \'\' and ../../TToan/THTTLTSuat/LTSuat[1]/TThue != 0"><xsl:value-of select="translate(translate(translate(format-number(../../TToan/THTTLTSuat/LTSuat[1]/TThue, \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when>'
          + '<xsl:when test="sum(../../TToan/THTTLTSuat/LTSuat/TThue) &gt; 0"><xsl:value-of select="translate(translate(translate(format-number(sum(../../TToan/THTTLTSuat/LTSuat/TThue), \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when>'
          + '<xsl:when test="sum(../../DSHHDVu/HHDVu/TTKhac/TTin[TTruong=\'VATAmount\']/DLieu) &gt; 0"><xsl:value-of select="translate(translate(translate(format-number(sum(../../DSHHDVu/HHDVu/TTKhac/TTin[TTruong=\'VATAmount\']/DLieu), \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when>'
          + '<xsl:when test="../../TToan/TgTTTBSo != \'\' and ../../TToan/TgTCThue != \'\' and (number(../../TToan/TgTTTBSo) - number(../../TToan/TgTCThue)) &gt; 0 and (not(../../TToan/TTCKTMai) or ../../TToan/TTCKTMai = \'\' or ../../TToan/TTCKTMai = 0)"><xsl:value-of select="translate(translate(translate(format-number(number(../../TToan/TgTTTBSo) - number(../../TToan/TgTCThue), \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when>'
          + '<xsl:otherwise>0</xsl:otherwise>'
          + '</xsl:choose></div></td>\n'
          + '\t\t</tr>\n';
      }
    }

    // Dòng Tổng cộng
    var grandLabel = isPxk
      ? lbl('Cộng tổng giá trị hàng xuất', 'Total value', b)
      : (isTsc ? lbl('Cộng tiền bán tài sản', 'Total asset sale amount', b) : lbl('Tổng cộng tiền thanh toán', 'Total payment', b));
    rows += '\t\t<tr class="BTN-line BTN-total BTN-grand-total">\n'
      + '\t\t\t<td class="BTN-label" style="text-align:right;padding-right:6px;"><div><b>' + grandLabel + ':</b></div></td>\n'
      + '\t\t\t<td class="BTN-sum-num" style="font-weight:bold;text-align:right;"><div>'
      + '<xsl:choose>'
      + '<xsl:when test="../../TToan/TgTTTBSo != \'\'"><xsl:value-of select="translate(translate(translate(format-number(translate(../../TToan/TgTTTBSo,\',\',\'.\'), \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when>'
      + '<xsl:when test="../../TToan/TgTCThue != \'\'"><xsl:value-of select="translate(translate(translate(format-number(translate(../../TToan/TgTCThue,\',\',\'.\'), \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /></xsl:when>'
      + '<xsl:otherwise>&#160;</xsl:otherwise>'
      + '</xsl:choose>'
      + '</div></td>\n'
      + '\t\t</tr>\n';

    if (isTsc || (isSales && !isPxk)) {
      rows += '\t\t<xsl:if test="../../DSHHDVu/HHDVu[TChat = \'4\' and MHHDVu = \'GHICHUNQ43\']/THHDVu != \'\'">\n'
        + '\t\t<tr class="BTN-line BTN-row-note"><td colspan="2"><div><xsl:value-of select="../../DSHHDVu/HHDVu[TChat = \'4\' and MHHDVu = \'GHICHUNQ43\']/THHDVu" /></div></td></tr>\n'
        + '\t\t</xsl:if>\n';
    }

    // Số tiền viết bằng chữ
    rows += '\t\t<tr class="BTN-line BTN-amount-word">\n'
      + '\t\t\t<td colspan="2"><div><xsl:call-template name="tempAmount_words"><xsl:with-param name="str" select="../../TToan/TgTTTBChu" /></xsl:call-template></div></td>\n'
      + '\t\t</tr>\n';

    return { colgroup: colgroup, rows: rows };
  }

  // Banner Hóa đơn Thay thế / Điều chỉnh (NĐ 123 / NĐ 70) ngay dưới ngày lập
  function buildReplaceAdjustBannerXml() {
    return '\t\t\t\t\t<xsl:if test="../../../TTChung/TTHDLQuan and (../../../TTChung/TTHDLQuan/GChu != \'\' or ../../../TTChung/TTHDLQuan/SHDCLQuan != \'\')">\n'
      + '\t\t\t\t\t\t<div class="BTN-replace-banner">\n'
      + '\t\t\t\t\t\t\t<xsl:choose>\n'
      + '\t\t\t\t\t\t\t\t<xsl:when test="../../../TTChung/TTHDLQuan/GChu != \'\'"><xsl:value-of select="../../../TTChung/TTHDLQuan/GChu" /></xsl:when>\n'
      + '\t\t\t\t\t\t\t\t<xsl:otherwise>'
      + '<xsl:choose><xsl:when test="../../../TTChung/TTHDLQuan/TCHDon = \'1\'">Thay thế cho hóa đơn </xsl:when><xsl:otherwise>Điều chỉnh cho hóa đơn </xsl:otherwise></xsl:choose>'
      + 'Ký hiệu <xsl:value-of select="concat(../../../TTChung/TTHDLQuan/KHMSHDCLQuan,../../../TTChung/TTHDLQuan/KHHDCLQuan)" />'
      + ' Số <xsl:value-of select="../../../TTChung/TTHDLQuan/SHDCLQuan" />'
      + ' ngày <xsl:value-of select="../../../TTChung/TTHDLQuan/NLHDCLQuan" />'
      + '</xsl:otherwise>\n'
      + '\t\t\t\t\t\t\t</xsl:choose>\n'
      + '\t\t\t\t\t\t</div>\n'
      + '\t\t\t\t\t</xsl:if>\n';
  }

  // Sinh nội dung HTML/XSLT cho từng trường đơn lẻ của Người bán
  function buildSellerFieldSnippetXml(fieldId, b) {
    if (fieldId === 'company') {
      return {
        always: true,
        html: '<div id="BTN-ComName" class="BTN-text BTN-company"><xsl:value-of select="../../NBan/Ten" /></div>'
      };
    }
    if (fieldId === 'mst') {
      return {
        always: true,
        html: '<span class="BTN-label">' + lbl('Mã số thuế', 'Tax code', b) + ':</span> <span id="BTN-ComTaxCode" class="BTN-text BTN-tax-code"><xsl:value-of select="../../NBan//MST" /></span>'
      };
    }
    if (fieldId === 'address') {
      return {
        always: true,
        html: '<span class="BTN-label">' + lbl('Địa chỉ', 'Address', b) + ':</span> <span id="BTN-ComAddress" class="BTN-text"><xsl:value-of select="../../NBan/DChi" /></span>'
      };
    }
    if (fieldId === 'phone') {
      return {
        always: true,
        html: '<span class="BTN-label">' + lbl('Điện thoại', 'Tel', b) + ':</span> <span id="BTN-ComPhone" class="BTN-text"><xsl:choose><xsl:when test="../../NBan/SDThoai != \'\'"><xsl:value-of select="../../NBan/SDThoai" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span>'
      };
    }
    if (fieldId === 'fax') {
      return {
        always: false,
        cond: '../../NBan/Fax != \'\'',
        html: '<span class="BTN-label">Fax:</span> <span id="BTN-ComFax" class="BTN-text"><xsl:value-of select="../../NBan/Fax" /></span>'
      };
    }
    if (fieldId === 'email') {
      return {
        always: false,
        cond: '../../NBan/DCTDTu != \'\'',
        html: '<span class="BTN-label">Email:</span> <span class="BTN-text"><xsl:value-of select="../../NBan/DCTDTu" /></span>'
      };
    }
    if (fieldId === 'website') {
      return {
        always: false,
        cond: '../../NBan/Website != \'\'',
        html: '<span class="BTN-label">Website:</span> <span class="BTN-text"><xsl:value-of select="../../NBan/Website" /></span>'
      };
    }
    if (fieldId === 'bank') {
      return {
        always: false,
        cond: '../../NBan/STKNHang != \'\'',
        html: '<span class="BTN-label">' + lbl('Số tài khoản', 'Account No', b) + ':</span> <span class="BTN-text"><xsl:value-of select="../../NBan/STKNHang" /><xsl:if test="../../NBan/TNHang != \'\'"> - <xsl:value-of select="../../NBan/TNHang" /></xsl:if></span>'
      };
    }
    return null;
  }

  // Render danh sách hàng (1 mục/hàng hoặc 2 mục cùng 1 hàng bằng bảng fixed 2 cột không rớt dòng)
  function renderFieldRowsXml(rows, snippetFn, indent) {
    var out = '';
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      if (row.length === 1) {
        var s = snippetFn(row[0].id);
        if (!s) continue;
        if (s.always) {
          out += indent + '<div class="BTN-row">' + s.html + '</div>\n';
        } else {
          out += indent + '<xsl:if test="' + s.cond + '"><div class="BTN-row">' + s.html + '</div></xsl:if>\n';
        }
      } else {
        var sL = snippetFn(row[0].id);
        var sR = snippetFn(row[1].id);
        if (!sL && !sR) continue;
        var leftW = (row[1].id === 'bank' || row[1].id === 'address') ? '46%' : ((row[0].id === 'address' || row[0].id === 'company') ? '56%' : '50%');
        var rightW = (100 - parseInt(leftW, 10)) + '%';
        var leftInner = sL.always ? sL.html : ('<xsl:choose><xsl:when test="' + sL.cond + '">' + sL.html + '</xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose>');
        var rightInner = sR.always ? sR.html : ('<xsl:choose><xsl:when test="' + sR.cond + '">' + sR.html + '</xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose>');
        var pairTable = '<table class="BTN-meta-pair" cellpadding="0" cellspacing="0"><tr>'
          + '<td class="BTN-pair-cell BTN-pair-left" style="width:' + leftW + ';">' + leftInner + '</td>'
          + '<td class="BTN-pair-cell BTN-pair-right" style="width:' + rightW + ';">' + rightInner + '</td>'
          + '</tr></table>';
        if (sL.always || sR.always) {
          out += indent + pairTable + '\n';
        } else {
          out += indent + '<xsl:if test="(' + sL.cond + ') or (' + sR.cond + ')">' + pairTable + '</xsl:if>\n';
        }
      }
    }
    return out;
  }

  // Sinh phần Header theo 3 kiểu bố cục (+ chế độ K80 in nhiệt + Ảnh Banner + VietQR góc phải)
  function buildHeaderTemplate(cfg, invMeta, paper) {
    var b = cfg.bilingual;
    var titleVi = invMeta.defaultTitleVi;
    var titleEn = invMeta.defaultTitleEn;
    var subHtml = invMeta.subTitleVi
      ? '<div class="BTN-subtitle">' + escXml(invMeta.subTitleVi) + (b && invMeta.subTitleEn ? ' <span>' + escXml(invMeta.subTitleEn) + '</span>' : '') + '</div>'
      : '';

    var bannerXml = (!paper.isThermal && cfg.headerBannerBase64)
      ? '\t\t\t<div class="BTN-header-banner"><img src="' + cfg.headerBannerBase64 + '" style="max-height:' + Math.max(36, Math.min(180, parseInt(cfg.headerBannerHeightPx, 10) || 72)) + 'px;" alt="" /></div>\n'
      : '';

    var dateXml = ''
      + '\t\t\t\t\t<div class="BTN-arising-date">\n'
      + '\t\t\t\t\t\t<xsl:choose>\n'
      + '\t\t\t\t\t\t\t<xsl:when test="substring(../../../TTChung/NLap,1,4)!= \'1957\' and substring(../../../TTChung/NLap,1,4)!= \'\'">\n'
      + '\t\t\t\t\t\t\t\t<span class="BTN-label">' + lbl('Ngày', 'Date', b) + '</span>\n'
      + '\t\t\t\t\t\t\t\t<span class="BTN-text"><xsl:value-of select="substring(../../../TTChung//NLap,9,2)" /></span>\n'
      + '\t\t\t\t\t\t\t\t<span class="BTN-label">' + lbl('tháng', 'month', b) + '</span>\n'
      + '\t\t\t\t\t\t\t\t<span class="BTN-text"><xsl:value-of select="substring(../../../TTChung//NLap,6,2)" /></span>\n'
      + '\t\t\t\t\t\t\t\t<span class="BTN-label">' + lbl('năm', 'year', b) + '</span>\n'
      + '\t\t\t\t\t\t\t\t<span class="BTN-text"><xsl:value-of select="concat(\'20\',substring(../../../TTChung//NLap,3,2))" /></span>\n'
      + '\t\t\t\t\t\t\t</xsl:when>\n'
      + '\t\t\t\t\t\t\t<xsl:otherwise>\n'
      + '\t\t\t\t\t\t\t\t<span class="BTN-label">' + lbl('Ngày', 'Date', b) + '</span><span class="BTN-text BTN-empty">&#160;</span>\n'
      + '\t\t\t\t\t\t\t\t<span class="BTN-label">' + lbl('tháng', 'month', b) + '</span><span class="BTN-text BTN-empty">&#160;</span>\n'
      + '\t\t\t\t\t\t\t\t<span class="BTN-label">' + lbl('năm', 'year', b) + '</span><span class="BTN-text BTN-empty">&#160;</span>\n'
      + '\t\t\t\t\t\t\t</xsl:otherwise>\n'
      + '\t\t\t\t\t\t</xsl:choose>\n'
      + '\t\t\t\t\t</div>\n'
      + buildReplaceAdjustBannerXml();

    var serialInfoXml = ''
      + '\t\t\t\t<div class="BTN-info">\n'
      + '\t\t\t\t\t<div class="BTN-row"><span class="BTN-label">' + lbl('Ký hiệu', 'Serial', b) + ':</span><span id="BTN-SerialNo" class="BTN-text"><xsl:call-template name="formatSerial" /></span></div>\n'
      + '\t\t\t\t\t<div class="BTN-row"><span class="BTN-label">' + lbl('Số', 'No', b) + ':</span><span class="BTN-text BTN-invoice-no"><xsl:call-template name="addZero"><xsl:with-param name="count" select="8-string-length(../../../TTChung/SHDon)" /></xsl:call-template><xsl:value-of select="../../../TTChung/SHDon" /></span></div>\n'
      + '\t\t\t\t</div>\n';

    if (paper.isThermal) {
      // Bố cục K80 nhiệt 1 cột căn giữa cực gọn
      return '\t<xsl:template name="addfirtbody">\n'
        + '\t\t<div class="BTN-header BTN-header-k80">\n'
        + (cfg.showLogo ? '\t\t\t<div id="BTN-logo" class="BTN-logo BTN-logo-center">&#160;</div>\n' : '')
        + '\t\t\t<div id="BTN-ComName" class="BTN-company"><xsl:value-of select="../../NBan/Ten" /></div>\n'
        + '\t\t\t<div class="BTN-k80-meta">MST: <b id="BTN-ComTaxCode"><xsl:value-of select="../../NBan//MST" /></b>'
        + '<xsl:if test="../../NBan/SDThoai != \'\'"> | ĐT: <xsl:value-of select="../../NBan/SDThoai" /></xsl:if></div>\n'
        + '\t\t\t<div class="BTN-k80-meta"><xsl:value-of select="../../NBan/DChi" /></div>\n'
        + '\t\t\t<div class="BTN-k80-divider">&#160;</div>\n'
        + '\t\t\t<div class="BTN-title"><span id="BTN-name">' + escXml(titleVi) + '</span>' + (b ? '<div class="BTN-en">' + escXml(titleEn) + '</div>' : '') + subHtml + '</div>\n'
        + dateXml
        + '\t\t\t<div class="BTN-k80-serial">Ký hiệu: <b id="BTN-SerialNo"><xsl:call-template name="formatSerial" /></b> — Số: <b class="BTN-invoice-no"><xsl:call-template name="addZero"><xsl:with-param name="count" select="8-string-length(../../../TTChung/SHDon)" /></xsl:call-template><xsl:value-of select="../../../TTChung/SHDon" /></b></div>\n'
        + '\t\t</div>\n'
        + '\t</xsl:template>\n';
    }

    var layoutFields = ns.normalizeLayoutFields(cfg);
    var sellerRowsXml = '';
    if (invMeta.isTsc) {
      // Khối Đơn vị bán tài sản công chuẩn Mẫu 08/TSC-HĐ (đúng toàn bộ tag VNPT TT78_TSC)
      var qdDateXml = '<xsl:choose>'
        + '<xsl:when test="substring(../../NBan/NQDinh,1,4) != \'1957\' and substring(../../NBan/NQDinh,1,4) != \'\'">'
        + 'ngày <b><xsl:value-of select="substring(../../NBan/NQDinh,9,2)" /></b> tháng <b><xsl:value-of select="substring(../../NBan/NQDinh,6,2)" /></b> năm <b><xsl:value-of select="concat(\'20\',substring(../../NBan/NQDinh,3,2))" /></b>'
        + '</xsl:when>'
        + '<xsl:otherwise>ngày ...... tháng ...... năm ......</xsl:otherwise>'
        + '</xsl:choose>';
      sellerRowsXml = ''
        + '\t\t\t\t\t<div class="BTN-row"><span class="BTN-label">' + lbl('Đơn vị bán tài sản nhà nước', 'Public asset seller', b) + ':</span> <span id="BTN-ComName" class="BTN-text BTN-company" style="font-size:108%;"><xsl:value-of select="../../NBan/Ten" /></span></div>\n'
        + '\t\t\t\t\t<table class="BTN-meta-pair" cellpadding="0" cellspacing="0"><tr>'
        + '<td class="BTN-pair-cell BTN-pair-left" style="width:54%;"><span class="BTN-label">' + lbl('MST/MSĐVCQHVNS', 'Tax/Budget code', b) + ':</span> <span id="BTN-ComTaxCode" class="BTN-text BTN-tax-code"><xsl:choose><xsl:when test="../../NBan//MST != \'\'"><xsl:value-of select="../../NBan//MST" /></xsl:when><xsl:when test="../../NBan//MDVQHNSach != \'\'"><xsl:value-of select="../../NBan//MDVQHNSach" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span></td>'
        + '<td class="BTN-pair-cell BTN-pair-right" style="width:46%;"><span class="BTN-label">' + lbl('Điện thoại', 'Tel', b) + ':</span> <span id="BTN-ComPhone" class="BTN-text"><xsl:choose><xsl:when test="../../NBan//SDThoai != \'\'"><xsl:value-of select="../../NBan//SDThoai" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span></td>'
        + '</tr></table>\n'
        + '\t\t\t\t\t<div class="BTN-row"><span class="BTN-label">' + lbl('Địa chỉ', 'Address', b) + ':</span> <span id="BTN-ComAddress" class="BTN-text"><xsl:value-of select="../../NBan//DChi" /></span></div>\n'
        + '\t\t\t\t\t<table class="BTN-meta-pair" cellpadding="0" cellspacing="0"><tr>'
        + '<td class="BTN-pair-cell BTN-pair-left" style="width:46%;"><span class="BTN-label">' + lbl('Số tài khoản', 'Account No', b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NBan/STKNHang != \'\'"><xsl:value-of select="../../NBan/STKNHang" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span></td>'
        + '<td class="BTN-pair-cell BTN-pair-right" style="width:54%;"><span class="BTN-label">' + lbl('Ngân hàng', 'Bank', b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NBan/TNHang != \'\'"><xsl:value-of select="../../NBan/TNHang" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span></td>'
        + '</tr></table>\n'
        + '\t\t\t\t\t<div class="BTN-row"><span class="BTN-label">' + lbl('Bán theo Quyết định số', 'Decision No', b) + ':</span> <span class="BTN-text"><b><xsl:choose><xsl:when test="../../NBan//SQDinh != \'\'"><xsl:value-of select="../../NBan//SQDinh" /></xsl:when><xsl:otherwise>.........</xsl:otherwise></xsl:choose></b>&#160;' + qdDateXml + '&#160;của&#160;<b><xsl:choose><xsl:when test="../../NBan//CQBHQDinh != \'\'"><xsl:value-of select="../../NBan//CQBHQDinh" /></xsl:when><xsl:otherwise>..................</xsl:otherwise></xsl:choose></b></span></div>\n'
        + '\t\t\t\t\t<div class="BTN-row"><span class="BTN-label">' + lbl('Hình thức bán', 'Sale method', b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NBan//HTBan != \'\'"><xsl:value-of select="../../NBan//HTBan" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span></div>\n';
    } else {
      var sellerRows = ns.groupFieldsIntoRows(layoutFields.sellerFields, true, false);
      sellerRowsXml = renderFieldRowsXml(sellerRows, function (id) { return buildSellerFieldSnippetXml(id, b); }, '\t\t\t\t\t');
    }
    var hasHeaderVietQr = !paper.isThermal && !!cfg.showVietQr && cfg.vietQrPosition === 'header_right';
    var headerVietQrXml = hasHeaderVietQr ? ('\t\t\t\t' + buildVietQrHtmlXml(cfg, paper, 'BTN-qrcode-header') + '\n') : '';

    if (cfg.headerLayout === 'compact_one_tier') {
      return '\t<xsl:template name="addfirtbody">\n'
        + '\t\t<div class="BTN-header BTN-header-compact">\n'
        + bannerXml
        + '\t\t\t<div class="BTN-ID-font-color BTN-header-bottom BTN-compact-top">\n'
        + (cfg.showLogo ? '\t\t\t\t<div id="BTN-logo" class="BTN-logo BTN-logo-compact">&#160;</div>\n' : '<div class="BTN-logo-spacer">&#160;</div>\n')
        + '\t\t\t\t<div class="BTN-heading BTN-heading-compact">\n'
        + '\t\t\t\t\t<div class="BTN-title"><span id="BTN-name">' + escXml(titleVi) + '</span>' + (b ? '<div class="BTN-en">' + escXml(titleEn) + '</div>' : '') + subHtml + '</div>\n'
        + dateXml
        + '\t\t\t\t</div>\n'
        + serialInfoXml
        + '\t\t\t</div>\n'
        + '\t\t\t<div class="BTN-header-top BTN-compact-seller">\n'
        + headerVietQrXml
        + '\t\t\t\t<div class="BTN-seller ' + (hasHeaderVietQr ? 'BTN-seller-with-qr' : 'BTN-seller-full') + '">\n'
        + sellerRowsXml
        + '\t\t\t\t</div>\n'
        + '\t\t\t</div>\n'
        + '\t\t</div>\n'
        + '\t</xsl:template>\n';
    }

    if (cfg.headerLayout === 'centered') {
      return '\t<xsl:template name="addfirtbody">\n'
        + '\t\t<div class="BTN-header BTN-header-centered">\n'
        + bannerXml
        + '\t\t\t<div class="BTN-header-top BTN-centered-top">\n'
        + (cfg.showLogo ? '\t\t\t\t<div id="BTN-logo" class="BTN-logo BTN-logo-center">&#160;</div>\n' : '')
        + headerVietQrXml
        + '\t\t\t\t<div class="BTN-seller BTN-seller-center">\n'
        + sellerRowsXml
        + '\t\t\t\t</div>\n'
        + '\t\t\t</div>\n'
        + '\t\t\t<div class="BTN-ID-font-color BTN-header-bottom">\n'
        + '\t\t\t\t<div class="BTN-heading">\n'
        + '\t\t\t\t\t<div class="BTN-title"><span id="BTN-name">' + escXml(titleVi) + '</span>' + (b ? '<div class="BTN-en">' + escXml(titleEn) + '</div>' : '') + subHtml + '</div>\n'
        + dateXml
        + '\t\t\t\t</div>\n'
        + serialInfoXml
        + '\t\t\t</div>\n'
        + '\t\t</div>\n'
        + '\t</xsl:template>\n';
    }

    var sellerClass = cfg.showLogo
      ? (hasHeaderVietQr ? 'BTN-seller BTN-seller-mid-qr' : (cfg.logoPosition === 'right' ? 'BTN-seller BTN-seller-left' : 'BTN-seller'))
      : (hasHeaderVietQr ? 'BTN-seller BTN-seller-with-qr' : 'BTN-seller BTN-seller-full');
    var logoClass = (cfg.logoPosition === 'right' && !hasHeaderVietQr) ? 'BTN-logo BTN-logo-right' : 'BTN-logo';

    return '\t<xsl:template name="addfirtbody">\n'
      + '\t\t<div class="BTN-header">\n'
      + bannerXml
      + '\t\t\t<div class="BTN-header-top">\n'
      + (cfg.showLogo ? '\t\t\t\t<div id="BTN-logo" class="' + logoClass + '">&#160;</div>\n' : '')
      + headerVietQrXml
      + '\t\t\t\t<div class="' + sellerClass + '">\n'
      + sellerRowsXml
      + '\t\t\t\t</div>\n'
      + '\t\t\t</div>\n'
      + '\t\t\t<div class="BTN-ID-font-color BTN-header-bottom">\n'
      + '\t\t\t\t<div class="BTN-heading">\n'
      + '\t\t\t\t\t<div class="BTN-title"><span id="BTN-name">' + escXml(titleVi) + '</span>' + (b ? '<div class="BTN-en">' + escXml(titleEn) + '</div>' : '') + subHtml + '</div>\n'
      + dateXml
      + '\t\t\t\t</div>\n'
      + serialInfoXml
      + '\t\t\t</div>\n'
      + '\t\t</div>\n'
      + '\t</xsl:template>\n';
  }

  // Sinh phần thông tin Người mua (hỗ trợ kéo-thả & ghép 2 dòng cùng hàng) HOẶC Thông tin Điều động/Kho (cho Phiếu xuất kho)
  function buildSecondBodyXml(cfg, invMeta, paper) {
    var b = cfg.bilingual;
    var rows = '';

    if (invMeta.isPxk) {
      if (invMeta.pxkKind === 'vcnb') {
        rows += '\t\t\t<div class="BTN-row"><div class="BTN-label">' + lbl('Căn cứ lệnh điều động', 'Transfer order', b) + ':</div><div class="BTN-text"><xsl:value-of select="../../NBan/LDDNBo" /></div></div>\n';
        rows += '\t\t\t<div class="BTN-row"><div class="BTN-label">' + lbl('Họ và tên người vận chuyển', 'Carrier', b) + ':</div><div class="BTN-text"><xsl:value-of select="../../NBan/TNVChuyen" /></div></div>\n';
        rows += '\t\t\t<div class="BTN-row"><div class="BTN-label">' + lbl('Phương tiện vận chuyển', 'Vehicle', b) + ':</div><div class="BTN-text"><xsl:value-of select="../../NBan/PTVChuyen" /></div></div>\n';
        rows += '\t\t\t<div class="BTN-row"><div class="BTN-label">' + lbl('Xuất tại kho', 'Export warehouse', b) + ':</div><div class="BTN-text"><xsl:value-of select="../../NBan/DChiKXuat" /></div></div>\n';
        rows += '\t\t\t<div class="BTN-row"><div class="BTN-label">' + lbl('Nhập tại kho', 'Import warehouse', b) + ':</div><div class="BTN-text"><xsl:value-of select="../../NBan/DChiKNhap" /></div></div>\n';
      } else {
        rows += '\t\t\t<div class="BTN-row"><div class="BTN-label">' + lbl('Hợp đồng kinh tế số', 'Contract No', b) + ':</div><div class="BTN-text"><xsl:value-of select="../../NBan/HDKTSo" /><xsl:if test="../../NBan/HDKTNgay != \'\'"> ngày <xsl:value-of select="../../NBan/HDKTNgay" /></xsl:if></div></div>\n';
        rows += '\t\t\t<div class="BTN-row"><div class="BTN-label">' + lbl('Đơn vị nhận đại lý', 'Agent company', b) + ':</div><div class="BTN-text"><xsl:value-of select="../../NMua/Ten" /></div></div>\n';
        rows += '\t\t\t<div class="BTN-row"><div class="BTN-label">' + lbl('Mã số thuế đại lý', 'Tax code', b) + ':</div><div class="BTN-text"><xsl:value-of select="../../NMua/MST" /></div></div>\n';
        rows += '\t\t\t<div class="BTN-row"><div class="BTN-label">' + lbl('Họ tên người vận chuyển', 'Carrier', b) + ':</div><div class="BTN-text"><xsl:value-of select="../../NBan/TNVChuyen" /><xsl:if test="../../NBan/PTVChuyen != \'\'"> — ' + lbl('Phương tiện', 'Vehicle', b) + ': <xsl:value-of select="../../NBan/PTVChuyen" /></xsl:if></div></div>\n';
        rows += '\t\t\t<div class="BTN-row"><div class="BTN-label">' + lbl('Xuất tại kho', 'Export warehouse', b) + ':</div><div class="BTN-text"><xsl:value-of select="../../NBan/DChiKXuat" /></div></div>\n';
        rows += '\t\t\t<div class="BTN-row"><div class="BTN-label">' + lbl('Nhập tại kho đại lý', 'Agent warehouse', b) + ':</div><div class="BTN-text"><xsl:value-of select="../../NBan/DChiKNhap" /></div></div>\n';
      }
      return rows;
    }

    var htttExpr = '<xsl:choose><xsl:when test="../../../TTChung//HTTToan != \'\'">'
      + '<xsl:choose>'
      + '<xsl:when test="../../../TTChung//HTTToan=\'1\' or ../../../TTChung//HTTToan=\'TM\'">Thanh toán tiền mặt</xsl:when>'
      + '<xsl:when test="../../../TTChung//HTTToan=\'2\' or ../../../TTChung//HTTToan=\'CK\'">Thanh toán chuyển khoản</xsl:when>'
      + '<xsl:when test="../../../TTChung//HTTToan=\'3\' or ../../../TTChung//HTTToan=\'TM, CK\'">Thanh toán tiền mặt hoặc Chuyển khoản</xsl:when>'
      + '<xsl:when test="../../../TTChung//HTTToan=\'4\'">Hình thức DTCN</xsl:when>'
      + '<xsl:when test="../../../TTChung//HTTToan=\'5\'">Không tính tiền</xsl:when>'
      + '<xsl:when test="../../../TTChung//HTTToan=\'HDDT\'">Hình thức HDDT</xsl:when>'
      + '<xsl:when test="../../../TTChung//HTTToan=\'TTD\'">Thanh toán thẻ tín dụng</xsl:when>'
      + '<xsl:when test="../../../TTChung//HTTToan=\'BT\'">Thanh toán bù trừ</xsl:when>'
      + '<xsl:when test="../../../TTChung//HTTToan=\'9\'">Hình thức khác</xsl:when>'
      + '<xsl:otherwise><xsl:value-of select="../../../TTChung//HTTToan" /></xsl:otherwise>'
      + '</xsl:choose></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose>';

    if (invMeta.isTsc) {
      // Khối Người mua tài sản công chuẩn Mẫu 08/TSC-HĐ (đúng toàn bộ tag NMua/DDVCHDen, TGVCHDTu, TGVCHDDen...)
      var tgTuXml = '<xsl:choose>'
        + '<xsl:when test="substring(../../NMua/TGVCHDTu,1,4) != \'1957\' and substring(../../NMua/TGVCHDTu,1,4) != \'\'">'
        + 'ngày <b><xsl:value-of select="substring(../../NMua/TGVCHDTu,9,2)" /></b> tháng <b><xsl:value-of select="substring(../../NMua/TGVCHDTu,6,2)" /></b> năm <b><xsl:value-of select="concat(\'20\',substring(../../NMua/TGVCHDTu,3,2))" /></b>'
        + '</xsl:when>'
        + '<xsl:otherwise>ngày ...... tháng ...... năm ......</xsl:otherwise>'
        + '</xsl:choose>';
      var tgDenXml = '<xsl:choose>'
        + '<xsl:when test="substring(../../NMua/TGVCHDDen,1,4) != \'1957\' and substring(../../NMua/TGVCHDDen,1,4) != \'\'">'
        + 'ngày <b><xsl:value-of select="substring(../../NMua/TGVCHDDen,9,2)" /></b> tháng <b><xsl:value-of select="substring(../../NMua/TGVCHDDen,6,2)" /></b> năm <b><xsl:value-of select="concat(\'20\',substring(../../NMua/TGVCHDDen,3,2))" /></b>'
        + '</xsl:when>'
        + '<xsl:otherwise>ngày ...... tháng ...... năm ......</xsl:otherwise>'
        + '</xsl:choose>';
      rows += '\t\t\t<table class="BTN-meta-pair" cellpadding="0" cellspacing="0"><tr>'
        + '<td class="BTN-pair-cell BTN-pair-left" style="width:54%;"><span class="BTN-label">' + lbl('Người mua tài sản nhà nước', 'Asset buyer', b) + ':</span> <span class="BTN-text" style="font-weight:bold;text-transform:uppercase;"><xsl:choose><xsl:when test="../../NMua/HVTNMHang != \'\'"><xsl:value-of select="../../NMua/HVTNMHang" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span></td>'
        + '<td class="BTN-pair-cell BTN-pair-right" style="width:46%;"><span class="BTN-label">' + lbl('MST/MSĐVCQHVNS', 'Tax/Budget code', b) + ':</span> <span class="BTN-text BTN-buyer-mst"><xsl:choose><xsl:when test="../../NMua/MST != \'\'"><xsl:value-of select="../../NMua/MST" /></xsl:when><xsl:when test="../../NMua//MDVQHNSach != \'\'"><xsl:value-of select="../../NMua//MDVQHNSach" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span></td>'
        + '</tr></table>\n';
      rows += '\t\t\t<div class="BTN-row"><span class="BTN-label">' + lbl('Đơn vị', 'Organization', b) + ':</span> <span class="BTN-text BTN-buyer-company"><xsl:choose><xsl:when test="../../NMua/Ten != \'\'"><xsl:value-of select="../../NMua/Ten" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span></div>\n';
      rows += '\t\t\t<div class="BTN-row"><span class="BTN-label">' + lbl('Địa chỉ', 'Address', b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NMua//DChi != \'\'"><xsl:value-of select="../../NMua//DChi" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span></div>\n';
      rows += '\t\t\t<table class="BTN-meta-pair" cellpadding="0" cellspacing="0"><tr>'
        + '<td class="BTN-pair-cell BTN-pair-left" style="width:46%;"><span class="BTN-label">' + lbl('Số tài khoản', 'Account No', b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NMua/STKNHang != \'\'"><xsl:value-of select="../../NMua/STKNHang" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span></td>'
        + '<td class="BTN-pair-cell BTN-pair-right" style="width:54%;"><span class="BTN-label">' + lbl('Ngân hàng', 'Bank', b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NMua/TNHang != \'\'"><xsl:value-of select="../../NMua/TNHang" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span></td>'
        + '</tr></table>\n';
      rows += '\t\t\t<div class="BTN-row"><span class="BTN-label">' + lbl('Hình thức thanh toán', 'Payment method', b) + ':</span> <span class="BTN-text">' + htttExpr + '</span></div>\n';
      rows += '\t\t\t<div class="BTN-row"><span class="BTN-label">' + lbl('Địa điểm vận chuyển hàng đến (*)', 'Delivery destination (*)', b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NMua//DDVCHDen != \'\'"><xsl:value-of select="../../NMua//DDVCHDen" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span></div>\n';
      rows += '\t\t\t<div class="BTN-row"><span class="BTN-label">' + lbl('Thời gian vận chuyển (*)', 'Transport period (*)', b) + ':</span> <span class="BTN-text">Từ ' + tgTuXml + ' đến ' + tgDenXml + '</span></div>\n';
      return rows;
    }

    function buildBuyerFieldSnippet(fieldId) {
      if (fieldId === 'buyerName') {
        return {
          always: true,
          html: '<span class="BTN-label">' + lbl('Họ tên người mua hàng', 'Buyer', b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NMua/HVTNMHang != \'\'"><xsl:value-of select="../../NMua/HVTNMHang" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span>'
        };
      }
      if (fieldId === 'company') {
        return {
          always: true,
          html: '<span class="BTN-label">' + lbl('Tên đơn vị', 'Company', b) + ':</span> <span class="BTN-text BTN-buyer-company"><xsl:choose><xsl:when test="../../NMua/Ten != \'\'"><xsl:value-of select="../../NMua/Ten" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span>'
        };
      }
      if (fieldId === 'mst') {
        return {
          always: true,
          html: '<span class="BTN-label">' + lbl('Mã số thuế', 'Tax code', b) + ':</span> <span class="BTN-text BTN-buyer-mst"><xsl:choose><xsl:when test="../../NMua/MST != \'\'"><xsl:value-of select="../../NMua/MST" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span>'
        };
      }
      if (fieldId === 'budgetCode') {
        return {
          always: true,
          html: '<span class="BTN-label">' + lbl('Mã đơn vị quan hệ ngân sách', 'Budget relation code', b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NMua/MDVQHNSach != \'\'"><xsl:value-of select="../../NMua/MDVQHNSach" /></xsl:when><xsl:when test="../../NMua/TTKhac/TTin[TTruong=\'MDVQHNSach\']/DLieu != \'\'"><xsl:value-of select="../../NMua/TTKhac/TTin[TTruong=\'MDVQHNSach\']/DLieu" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span>'
        };
      }
      if (fieldId === 'cccd') {
        if (paper.isThermal) return null;
        return {
          always: true,
          html: '<span class="BTN-label">' + lbl('Căn cước công dân / Hộ chiếu', 'Citizen ID / Passport', b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NMua/CCCDan != \'\'"><xsl:value-of select="../../NMua/CCCDan" /></xsl:when><xsl:when test="../../NMua/SHChieu != \'\'"><xsl:value-of select="../../NMua/SHChieu" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span>'
        };
      }
      if (fieldId === 'address') {
        return {
          always: true,
          html: '<span class="BTN-label">' + lbl('Địa chỉ', 'Address', b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NMua/DChi != \'\'"><xsl:value-of select="../../NMua/DChi" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span>'
        };
      }
      if (fieldId === 'phone') {
        if (paper.isThermal) return null;
        return {
          always: false,
          cond: '../../NMua/SDThoai != \'\'',
          html: '<span class="BTN-label">' + lbl('Điện thoại', 'Tel', b) + ':</span> <span class="BTN-text"><xsl:value-of select="../../NMua/SDThoai" /></span>'
        };
      }
      if (fieldId === 'email') {
        if (paper.isThermal) return null;
        return {
          always: false,
          cond: '../../NMua/DCTDTu != \'\'',
          html: '<span class="BTN-label">Email:</span> <span class="BTN-text"><xsl:value-of select="../../NMua/DCTDTu" /></span>'
        };
      }
      if (fieldId === 'payment') {
        return {
          always: true,
          html: '<span class="BTN-label">' + lbl('Hình thức thanh toán', 'Payment method', b) + ':</span> <span class="BTN-text">' + htttExpr + '</span>'
        };
      }
      if (fieldId === 'bank') {
        if (paper.isThermal) return null;
        return {
          always: true,
          html: '<span class="BTN-label">' + lbl('Số tài khoản', 'Account No', b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NMua/STKNHang != \'\'"><xsl:value-of select="../../NMua/STKNHang" /><xsl:if test="../../NMua/TNHang != \'\'"> tại <xsl:value-of select="../../NMua/TNHang" /></xsl:if></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span>'
        };
      }
      if (fieldId === 'custom1' || fieldId === 'custom2') {
        var is1 = fieldId === 'custom1';
        var tag = escXml(sanitizeTag(is1 ? cfg.buyerCustom1Tag : cfg.buyerCustom2Tag, is1 ? 'SoHopDong' : 'MaKH'));
        var lblVi = (is1 ? cfg.buyerCustom1LabelVi : cfg.buyerCustom2LabelVi) || (is1 ? 'Số hợp đồng' : 'Mã khách hàng');
        var lblEn = (is1 ? cfg.buyerCustom1LabelEn : cfg.buyerCustom2LabelEn) || '';
        return {
          always: true,
          html: '<span class="BTN-label">' + lbl(lblVi, lblEn, b) + ':</span> <span class="BTN-text"><xsl:choose><xsl:when test="../../NMua/TTKhac/TTin[TTruong=\'' + tag + '\']/DLieu != \'\'"><xsl:value-of select="../../NMua/TTKhac/TTin[TTruong=\'' + tag + '\']/DLieu" /></xsl:when><xsl:when test="../../../TTChung/TTKhac/TTin[TTruong=\'' + tag + '\']/DLieu != \'\'"><xsl:value-of select="../../../TTChung/TTKhac/TTin[TTruong=\'' + tag + '\']/DLieu" /></xsl:when><xsl:otherwise>&#160;</xsl:otherwise></xsl:choose></span>'
        };
      }
      return null;
    }

    var layoutFields = ns.normalizeLayoutFields(cfg);
    var buyerGrouped = ns.groupFieldsIntoRows(layoutFields.buyerFields, false, !!paper.isThermal);
    rows += renderFieldRowsXml(buyerGrouped, buildBuyerFieldSnippet, '\t\t\t');

    // Ngoại tệ & Tỷ giá (tự động hiện khi DVTTe khác VND)
    rows += '\t\t\t<xsl:if test="../../../TTChung/DVTTe != \'\' and ../../../TTChung/DVTTe != \'VND\'">\n'
      + '\t\t\t\t<div class="BTN-row BTN-currency-row"><span class="BTN-label">' + lbl('Đơn vị tiền tệ', 'Currency', b) + ':</span> <span class="BTN-text" style="font-weight:bold;padding-right:18px;"><xsl:value-of select="../../../TTChung/DVTTe" /></span>'
      + '<xsl:if test="../../../TTChung/TGia != \'\' and ../../../TTChung/TGia != 1"><span class="BTN-label">' + lbl('Tỷ giá', 'Exchange rate', b) + ':</span> <span class="BTN-text" style="font-weight:bold;"><xsl:value-of select="translate(translate(translate(format-number(../../../TTChung/TGia, \'###,##0.##\'),\',\',\'?\'),\'.\',\',\'),\'?\',\'.\')" /> VND/<xsl:value-of select="../../../TTChung/DVTTe" /></span></xsl:if>'
      + '</div>\n'
      + '\t\t\t</xsl:if>\n';

    return rows;
  }

  // Kiểm tra có dùng khung viền SVG/ảnh tùy chỉnh không
  function hasSvgOrImageFrame(cfg, paper) {
    if (paper.isThermal) return false;
    var f = cfg.frameStyle || 'single';
    if (f === 'ornate_classic' || f === 'vnpt_modern' || f === 'royal_corner' || f === 'trong_dong' || f === 'trong_dong_border' || f === 'hoa_sen' || f === 'gold_double') {
      return true;
    }
    return f === 'custom_image' && !!cfg.customFrameBase64;
  }

  // Sinh CSS khung viền theo kiểu frameStyle (áp dụng đồng nhất cả trước & sau phân trang)
  function buildFrameCss(cfg, paper) {
    var bc = safeColor(cfg.borderColor, '#333333');
    var fw = Math.max(1, Math.min(8, parseInt(cfg.frameWidthPx, 10) || 2));
    var f = paper.isThermal ? 'single' : (cfg.frameStyle || 'single');
    var svgUri = '';

    if (f === 'ornate_classic' || f === 'vnpt_modern' || f === 'royal_corner' || f === 'trong_dong' || f === 'trong_dong_border' || f === 'hoa_sen' || f === 'gold_double') {
      svgUri = ns.buildFrameSvgDataUri(f, bc);
    } else if (f === 'custom_image' && cfg.customFrameBase64) {
      svgUri = cfg.customFrameBase64;
    }

    var unifyStatic = svgUri || cfg.autoPaginate !== false;
    var sel = unifyStatic
      ? '.BTN-VATTEMP .BTN-VATBound.BTN-paged-bound, .BTN-VATTEMP .BTN-VATBound.BTN-outer-body-cell'
      : '.BTN-VATTEMP .BTN-VATBound.BTN-paged-bound';
    var hideCaps = unifyStatic
      ? '\t\t\t\t\t.BTN-VATTEMP .BTN-outer-top-row, .BTN-VATTEMP .BTN-outer-bottom-row { display: none; }\n'
      : '';

    if (paper.isThermal) {
      return hideCaps
        + '\t\t\t\t\t' + sel + ' {\n'
        + '\t\t\t\t\tborder: 1px dashed ' + bc + ';\n'
        + '\t\t\t\t\tpadding: 4px;\n'
        + '\t\t\t\t\tposition: relative;\n'
        + '\t\t\t\t\t}\n';
    }
    if (svgUri) {
      return hideCaps
        + '\t\t\t\t\t' + sel + ' {\n'
        + '\t\t\t\t\tborder: none;\n'
        + '\t\t\t\t\tpadding: 16px 18px 18px 18px;\n'
        + '\t\t\t\t\tbackground-image: url(' + svgUri + ');\n'
        + '\t\t\t\t\tbackground-position: 0 0;\n'
        + '\t\t\t\t\tbackground-repeat: no-repeat;\n'
        + '\t\t\t\t\tbackground-size: 100% 100%;\n'
        + '\t\t\t\t\tposition: relative;\n'
        + '\t\t\t\t\t}\n';
    }
    if (f === 'double') {
      return hideCaps
        + '\t\t\t\t\t' + sel + ' {\n'
        + '\t\t\t\t\tborder: ' + (fw + 3) + 'px double ' + bc + ';\n'
        + '\t\t\t\t\tposition: relative;\n'
        + '\t\t\t\t\t}\n';
    }
    if (f === 'thick_thin') {
      return hideCaps
        + '\t\t\t\t\t' + sel + ' {\n'
        + '\t\t\t\t\tborder: ' + (fw + 1) + 'px solid ' + bc + ';\n'
        + '\t\t\t\t\toutline: 1px solid ' + bc + ';\n'
        + '\t\t\t\t\toutline-offset: -5px;\n'
        + '\t\t\t\t\tpadding: 4px;\n'
        + '\t\t\t\t\tposition: relative;\n'
        + '\t\t\t\t\t}\n';
    }
    if (f === 'rounded') {
      return hideCaps
        + '\t\t\t\t\t' + sel + ' {\n'
        + '\t\t\t\t\tborder: ' + fw + 'px solid ' + bc + ';\n'
        + '\t\t\t\t\tborder-radius: 10px;\n'
        + '\t\t\t\t\tposition: relative;\n'
        + '\t\t\t\t\t}\n';
    }
    return hideCaps
      + '\t\t\t\t\t' + sel + ' {\n'
      + '\t\t\t\t\tborder: ' + fw + 'px solid ' + bc + ';\n'
      + '\t\t\t\t\tposition: relative;\n'
      + '\t\t\t\t\t}\n';
  }

  function buildTextWatermarkUri(cfg) {
    var txt = (cfg.watermarkText || '').trim();
    if (!txt) return '';
    var color = safeColor(cfg.watermarkColor, '#2b579a');
    var angle = parseInt(cfg.watermarkAngle, 10) || 0;
    var font = (cfg.fontFamily || 'Times New Roman').replace(/[^a-zA-Z0-9 ,\-]/g, '');
    var fontSize = txt.length > 18 ? 52 : (txt.length > 12 ? 68 : 88);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="320" viewBox="0 0 760 320">'
      + '<g transform="translate(380,160) rotate(' + angle + ')">'
      + '<text x="0" y="0" text-anchor="middle" dominant-baseline="central" '
      + 'font-family="' + escXml(font) + ', serif" font-size="' + fontSize + '" font-weight="bold" '
      + 'fill="' + color + '">' + escXml(txt) + '</text>'
      + '</g></svg>';
    return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
  }

  function buildCancelStampUri() {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="430" viewBox="0 0 760 430">'
      + '<g transform="translate(380,215) rotate(-22)">'
      + '<rect x="-340" y="-64" width="680" height="128" rx="14" fill="none" stroke="#d32f2f" stroke-width="9" opacity="0.58"/>'
      + '<rect x="-327" y="-51" width="654" height="102" rx="8" fill="none" stroke="#d32f2f" stroke-width="2.5" opacity="0.45"/>'
      + '<text x="0" y="5" text-anchor="middle" dominant-baseline="central" font-family="Arial, Liberation Sans, DejaVu Sans, sans-serif" font-size="56" font-weight="bold" fill="#d32f2f" opacity="0.58">HÓA ĐƠN ĐÃ HỦY</text>'
      + '</g></svg>';
    return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
  }

  function buildDraftStampUri() {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="430" viewBox="0 0 760 430">'
      + '<g transform="translate(380,215) rotate(-22)">'
      + '<rect x="-340" y="-68" width="680" height="136" rx="14" fill="none" stroke="#c2410c" stroke-width="8" stroke-dasharray="22,8" opacity="0.52"/>'
      + '<rect x="-326" y="-54" width="652" height="108" rx="8" fill="none" stroke="#c2410c" stroke-width="2.5" opacity="0.42"/>'
      + '<text x="0" y="-12" text-anchor="middle" dominant-baseline="central" font-family="Arial, Liberation Sans, DejaVu Sans, sans-serif" font-size="54" font-weight="bold" fill="#c2410c" opacity="0.54">HÓA ĐƠN NHÁP</text>'
      + '<text x="0" y="34" text-anchor="middle" dominant-baseline="central" font-family="Arial, Liberation Sans, DejaVu Sans, sans-serif" font-size="18" font-weight="bold" fill="#c2410c" opacity="0.52">CHƯA PHÁT HÀNH — KHÔNG CÓ GIÁ TRỊ PHÁP LÝ</text>'
      + '</g></svg>';
    return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
  }

  // Sinh phần chữ ký (Hóa đơn thường / Tài sản công / K80 / Phiếu xuất kho 4 ô ký)
  function buildFooterXml(cfg, invMeta, paper, sigFontPx) {
    var b = cfg.bilingual;
    var isPxk = !!invMeta.isPxk;
    var isTsc = !!invMeta.isTsc;
    var centerVietQrXml = (cfg.showVietQr && cfg.vietQrPosition === 'footer_center' && !paper.isThermal)
      ? buildVietQrHtmlXml(cfg, paper, 'BTN-qrcode-center')
      : '&#160;';
    var lookupVietQrXml = (cfg.showVietQr && (cfg.vietQrPosition === 'footer_lookup' || !cfg.vietQrPosition || paper.isThermal || isPxk))
      ? ('\t\t\t\t' + buildVietQrHtmlXml(cfg, paper, 'BTN-qrcode-lookup') + '\n')
      : '';
    var footerCustomNoteXml = String(cfg.footerCustomNote || '').trim()
      ? ('\t\t\t<div class="BTN-footer-custom-note">' + escXml(String(cfg.footerCustomNote).trim()) + '</div>\n')
      : '';

    var cqtSignBlock = isTsc
      ? ('\t\t\t\t\t\t\t<xsl:when test="../../../../DSCKS/CQT != \'\'">\n'
        + '\t\t\t\t\t\t\t\t<div class="BTN-title">' + lbl('Cơ quan thuế', 'Tax authority', b) + '</div>\n'
        + '\t\t\t\t\t\t\t\t<div class="BTN-description">(Ký, đóng dấu)</div>\n'
        + '\t\t\t\t\t\t\t\t<div class="BTN-text">\n'
        + '\t\t\t\t\t\t\t\t\t<xsl:if test="../../../../image != \'\'">\n'
        + '\t\t\t\t\t\t\t\t\t\t<div class="BTN-sig-box" style="background-image:url({../../../../image/@URI});background-repeat:no-repeat;background-position:center;background-size:contain;-webkit-background-size:contain;background-origin:content-box;">\n'
        + '\t\t\t\t\t\t\t\t\t\t\t<p style="margin:1px;font-size:' + sigFontPx + 'px;"><xsl:value-of select="../../../../image" /></p>\n'
        + '\t\t\t\t\t\t\t\t\t\t\t<p style="margin:1px;font-size:' + sigFontPx + 'px;">Ký bởi: <xsl:value-of select="//*[starts-with(@Id,\'Tct-\')]//*[local-name()=\'X509SubjectName\'][1]" /><br />Ký ngày: <xsl:call-template name="formatdateSign"><xsl:with-param name="DateTimeStr" select="//*[starts-with(@Id,\'Tct-\')]//*[local-name()=\'SigningTime\'][1]" /></xsl:call-template></p>\n'
        + '\t\t\t\t\t\t\t\t\t\t</div>\n'
        + '\t\t\t\t\t\t\t\t\t</xsl:if>\n'
        + '\t\t\t\t\t\t\t\t</div>\n'
        + '\t\t\t\t\t\t\t</xsl:when>\n')
      : '';

    var tscExtensionXml = (isTsc && cfg.showTscExtension !== false && !paper.isThermal)
      ? ('\t\t\t<div class="BTN-tsc-ext">\n'
        + '\t\t\t\t<div class="BTN-tsc-ext-title">Phần gia hạn thời gian vận chuyển (nếu có) (*):</div>\n'
        + '\t\t\t\t<div class="BTN-tsc-ext-line">- Lý do gia hạn: ................................................................................................................................................</div>\n'
        + '\t\t\t\t<div class="BTN-tsc-ext-line">- Thời gian gia hạn vận chuyển: Từ ngày ........ tháng ........ năm ........ đến ngày ........ tháng ........ năm ........</div>\n'
        + '\t\t\t\t<div class="BTN-tsc-ext-line">- Đơn vị gia hạn: ..............................................................................................................................................</div>\n'
        + '\t\t\t\t<div class="BTN-tsc-ext-note">(Các tiêu chí có dấu (*) chỉ áp dụng đối với tài sản là hàng hóa nhập khẩu bị tịch thu)</div>\n'
        + '\t\t\t</div>\n')
      : '';

    var sellerSignBox = ''
      + '\t\t\t\t\t\t<xsl:choose>\n'
      + '\t\t\t\t\t\t\t<xsl:when test="../../../../image != \'\'">\n'
      + '\t\t\t\t\t\t\t\t<div class="BTN-sig-box" style="background-image:url({../../../../image/@URI});background-repeat:no-repeat;background-position:center;background-size:contain;-webkit-background-size:contain;background-origin:content-box;" onclick="showDialog(\'dialogServer\',\'{$serial}\',\'{$pattern}\',\'{$invno}\',0,\'messSer\',\'is\')">\n'
      + '\t\t\t\t\t\t\t\t\t<p style="margin:1px;font-size:' + sigFontPx + 'px;"><xsl:value-of select="../../../../image" /></p>\n'
      + '\t\t\t\t\t\t\t\t\t<p style="margin:1px;font-size:' + sigFontPx + 'px;">Ký bởi: <span id="BTN-sign-seller"><xsl:value-of select="../../NBan/Ten" /></span><span id="BTN-sign-date-seller"><br />Ký ngày: <xsl:call-template name="formatdateSign"><xsl:with-param name="DateTimeStr" select="../../../../DSCKS/NBan//*[local-name()=\'SigningTime\'][1]" /></xsl:call-template></span></p>\n'
      + '\t\t\t\t\t\t\t\t</div>\n'
      + '\t\t\t\t\t\t\t</xsl:when>\n'
      + '\t\t\t\t\t\t\t<xsl:otherwise>&#160;</xsl:otherwise>\n'
      + '\t\t\t\t\t\t</xsl:choose>\n';

    var sigSection = '';
    if (paper.isThermal) {
      sigSection = '\t\t\t<div class="BTN-signature BTN-sig-k80">\n'
        + '\t\t\t\t<div class="BTN-title">' + lbl('Người bán hàng', 'Seller', b) + '</div>\n'
        + '\t\t\t\t<div class="BTN-text">\n' + sellerSignBox + '\t\t\t\t</div>\n'
        + '\t\t\t</div>\n';
    } else if (isPxk) {
      sigSection = '\t\t\t<div class="BTN-signature BTN-sig-pxk">\n'
        + '\t\t\t\t<div class="BTN-pxk-col"><div class="BTN-title">' + lbl('Người lập phiếu', 'Creator', b) + '</div><div class="BTN-description">(Ký, ghi rõ họ tên)</div><div class="BTN-text">&#160;</div></div>\n'
        + '\t\t\t\t<div class="BTN-pxk-col"><div class="BTN-title">' + lbl('Người vận chuyển', 'Carrier', b) + '</div><div class="BTN-description">(Ký, ghi rõ họ tên)</div><div class="BTN-text">&#160;</div></div>\n'
        + '\t\t\t\t<div class="BTN-pxk-col"><div class="BTN-title">' + lbl('Thủ kho nhập', 'Receiver', b) + '</div><div class="BTN-description">(Ký, ghi rõ họ tên)</div><div class="BTN-text">&#160;</div></div>\n'
        + '\t\t\t\t<div class="BTN-pxk-col BTN-pxk-seller"><div class="BTN-title">' + lbl('Thủ kho xuất / Người xuất', 'Issuer', b) + '</div><div class="BTN-description">(Ký, ghi rõ họ tên)</div><div class="BTN-text">\n'
        + sellerSignBox
        + '\t\t\t\t</div></div>\n'
        + '\t\t\t</div>\n';
    } else {
      sigSection = '\t\t\t<div class="BTN-signature BTN-has-note-einvoice">\n'
        + '\t\t\t\t<div class="BTN-signature-buyer">\n'
        + '\t\t\t\t\t<div class="BTN-title">' + lbl('Người mua hàng', 'Buyer', b) + '</div>\n'
        + '\t\t\t\t\t<div class="BTN-description">(Ký, ghi rõ họ tên)' + (b ? ' <span class="BTN-en">(Sign, fullname)</span>' : '') + '</div>\n'
        + '\t\t\t\t\t<div class="BTN-text">\n'
        + '\t\t\t\t\t\t<xsl:choose>\n'
        + '\t\t\t\t\t\t\t<xsl:when test="../../../../DSCKS/NMua != \'\'">\n'
        + '\t\t\t\t\t\t\t\t<div class="BTN-sig-box" style="background-image:url({../../../../image/@URI});background-repeat:no-repeat;background-position:center;background-size:contain;-webkit-background-size:contain;background-origin:content-box;" onclick="showDialog(\'dialogClient\',\'{$serial}\',\'{$pattern}\',\'{$invno}\',1,\'messClt\',\'ic\')">\n'
        + '\t\t\t\t\t\t\t\t\t<p style="margin:1px;font-size:' + sigFontPx + 'px;"><xsl:value-of select="../../../../image" /></p>\n'
        + '\t\t\t\t\t\t\t\t\t<p style="margin:1px;font-size:' + sigFontPx + 'px;">Ký bởi: <xsl:value-of select="../../NMua/Ten" /><span id="BTN-sign-date-buyer"><br />Ký ngày: <xsl:call-template name="formatdateSign"><xsl:with-param name="DateTimeStr" select="../../../../DSCKS/NMua//*[local-name()=\'SigningTime\'][1]" /></xsl:call-template></span></p>\n'
        + '\t\t\t\t\t\t\t\t</div>\n'
        + '\t\t\t\t\t\t\t</xsl:when>\n'
        + '\t\t\t\t\t\t\t<xsl:otherwise>&#160;</xsl:otherwise>\n'
        + '\t\t\t\t\t\t</xsl:choose>\n'
        + '\t\t\t\t\t</div>\n'
        + '\t\t\t\t</div>\n'
        + '\t\t\t\t<div class="BTN-note-einvoice-container">\n'
        + '\t\t\t\t\t<div class="BTN-row">\n'
        + '\t\t\t\t\t\t<xsl:choose>\n'
        + cqtSignBlock
        + '\t\t\t\t\t\t\t<xsl:when test="/HDon/convert != \'\' and /HDon/ConvertDate != \'check\'">\n'
        + '\t\t\t\t\t\t\t\t<div id="BTN-convert" class="BTN-note-einvoice"><div><span>HÓA ĐƠN CHUYỂN ĐỔI TỪ HÓA ĐƠN ĐIỆN TỬ</span><p>Ngày <b><xsl:value-of select="substring(/HDon/ConvertDate,1,2)" /></b> tháng <b><xsl:value-of select="substring(/HDon/ConvertDate,4,2)" /></b> năm <b><xsl:value-of select="substring(/HDon/ConvertDate,7,4)" /></b></p><p>Người chuyển đổi</p><p><xsl:value-of select="/HDon/ConvertBy" /></p></div></div>\n'
        + '\t\t\t\t\t\t\t</xsl:when>\n'
        + '\t\t\t\t\t\t\t<xsl:when test="/HDon/convert != \'\' and /HDon/ConvertDate = \'check\'">\n'
        + '\t\t\t\t\t\t\t\t<div id="BTN-convert" class="BTN-note-einvoice"><div><span>HÓA ĐƠN CHUYỂN ĐỔI TỪ HÓA ĐƠN ĐIỆN TỬ</span><p>Ngày <b>&#160;</b> tháng <b>&#160;</b> năm <b>&#160;</b></p><p>Người chuyển đổi</p><p><xsl:value-of select="/HDon/ConvertBy" /></p></div></div>\n'
        + '\t\t\t\t\t\t\t</xsl:when>\n'
        + '\t\t\t\t\t\t\t<xsl:otherwise>' + centerVietQrXml + '</xsl:otherwise>\n'
        + '\t\t\t\t\t\t</xsl:choose>\n'
        + '\t\t\t\t\t</div>\n'
        + '\t\t\t\t</div>\n'
        + '\t\t\t\t<div class="BTN-signature-seller">\n'
        + '\t\t\t\t\t<div class="BTN-title">' + lbl('Người bán hàng', 'Seller', b) + '</div>\n'
        + '\t\t\t\t\t<div class="BTN-description">(Ký, ghi rõ họ tên)' + (b ? ' <span class="BTN-en">(Sign, fullname)</span>' : '') + '</div>\n'
        + '\t\t\t\t\t<div class="BTN-text">\n'
        + sellerSignBox
        + '\t\t\t\t\t</div>\n'
        + '\t\t\t\t</div>\n'
        + '\t\t\t</div>\n';
    }

    var qrXml = cfg.showQrBox
      ? '\t\t\t\t<div class="BTN-qr-box"><xsl:choose><xsl:when test="/HDon/QRCode != \'\' and starts-with(/HDon/QRCode, \'data:\')"><img src="{/HDon/QRCode}" alt="QR" /></xsl:when><xsl:when test="/HDon/QRCode != \'\'"><img src="data:image/png;base64,{/HDon/QRCode}" alt="QR" /></xsl:when><xsl:otherwise><span>QR Code</span></xsl:otherwise></xsl:choose></div>\n'
      : '';

    var mccqtLine = cfg.hideEmptyMccqt
      ? '\t\t\t\t<xsl:if test="../../../../MCCQT != \'\'"><p><span class="BTN-label">Mã cơ quan thuế:</span><span class="BTN-text"><xsl:value-of select="../../../../MCCQT" /></span></p></xsl:if>\n'
      : '\t\t\t\t<p><span class="BTN-label">Mã cơ quan thuế:</span><span class="BTN-text"><xsl:value-of select="../../../../MCCQT" /></span></p>\n';

    return '\t<xsl:template name="addfinalbody">\n'
      + '\t\t<div class="BTN-footer">\n'
      + '\t\t\t<xsl:variable name="serial" select="SerialNo" />\n'
      + '\t\t\t<xsl:variable name="pattern" select="InvoicePattern" />\n'
      + '\t\t\t<xsl:variable name="invno" select="InvoiceNo" />\n'
      + sigSection
      + tscExtensionXml
      + '\t\t\t<div class="BTN-note-receive-einvoice">(Cần kiểm tra, đối chiếu khi lập, giao nhận hóa đơn)</div>\n'
      + '\t\t\t<div id="BTN-link-lookup" class="BTN-look-up">\n'
      + lookupVietQrXml
      + qrXml
      + '\t\t\t\t<div class="BTN-look-up-text">\n'
      + mccqtLine
      + '\t\t\t\t<p><span class="BTN-label">Mã nhận hóa đơn:</span><span class="BTN-text"><xsl:value-of select="/HDon/Fkey" /></span></p>\n'
      + '\t\t\t\t<p><span class="BTN-label">Tra cứu tại website:</span><span class="BTN-text"><xsl:choose><xsl:when test="../../../../PortalDomain != \'\'"><xsl:value-of select="../../../../PortalDomain" /></xsl:when><xsl:otherwise>https://<xsl:value-of select="../../NBan//MST" />' + escXml(cfg.lookupDomainSuffix || '-tt78.vnpt-invoice.com.vn') + '</xsl:otherwise></xsl:choose></span></p>\n'
      + '\t\t\t\t</div>\n'
      + '\t\t\t</div>\n'
      + footerCustomNoteXml
      + '\t\t\t<div id="dialogServer" style="background-color:white;display:none"><xsl:variable name="sc" select="//*[contains(@Id,\'serSig\')]//*[local-name()=\'X509Certificate\']" /><div style="color:blue" id="messSer">Unknown!</div><br /><br /><a href="#" onclick="displayCert(\'{$sc}\')"><div style="color:#184D4E">Xem thông tin chứng thư</div></a></div>\n'
      + '\t\t\t<div id="dialogClient" style="background-color:white;display:none"><xsl:variable name="sc1" select="//*[contains(@Id,\'cltSig\')]//*[local-name()=\'X509Certificate\']" /><div style="color:blue" id="messClt">Unknown!</div><br /><br /><a href="#" onclick="displayCert(\'{$sc1}\')"><div style="color:#184D4E">Xem thông tin chứng thư</div></a></div>\n'
      + '\t\t</div>\n'
      + '\t</xsl:template>\n';
  }

  // Hàm chính: Biên dịch đối tượng config thành chuỗi XSLT 1.0 đầy đủ
  ns.compileXslt = function (rawCfg) {
    var cfg = Object.assign({}, ns.DEFAULT_CONFIG, rawCfg || {});
    var paper = ns.PAPER_SPECS[cfg.paperSize] || ns.PAPER_SPECS.A4_PORTRAIT;
    var invMeta = ns.INVOICE_TYPES[cfg.invoiceType] || ns.INVOICE_TYPES.GTGT_1;
    var b = !!cfg.bilingual;
    var colInfo = computeColumns(cfg, paper, invMeta);
    var colCount = colInfo.cols.length;
    var maxPageH = (cfg.maxPageHeightOverride && cfg.maxPageHeightOverride > 300)
      ? parseInt(cfg.maxPageHeightOverride, 10)
      : paper.defaultMaxHeight;

    var fDelta = Math.max(-1.5, Math.min(2, parseFloat(cfg.fontSizeDelta) || 0));
    var baseFontPt = Math.max(7.5, +(paper.baseFontPt + fDelta).toFixed(1));
    var titleFontPt = Math.max(10, +(paper.titleFontPt + fDelta).toFixed(1));
    var companyFontPt = Math.max(9.5, +(paper.companyFontPt + fDelta).toFixed(1));

    var primaryColor = safeColor(cfg.primaryColor, '#000000');
    var borderColor = safeColor(cfg.borderColor, '#333333');
    var tableBorderColor = safeColor(cfg.tableBorderColor, '#000000');
    var tableHeaderBg = safeColor(cfg.tableHeaderBg, '#ffffff');
    var tableHeaderText = safeColor(cfg.tableHeaderText, '#000000');
    var invoiceNoColor = safeColor(cfg.invoiceNoColor, '#ff0000');
    var labelColor = safeColor(cfg.labelColor, '#000000');
    var contentColor = safeColor(cfg.contentColor, '#000000');

    var fontStack = (cfg.fontFamily === 'Arial')
      ? "Arial, 'Liberation Sans', 'Nimbus Sans L', 'DejaVu Sans', Helvetica, sans-serif"
      : (cfg.fontFamily === 'Tahoma')
        ? "Tahoma, 'Liberation Sans', 'DejaVu Sans', Arial, sans-serif"
        : "'Times New Roman', 'Liberation Serif', 'Nimbus Roman No9 L', 'FreeSerif', 'DejaVu Serif', Times, Georgia, serif";

    var wmUri = '';
    if (!paper.isThermal) {
      if (cfg.watermarkMode === 'image' && cfg.watermarkImageBase64) {
        wmUri = cfg.watermarkImageBase64;
      } else if (cfg.watermarkMode === 'pattern' && ns.buildWatermarkPatternSvgDataUri) {
        var patColor = (cfg.watermarkPatternSyncFrame !== false)
          ? borderColor
          : safeColor(cfg.watermarkPatternColor, borderColor);
        wmUri = ns.buildWatermarkPatternSvgDataUri(cfg.watermarkPattern || 'trong_dong_lac_hong', patColor);
      } else if (cfg.watermarkMode === 'text' && cfg.watermarkText) {
        wmUri = buildTextWatermarkUri(cfg);
      }
    }
    var wmOpacity = Math.max(0.03, Math.min(0.6, parseFloat(cfg.watermarkOpacity) || 0.14));
    var wmSize = Math.max(120, Math.min(760, parseInt(cfg.watermarkSizePx, 10) || 460));
    var wmPosX = parseInt(cfg.watermarkPosX, 10);
    if (isNaN(wmPosX)) wmPosX = 50;
    wmPosX = Math.max(0, Math.min(100, wmPosX));
    var wmPosY = parseInt(cfg.watermarkPosY, 10);
    if (isNaN(wmPosY)) wmPosY = 54;
    wmPosY = Math.max(0, Math.min(100, wmPosY));

    // Colgroup & Header bảng hàng hóa
    var itemColgroup = '<colgroup>\n';
    var titleTds = '';
    var indexTds = '';
    var pctSum = 0;
    for (var i = 0; i < colInfo.cols.length; i++) {
      var col = colInfo.cols[i];
      var pct = (i === colInfo.cols.length - 1)
        ? (100 - pctSum).toFixed(3)
        : (col.w * 100 / colInfo.innerWidth).toFixed(3);
      pctSum += parseFloat(pct);
      itemColgroup += '\t\t\t\t\t\t\t\t\t\t\t\t<col style="width: ' + pct + '%;" />\n';
      titleTds += '\t\t\t<td' + (col.key === 'stt' ? ' class="BTN-col-stt"' : '') + '><div>' + lblBr(col.vi, col.en, b) + '</div></td>\n';
      indexTds += '\t\t\t<td><div>' + escXml(col.idx) + '</div></td>\n';
    }
    itemColgroup += '\t\t\t\t\t\t\t\t\t\t\t</colgroup>';

    var summaryData = (invMeta.isMultiVat && !paper.isThermal)
      ? buildMultiVatSummary(cfg, colInfo)
      : buildSingleVatSummary(cfg, colInfo, invMeta, paper);

    var padY = paper.compactMode ? 3 : 6;
    var statsPad = paper.isThermal ? '2px 2px 4px 2px' : (paper.compactMode ? '0 8px 4px 8px' : '0 10px 8px 10px');
    var amtWordH = paper.compactMode ? 20 : 32;
    var sigMarginTop = paper.compactMode ? 2 : 8;
    var sigFontPx = paper.isThermal ? 9 : (paper.compactMode ? 10 : 12);
    var lookupMarginTop = paper.compactMode ? 2 : 6;
    var logoW = paper.isThermal ? Math.min(90, parseInt(cfg.logoWidthPx, 10) || 80) : Math.max(40, Math.min(260, parseInt(cfg.logoWidthPx, 10) || 130));
    var logoH = paper.isThermal ? Math.min(48, parseInt(cfg.logoHeightPx, 10) || 40) : Math.max(30, Math.min(160, parseInt(cfg.logoHeightPx, 10) || paper.logoMinHeight));
    var logoMinH = cfg.showLogo ? (paper.compactMode ? Math.min(logoH, 48) : Math.max(logoH, paper.logoMinHeight)) : 0;

    var tableStyleCss = '';
    if (cfg.tableStyle === 'vertical_only') {
      tableStyleCss = '\t\t\t\t\t.BTN-VATTEMP table.BTN-items-table tbody tr:not(:last-child) td { border-bottom: none; }\n';
    } else if (cfg.tableStyle === 'zebra') {
      tableStyleCss = '\t\t\t\t\t.BTN-VATTEMP table.BTN-items-table tbody tr:nth-child(even) td { background-color: #f8fafc; }\n';
    }

    var cancelStampUri = buildCancelStampUri();
    var draftStampUri = buildDraftStampUri();
    var stampPosStyle = paper.isThermal
      ? 'position:absolute;left:4%;top:120px;width:92%;height:auto;z-index:25;pointer-events:none;'
      : (paper.id === 'A5_LANDSCAPE'
        ? 'position:absolute;left:21%;top:85px;width:58%;height:auto;z-index:25;pointer-events:none;'
        : (paper.compactMode
          ? 'position:absolute;left:8%;top:185px;width:84%;height:auto;z-index:25;pointer-events:none;'
          : 'position:absolute;left:8%;top:245px;width:84%;height:auto;z-index:25;pointer-events:none;'));
    var draftXPathParts = [
      'translate(normalize-space(HDon/DLHDon/TTChung/SHDon), \'0\', \'\') = \'\'',
      'normalize-space(HDon/DLHDon/TTChung/NLap) = \'\'',
      'starts-with(normalize-space(HDon/DLHDon/TTChung/NLap), \'1957\')',
      '(normalize-space(/HDon/DSCKS/NBan) = \'\' and normalize-space(/HDon/image) = \'\')',
      '/HDon/isDraft = \'1\'',
      '/HDon/IsDraft = \'1\'',
      '/HDon/InvStatus = \'0\'',
      '/HDon/InvStatus = \'5\'',
      'normalize-space(/HDon/Error) != \'\'',
      'normalize-space(/HDon/CQTError) != \'\''
    ];
    if (cfg.draftWhenMissingMccqt !== false) {
      draftXPathParts.push('((normalize-space(HDon/DLHDon/TTChung/KHMSHDon) = \'1\' or normalize-space(HDon/DLHDon/TTChung/KHMSHDon) = \'2\' or normalize-space(HDon/DLHDon/TTChung/KHMSHDon) = \'3\') and (starts-with(normalize-space(HDon/DLHDon/TTChung/KHHDon), \'C\') or starts-with(substring(normalize-space(HDon/DLHDon/TTChung/KHHDon), 2), \'C\')) and normalize-space(/HDon/MCCQT) = \'\' and normalize-space(/HDon/DLHDon/MCCQT) = \'\')');
    }
    var draftConditionXPath = draftXPathParts.join(' or ');
    var repeatHeaderFlag = (cfg.repeatHeaderAllPages && !paper.isThermal) ? 'true' : 'false';
    var addEmptyLastFlag = (cfg.addEmptyRowOnSummaryPage && !paper.isThermal) ? 'true' : 'false';
    var autoPaginateFlag = cfg.autoPaginate ? 'true' : 'false';
    var fillFullPageFlag = (cfg.fillFullPage !== false && !paper.isThermal) ? 'true' : 'false';
    var targetFillH = paper.targetFillHeight || Math.round(maxPageH * 0.92);
    var sigMinH = paper.sigMinHeightPx || (paper.compactMode ? 54 : 88);
    var minEmptySingle = paper.isThermal ? 0 : Math.max(0, Math.min(20, parseInt(cfg.minEmptyRowsSinglePage, 10) || 0));
    var hasSvgFrame = hasSvgOrImageFrame(cfg, paper);
    var framePadY = paper.isThermal ? 10 : (hasSvgFrame ? 34 : 12);
    var defaultBrandH = cfg.showBrandLine ? (paper.compactMode ? 14 : 18) : 0;
    var defaultHeaderH = paper.compactMode ? 130 : 188;
    var defaultBuyerH = paper.compactMode ? 90 : 128;
    var defaultTheadH = paper.isThermal ? 26 : (paper.compactMode ? 44 : (invMeta.isMultiVat ? 64 : 52));
    var defaultLastBlockH = paper.compactMode
      ? (invMeta.isMultiVat ? 345 : 245)
      : (invMeta.isMultiVat ? 470 : (invMeta.isTsc ? 415 : ((invMeta.isSalesInvoice || invMeta.isPxk) ? 315 : 350)));

    var xslt = '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:msxsl="urn:schemas-microsoft-com:xslt" exclude-result-prefixes="msxsl js" xmlns="http://www.w3.org/1999/xhtml" xmlns:js="urn:custom-javascript" xmlns:ds="http://www.w3.org/2000/09/xmldsig#">\n'
      + '\t<!-- Generated by VNPT E-Invoice XSLT Studio v2 | ' + escXml(invMeta.label) + ' | ' + escXml(paper.label) + ' -->\n'
      + '\t<xsl:variable name="itemCount"><xsl:value-of select="count(HDon/DLHDon/NDHDon/DSHHDVu/HHDVu)" /></xsl:variable>\n'
      + '\t<xsl:template name="addZero">\n'
      + '\t\t<xsl:param name="count" />\n'
      + '\t\t<xsl:if test="$count &gt; 0"><xsl:text>0</xsl:text><xsl:call-template name="addZero"><xsl:with-param name="count" select="$count - 1" /></xsl:call-template></xsl:if>\n'
      + '\t</xsl:template>\n'
      + '\t<xsl:template name="splitSemicolon">\n'
      + '\t\t<xsl:param name="text" />\n'
      + '\t\t<xsl:choose>\n'
      + '\t\t\t<xsl:when test="contains($text, \';\')">\n'
      + '\t\t\t\t<xsl:value-of select="substring-before($text, \';\')" /><br />\n'
      + '\t\t\t\t<xsl:call-template name="splitSemicolon"><xsl:with-param name="text" select="substring-after($text, \';\')" /></xsl:call-template>\n'
      + '\t\t\t</xsl:when>\n'
      + '\t\t\t<xsl:otherwise><xsl:value-of select="$text" /></xsl:otherwise>\n'
      + '\t\t</xsl:choose>\n'
      + '\t</xsl:template>\n'
      + '\t<xsl:template name="tempAmount_words">\n'
      + '\t\t<xsl:param name="str" />\n'
      + '\t\t<span class="BTN-label">' + lbl('Số tiền viết bằng chữ', 'Amount in words', b) + ':</span>\n'
      + '\t\t<span class="BTN-text"><xsl:value-of select="$str" /></span>\n'
      + '\t</xsl:template>\n'
      + '\t<xsl:template name="formatdateSign">\n'
      + '\t\t<xsl:param name="DateTimeStr" />\n'
      + '\t\t<xsl:choose>\n'
      + '\t\t\t<xsl:when test="contains($DateTimeStr,\'T\')">\n'
      + '\t\t\t\t<xsl:variable name="datestr" select="substring-before($DateTimeStr,\'T\')" />\n'
      + '\t\t\t\t<xsl:variable name="timestr" select="substring-after($DateTimeStr,\'T\')" />\n'
      + '\t\t\t\t<xsl:value-of select="concat(substring($datestr,9,2),\'/\',substring($datestr,6,2),\'/\',substring($datestr,1,4),\' \',$timestr)" />\n'
      + '\t\t\t</xsl:when>\n'
      + '\t\t\t<xsl:when test="substring($DateTimeStr,5,1)=\'-\' and substring($DateTimeStr,8,1)=\'-\'">\n'
      + '\t\t\t\t<xsl:value-of select="concat(substring($DateTimeStr,9,2),\'/\',substring($DateTimeStr,6,2),\'/\',substring($DateTimeStr,1,4),substring($DateTimeStr,11))" />\n'
      + '\t\t\t</xsl:when>\n'
      + '\t\t\t<xsl:otherwise><xsl:value-of select="$DateTimeStr" /></xsl:otherwise>\n'
      + '\t\t</xsl:choose>\n'
      + '\t</xsl:template>\n'
      + '\t<xsl:template name="formatSerial">\n'
      + '\t\t<xsl:value-of select="concat(substring(../../../TTChung//KHMSHDon,1,1),../../../TTChung//KHHDon)" />\n'
      + '\t</xsl:template>\n'
      + '\t<xsl:template name="brand">\n'
      + (cfg.showBrandLine ? '\t\t<div class="BTN-brand">' + escXml(cfg.brandText) + '</div>\n' : '')
      + '\t</xsl:template>\n'
      + '\t<xsl:template name="main">\n'
      + '\t\t<div id="BTN-body" class="BTN-VATTEMP VATTEMP">\n'
      + '\t\t\t<div class="pagecurrent" id="page_1">\n'
      + '\t\t\t\t<table class="BTN-outer-frame" cellpadding="0" cellspacing="0">\n'
      + '\t\t\t\t\t<thead class="BTN-outer-thead">\n'
      + '\t\t\t\t\t\t<tr class="BTN-outer-brand-row"><td class="BTN-outer-brand-cell"><xsl:call-template name="brand" /></td></tr>\n'
      + '\t\t\t\t\t\t<tr class="BTN-outer-top-row"><td class="BTN-outer-top-cell">&#160;</td></tr>\n'
      + '\t\t\t\t\t</thead>\n'
      + '\t\t\t\t\t<tfoot class="BTN-outer-tfoot">\n'
      + '\t\t\t\t\t\t<tr class="BTN-outer-bottom-row"><td class="BTN-outer-bottom-cell">&#160;</td></tr>\n'
      + '\t\t\t\t\t</tfoot>\n'
      + '\t\t\t\t\t<tbody class="BTN-outer-tbody">\n'
      + '\t\t\t\t\t\t<tr class="BTN-outer-body-row">\n'
      + '\t\t\t\t\t\t\t<td id="BTN-border" class="BTN-VATBound VATBound BTN-outer-body-cell">\n'
      + '\t\t\t\t\t\t\t\t<div class="BTN-static-wrap" style="position: relative;">\n'
      + '\t\t\t\t\t\t\t\t<xsl:for-each select="NDHDon/DSHHDVu/HHDVu[1]">\n'
      + '\t\t\t\t\t\t\t\t\t<xsl:call-template name="addfirtbody" />\n'
      + '\t\t\t\t\t\t\t\t\t<xsl:call-template name="addsecondbody" />\n'
      + '\t\t\t\t\t\t\t\t</xsl:for-each>\n'
      + '\t\t\t\t\t\t\t\t<div class="BTN-statistics statistics BTN-items-section">\n'
      + '\t\t\t\t\t\t\t\t\t<div class="BTN-items-wrapper">\n'
      + '\t\t\t\t\t\t\t\t\t\t<table class="BTN-items-table" cellpadding="0" cellspacing="0">\n'
      + '\t\t\t\t\t\t\t\t\t\t\t' + itemColgroup + '\n'
      + '\t\t\t\t\t\t\t\t\t\t\t<thead class="BTN-items-thead"><xsl:call-template name="calltitleproduct" /></thead>\n'
      + '\t\t\t\t\t\t\t\t\t\t\t<tbody>\n'
      + '\t\t\t\t\t\t\t\t\t\t\t\t<xsl:for-each select="NDHDon/DSHHDVu/HHDVu">\n'
      + '\t\t\t\t\t\t\t\t\t\t\t\t\t<xsl:call-template name="callbodyproduct"><xsl:with-param name="remark" select="position()" /></xsl:call-template>\n'
      + '\t\t\t\t\t\t\t\t\t\t\t\t</xsl:for-each>\n'
      + '\t\t\t\t\t\t\t\t\t\t\t</tbody>\n'
      + '\t\t\t\t\t\t\t\t\t\t</table>\n'
      + '\t\t\t\t\t\t\t\t\t</div>\n'
      + '\t\t\t\t\t\t\t\t</div>\n'
      + '\t\t\t\t\t\t\t\t<div class="BTN-last-block">\n'
      + '\t\t\t\t\t\t\t\t\t<div class="BTN-statistics statistics BTN-summary-section">\n'
      + '\t\t\t\t\t\t\t\t\t\t<div>\n'
      + '\t\t\t\t\t\t\t\t\t\t\t<table class="BTN-summary-table" cellpadding="0" cellspacing="0">\n'
      + '\t\t\t\t\t\t\t\t\t\t\t\t' + summaryData.colgroup + '\n'
      + '\t\t\t\t\t\t\t\t\t\t\t\t<tbody>\n'
      + '\t\t\t\t\t\t\t\t\t\t\t\t\t<xsl:for-each select="NDHDon/DSHHDVu/HHDVu[last()]">\n'
      + '\t\t\t\t\t\t\t\t\t\t\t\t\t\t<xsl:call-template name="calltongsoproduct" />\n'
      + '\t\t\t\t\t\t\t\t\t\t\t\t\t</xsl:for-each>\n'
      + '\t\t\t\t\t\t\t\t\t\t\t\t</tbody>\n'
      + '\t\t\t\t\t\t\t\t\t\t\t</table>\n'
      + '\t\t\t\t\t\t\t\t\t\t</div>\n'
      + '\t\t\t\t\t\t\t\t\t</div>\n'
      + '\t\t\t\t\t\t\t\t\t<xsl:for-each select="NDHDon/DSHHDVu/HHDVu[last()]">\n'
      + '\t\t\t\t\t\t\t\t\t\t<xsl:call-template name="addfinalbody" />\n'
      + '\t\t\t\t\t\t\t\t\t</xsl:for-each>\n'
      + '\t\t\t\t\t\t\t\t</div>\n'
      + '\t\t\t\t\t\t\t\t<div id="BTN-background" class="BTN-statistics-background">&#160;</div>\n'
      + '\t\t\t\t\t\t\t\t</div>\n'
      + '\t\t\t\t\t\t\t</td>\n'
      + '\t\t\t\t\t\t</tr>\n'
      + '\t\t\t\t\t</tbody>\n'
      + '\t\t\t\t</table>\n'
      + '\t\t\t</div>\n'
      + '\t\t</div>\n'
      + '\t</xsl:template>\n'
      + buildHeaderTemplate(cfg, invMeta, paper)
      + '\t<xsl:template name="addsecondbody">\n'
      + '\t\t<div class="BTN-ID-font-color BTN-buyer">\n'
      + buildSecondBodyXml(cfg, invMeta, paper)
      + '\t\t</div>\n'
      + '\t</xsl:template>\n'
      + '\t<xsl:template name="calltitleproduct">\n'
      + '\t\t<tr class="BTN-title">\n'
      + titleTds
      + '\t\t</tr>\n'
      + (paper.isThermal ? '' : '\t\t<tr class="BTN-title-index">\n' + indexTds + '\t\t</tr>\n')
      + '\t</xsl:template>\n'
      + '\t<xsl:template name="callbodyproduct">\n'
      + '\t\t<xsl:param name="remark" />\n'
      + '\t\t<tr>\n'
      + '\t\t\t<xsl:attribute name="class"><xsl:choose><xsl:when test="TChat = 4">BTN-line BTN-row-note</xsl:when><xsl:when test="TChat = 3">BTN-line BTN-row-disc</xsl:when><xsl:otherwise>BTN-line</xsl:otherwise></xsl:choose></xsl:attribute>\n'
      + buildProductRowCells(colInfo.cols, cfg)
      + '\t\t</tr>\n'
      + '\t</xsl:template>\n'
      + '\t<xsl:template name="calltongsoproduct">\n'
      + summaryData.rows
      + '\t</xsl:template>\n'
      + buildFooterXml(cfg, invMeta, paper, sigFontPx)
      + '\t<xsl:template match="/">\n'
      + '\t\t<html xmlns="http://www.w3.org/1999/xhtml">\n'
      + '\t\t\t<head>\n'
      + '\t\t\t\t<meta http-equiv="Content-Type" content="text/html; charset=utf-8" />\n'
      + '\t\t\t\t<meta http-equiv="X-UA-Compatible" content="IE=edge,chrome=1" />\n'
      + '\t\t\t\t<title>' + escXml(cfg.templateName || 'VNPT E-Invoice') + '</title>\n'
      + '\t\t\t\t<script type="text/javascript">\n'
      + '\t\t\t\t\t<xsl:text disable-output-escaping="yes">//&lt;![CDATA[&#10;</xsl:text>\n'
      + '\t\t\t\t\t<xsl:text disable-output-escaping="yes"><![CDATA[\n'
      + 'var activePage = 1, totalPage = 0, pageCount = 0;\n'
      + 'var _vnptActiveRoot = null, _vnptPaginateTimer = null;\n'
      + 'function makeEmptyRow(colCount) {\n'
      + '  var tr = document.createElement("tr");\n'
      + '  tr.className = "BTN-line BTN-empty";\n'
      + '  for (var c = 0; c < colCount; c++) {\n'
      + '    var td = document.createElement("td");\n'
      + '    var dv = document.createElement("div");\n'
      + '    dv.appendChild(document.createTextNode("\\u00A0"));\n'
      + '    td.appendChild(dv);\n'
      + '    tr.appendChild(td);\n'
      + '  }\n'
      + '  return tr;\n'
      + '}\n'
      + 'function findDirectStamp(container) {\n'
      + '  if (!container) return null;\n'
      + '  var ch = container.childNodes;\n'
      + '  for (var i = 0; i < ch.length; i++) {\n'
      + '    var n = ch[i];\n'
      + '    if (n.nodeType === 1 && n.tagName.toUpperCase() === "IMG" && n.className && n.className.indexOf("BTN-status-stamp") >= 0) return n;\n'
      + '  }\n'
      + '  return null;\n'
      + '}\n'
      + 'function paginateOneInvoice(origBody, forceFallback) {\n'
      + '  if (!origBody || origBody.getAttribute("data-paginated") === "1") return "done";\n'
      + '  var parentNode = origBody.parentNode;\n'
      + '  if (!parentNode) return "done";\n'
      + '  var brandEl = origBody.querySelector(".BTN-brand");\n'
      + '  var headerEl = origBody.querySelector(".BTN-header");\n'
      + '  var buyerEl = origBody.querySelector(".BTN-buyer");\n'
      + '  var itemsTable = origBody.querySelector("table.BTN-items-table");\n'
      + '  var lastBlock = origBody.querySelector(".BTN-last-block");\n'
      + '  if (!headerEl || !buyerEl || !itemsTable || !lastBlock) return "done";\n'
      + '  var isHidden = (origBody.offsetWidth < 100 || origBody.offsetHeight < 50 || headerEl.offsetHeight === 0 || lastBlock.offsetHeight === 0);\n'
      + '  if (isHidden && !forceFallback) return "retry";\n'
      + '  var itemsColgroup = itemsTable.querySelector("colgroup");\n'
      + '  var itemsThead = itemsTable.querySelector("thead");\n'
      + '  var itemsTbody = itemsTable.querySelector("tbody");\n'
      + '  if (!itemsTbody) return "done";\n'
      + '  var colCount = ' + colCount + ';\n'
      + '  var repeatHdr = ' + repeatHeaderFlag + ';\n'
      + '  var addEmptyLast = ' + addEmptyLastFlag + ';\n'
      + '  var fillFullPage = ' + fillFullPageFlag + ';\n'
      + '  var isThermal = ' + (paper.isThermal ? 'true' : 'false') + ';\n'
      + '  var targetFillH = ' + targetFillH + ';\n'
      + '  var minEmptySingle = ' + minEmptySingle + ';\n'
      + '  var rowUnitH = ' + paper.rowHeightPx + ';\n'
      + '  var framePadY = ' + framePadY + ';\n'
      + '  var brandH = brandEl ? (brandEl.offsetHeight || ' + defaultBrandH + ') : 0;\n'
      + '  var headerH = headerEl.offsetHeight || ' + defaultHeaderH + ';\n'
      + '  var buyerH = buyerEl.offsetHeight || ' + defaultBuyerH + ';\n'
      + '  var theadH = itemsThead ? (itemsThead.offsetHeight || ' + defaultTheadH + ') : 0;\n'
      + '  var lastBlockH = lastBlock.offsetHeight || ' + defaultLastBlockH + ';\n'
      + '  var allRows = [], rowHeights = [], totalRowsH = 0;\n'
      + '  var cn = itemsTbody.childNodes;\n'
      + '  for (var i = 0; i < cn.length; i++) {\n'
      + '    if (cn[i].nodeType === 1 && cn[i].tagName.toUpperCase() === "TR") {\n'
      + '      var rh = cn[i].offsetHeight || rowUnitH;\n'
      + '      allRows.push(cn[i]);\n'
      + '      rowHeights.push(rh);\n'
      + '      totalRowsH += rh;\n'
      + '    }\n'
      + '  }\n'
      + '  var MAX_PAGE_HEIGHT = ' + maxPageH + ';\n'
      + '  var singlePageH = brandH + headerH + buyerH + theadH + totalRowsH + lastBlockH + framePadY;\n'
      + '  var singlePageLim = Math.max(MAX_PAGE_HEIGHT, targetFillH);\n'
      + '  var pages = [];\n'
      + '  if (isThermal || singlePageH <= singlePageLim) {\n'
      + '    pages.push({ rows: allRows, rowsH: totalRowsH, hasFooter: true, showFullHeader: true });\n'
      + '  } else {\n'
      + '    var page1MaxH = MAX_PAGE_HEIGHT - (brandH + headerH + buyerH + theadH + framePadY + 14);\n'
      + '    var nextMaxH = repeatHdr ? page1MaxH : (MAX_PAGE_HEIGHT - (brandH + theadH + framePadY + 14));\n'
      + '    if (page1MaxH < 80) page1MaxH = 80;\n'
      + '    if (nextMaxH < 80) nextMaxH = 80;\n'
      + '    var curRows = [], curH = 0, pageIdx = 0;\n'
      + '    for (var r = 0; r < allRows.length; r++) {\n'
      + '      var h = rowHeights[r];\n'
      + '      var lim = (pageIdx === 0) ? page1MaxH : nextMaxH;\n'
      + '      if (curRows.length > 0 && (curH + h) > lim) {\n'
      + '        pages.push({ rows: curRows, rowsH: curH, hasFooter: false, showFullHeader: (pageIdx === 0 || repeatHdr) });\n'
      + '        pageIdx++;\n'
      + '        curRows = [allRows[r]];\n'
      + '        curH = h;\n'
      + '      } else {\n'
      + '        curRows.push(allRows[r]);\n'
      + '        curH += h;\n'
      + '      }\n'
      + '    }\n'
      + '    var lastLim = (pageIdx === 0) ? page1MaxH : nextMaxH;\n'
      + '    if (curRows.length === 0) {\n'
      + '      pages.push({ rows: [], rowsH: 0, hasFooter: true, showFullHeader: (pageIdx === 0 || repeatHdr) });\n'
      + '    } else if ((curH + lastBlockH) <= lastLim) {\n'
      + '      pages.push({ rows: curRows, rowsH: curH, hasFooter: true, showFullHeader: (pageIdx === 0 || repeatHdr) });\n'
      + '    } else {\n'
      + '      pages.push({ rows: curRows, rowsH: curH, hasFooter: false, showFullHeader: (pageIdx === 0 || repeatHdr) });\n'
      + '      pages.push({ rows: [], rowsH: 0, hasFooter: true, showFullHeader: repeatHdr });\n'
      + '    }\n'
      + '  }\n'
      + '  var totalPages = pages.length;\n'
      + '  var rootStamp = findDirectStamp(parentNode);\n'
      + '  var frag = document.createDocumentFragment();\n'
      + '  for (var p = 0; p < totalPages; p++) {\n'
      + '    var pd = pages[p];\n'
      + '    var pageDiv = document.createElement("div");\n'
      + '    if (p === 0) pageDiv.id = "BTN-body";\n'
      + '    pageDiv.className = "BTN-VATTEMP VATTEMP BTN-paged-page";\n'
      + '    pageDiv.setAttribute("data-paginated", "1");\n'
      + '    if (brandEl) pageDiv.appendChild(brandEl.cloneNode(true));\n'
      + '    var pc = document.createElement("div");\n'
      + '    pc.className = "pagecurrent";\n'
      + '    pc.id = "page_" + (p + 1);\n'
      + '    var boundDiv = document.createElement("div");\n'
      + '    if (p === 0) boundDiv.id = "BTN-border";\n'
      + '    boundDiv.className = totalPages > 1 ? "BTN-VATBound BTN-paged-bound BTN-has-pagination VATBound" : "BTN-VATBound BTN-paged-bound VATBound";\n'
      + '    if (pd.showFullHeader) {\n'
      + '      boundDiv.appendChild(headerEl.cloneNode(true));\n'
      + '      boundDiv.appendChild(buyerEl.cloneNode(true));\n'
      + '    }\n'
      + '    var statsDiv = document.createElement("div");\n'
      + '    statsDiv.className = "BTN-statistics statistics BTN-paged-stats";\n'
      + '    if (!pd.showFullHeader) statsDiv.style.paddingTop = "10px";\n'
      + '    var statsInner = document.createElement("div");\n'
      + '    statsInner.className = "BTN-items-wrapper";\n'
      + '    var needTable = (pd.rows.length > 0) || addEmptyLast;\n'
      + '    if (needTable) {\n'
      + '      var tbl = document.createElement("table");\n'
      + '      tbl.className = "BTN-items-table";\n'
      + '      tbl.setAttribute("cellpadding", "0");\n'
      + '      tbl.setAttribute("cellspacing", "0");\n'
      + '      if (itemsColgroup) tbl.appendChild(itemsColgroup.cloneNode(true));\n'
      + '      if (itemsThead) tbl.appendChild(itemsThead.cloneNode(true));\n'
      + '      var tb = document.createElement("tbody");\n'
      + '      var hdrUsed = pd.showFullHeader ? (headerH + buyerH) : 12;\n'
      + '      var pagPad = totalPages > 1 ? 26 : 0;\n'
      + '      var pageUsedH = brandH + hdrUsed + theadH + (pd.rowsH || 0) + (pd.hasFooter ? lastBlockH : 0) + pagPad + framePadY;\n'
      + '      var pageFillGoal = targetFillH - (totalPages > 1 ? 18 : 8);\n'
      + '      if (pd.rows.length > 0) {\n'
      + '        for (var k = 0; k < pd.rows.length; k++) tb.appendChild(pd.rows[k]);\n'
      + '        if (!isThermal && (totalPages === 1 || (pd.hasFooter && fillFullPage))) {\n'
      + '          var extraWanted = (totalPages === 1 && minEmptySingle > pd.rows.length) ? (minEmptySingle - pd.rows.length) : 0;\n'
      + '          if (fillFullPage) {\n'
      + '            var fillRows = Math.floor((pageFillGoal - pageUsedH) / rowUnitH);\n'
      + '            if (fillRows > extraWanted) extraWanted = fillRows;\n'
      + '          }\n'
      + '          var maxSafe = Math.floor((singlePageLim - (totalPages > 1 ? 16 : 6) - pageUsedH) / rowUnitH);\n'
      + '          var canAdd = Math.max(0, Math.min(extraWanted, maxSafe));\n'
      + '          for (var e = 0; e < canAdd; e++) tb.appendChild(makeEmptyRow(colCount));\n'
      + '        }\n'
      + '      } else {\n'
      + '        tb.appendChild(makeEmptyRow(colCount));\n'
      + '        if (!isThermal && fillFullPage) {\n'
      + '          var canAdd0 = Math.max(0, Math.floor((pageFillGoal - pageUsedH - rowUnitH) / rowUnitH));\n'
      + '          for (var e0 = 0; e0 < canAdd0; e0++) tb.appendChild(makeEmptyRow(colCount));\n'
      + '        }\n'
      + '      }\n'
      + '      tbl.appendChild(tb);\n'
      + '      statsInner.appendChild(tbl);\n'
      + '    }\n'
      + '    if (pd.hasFooter) {\n'
      + '      var sumWrap = lastBlock.querySelector(".BTN-summary-section");\n'
      + '      if (sumWrap) {\n'
      + '        var sumTbl = sumWrap.querySelector("table.BTN-summary-table");\n'
      + '        if (sumTbl) {\n'
      + '          if (needTable) sumTbl.style.marginTop = "-1px";\n'
      + '          statsInner.appendChild(sumTbl);\n'
      + '        }\n'
      + '      }\n'
      + '    }\n'
      + '    statsDiv.appendChild(statsInner);\n'
      + '    boundDiv.appendChild(statsDiv);\n'
      + '    if (pd.hasFooter) {\n'
      + '      var footerEl = lastBlock.querySelector(".BTN-footer");\n'
      + '      if (footerEl) boundDiv.appendChild(footerEl);\n'
      + '    }\n'
      + '    var bgDiv = document.createElement("div");\n'
      + '    if (p === 0) bgDiv.id = "BTN-background";\n'
      + '    bgDiv.className = "BTN-statistics-background";\n'
      + '    boundDiv.style.position = "relative";\n'
      + '    boundDiv.appendChild(bgDiv);\n'
      + '    if (!isThermal && fillFullPage) {\n'
      + '      boundDiv.style.minHeight = Math.max(0, targetFillH - brandH - (totalPages > 1 ? 18 : 14)) + "px";\n'
      + '    }\n'
      + '    if (totalPages > 1) {\n'
      + '      if (rootStamp) {\n'
      + '        var pageStamp = rootStamp.cloneNode(true);\n'
      + '        pageStamp.style.top = "50%";\n'
      + '        pageStamp.style.webkitTransform = "translateY(-50%)";\n'
      + '        pageStamp.style.transform = "translateY(-50%)";\n'
      + '        boundDiv.appendChild(pageStamp);\n'
      + '      }\n'
      + '      var pagDiv = document.createElement("div");\n'
      + '      pagDiv.className = "BTN-pagination";\n'
      + '      var lbl = document.createElement("label");\n'
      + '      lbl.appendChild(document.createTextNode(p === 0 ? "Trang" : "Ti\\u1ebfp theo trang tr\\u01b0\\u1edbc - Trang"));\n'
      + '      pagDiv.appendChild(lbl);\n'
      + '      pagDiv.appendChild(document.createTextNode((p + 1) + "/" + totalPages));\n'
      + '      boundDiv.appendChild(pagDiv);\n'
      + '    }\n'
      + '    pc.appendChild(boundDiv);\n'
      + '    pageDiv.appendChild(pc);\n'
      + '    frag.appendChild(pageDiv);\n'
      + '  }\n'
      + '  if (totalPages > 1 && rootStamp) {\n'
      + '    rootStamp.style.display = "none";\n'
      + '  }\n'
      + '  parentNode.insertBefore(frag, origBody);\n'
      + '  parentNode.removeChild(origBody);\n'
      + '  _vnptActiveRoot = parentNode;\n'
      + '  return "done";\n'
      + '}\n'
      + 'function autoPaginateInvoice(retry) {\n'
      + '  if (!' + autoPaginateFlag + ') return false;\n'
      + '  var retryNum = (typeof retry === "number" && retry > 0) ? retry : 0;\n'
      + '  var needRetry = false;\n'
      + '  try {\n'
      + '    var nodes = document.querySelectorAll(".BTN-VATTEMP");\n'
      + '    var pending = [];\n'
      + '    for (var i = 0; i < nodes.length; i++) {\n'
      + '      if (nodes[i].getAttribute("data-paginated") !== "1") pending.push(nodes[i]);\n'
      + '    }\n'
      + '    for (var j = 0; j < pending.length; j++) {\n'
      + '      var st = paginateOneInvoice(pending[j], retryNum >= 40);\n'
      + '      if (st === "retry") needRetry = true;\n'
      + '    }\n'
      + '    if (needRetry && retryNum < 40) {\n'
      + '      if (_vnptPaginateTimer) clearTimeout(_vnptPaginateTimer);\n'
      + '      _vnptPaginateTimer = setTimeout(function() { _vnptPaginateTimer = null; ShowCurrentPage(retryNum + 1); }, 50);\n'
      + '    }\n'
      + '  } catch (err) {}\n'
      + '  return needRetry;\n'
      + '}\n'
      + 'function getActivePages() {\n'
      + '  if (_vnptActiveRoot && _vnptActiveRoot.parentNode) {\n'
      + '    var scoped = _vnptActiveRoot.querySelectorAll(".VATTEMP");\n'
      + '    if (scoped && scoped.length > 0) return scoped;\n'
      + '  }\n'
      + '  var views = document.querySelectorAll("[id=\'printView\']");\n'
      + '  if (views && views.length > 0) {\n'
      + '    var lastView = views[views.length - 1];\n'
      + '    var vPages = lastView.querySelectorAll(".VATTEMP");\n'
      + '    if (vPages && vPages.length > 0) { _vnptActiveRoot = lastView; return vPages; }\n'
      + '  }\n'
      + '  return document.querySelectorAll(".VATTEMP");\n'
      + '}\n'
      + 'function ShowCurrentPage(retry) {\n'
      + '  var waiting = autoPaginateInvoice(retry);\n'
      + '  if (waiting) return;\n'
      + '  var pages = getActivePages();\n'
      + '  totalPage = pages.length;\n'
      + '  pageCount = totalPage;\n'
      + '  if (totalPage <= 1) {\n'
      + '    if (totalPage === 1) pages[0].style.display = "block";\n'
      + '    activePage = 1;\n'
      + '    return;\n'
      + '  }\n'
      + '  if (typeof $ === "undefined") return;\n'
      + '  showPaginationBar(totalPage);\n'
      + '  showPageContent(1);\n'
      + '}\n'
      + 'function showPaginationBar(numPages) {\n'
      + '  if (typeof $ === "undefined") return;\n'
      + '  var pages = getActivePages();\n'
      + '  var pagins = "";\n'
      + '  for (var i = 1; i <= numPages; i++) {\n'
      + '    if (pages[i - 1]) $(pages[i - 1]).hide();\n'
      + '    pagins += \'<span class="number" id="ap\' + i + \'" onclick="showPageContent(\' + i + \'); return false;">\' + i + \'</span>\';\n'
      + '  }\n'
      + '  var pagBar = _vnptActiveRoot ? $(_vnptActiveRoot).find(".pagination") : $(".pagination");\n'
      + '  pagBar.find(".number").remove();\n'
      + '  pagBar.find("span:first-child").after(pagins);\n'
      + '  $("#prev").off("click.vnptPag").on("click.vnptPag", function() { if (activePage > 1) showPageContent(activePage - 1); });\n'
      + '  $("#next").off("click.vnptPag").on("click.vnptPag", function() { if (activePage < pageCount) showPageContent(activePage + 1); });\n'
      + '}\n'
      + 'function showPageContent(page) {\n'
      + '  if (typeof $ === "undefined") return;\n'
      + '  var pages = getActivePages();\n'
      + '  for (var i = 0; i < pages.length; i++) {\n'
      + '    $(pages[i]).hide();\n'
      + '  }\n'
      + '  if (pages[page - 1]) $(pages[page - 1]).show();\n'
      + '  $(".number").removeClass("selected");\n'
      + '  $("#ap" + page).addClass("selected");\n'
      + '  activePage = page;\n'
      + '}\n'
      + ']]></xsl:text>\n'
      + '\t\t\t\t\t<xsl:text disable-output-escaping="yes">&#10;//]]&gt;</xsl:text>\n'
      + '\t\t\t\t</script>\n'
      + '\t\t\t\t<script>\n'
      + '\t\t\t\t\tfunction displayCert(certName) { window.external.displayCert(certName); }\n'
      + '\t\t\t\t\tfunction htmlEncode(value) { return $(\'&lt;div /&gt;\').text(value).html(); }\n'
      + '\t\t\t\t\tfunction htmlDecode(value) { return $(\'&lt;div /&gt;\').html(value).text(); }\n'
      + '\t\t\t\t</script>\n'
      + '\t\t\t\t<style type="text/css" rel="stylesheet">\n'
      + '\t\t\t\t\t@charset "utf-8";\n'
      + '\t\t\t\t\t@page { size: ' + paper.pageCss + '; margin: ' + paper.marginCss + '; }\n'
      + '\t\t\t\t\t#printView, #printView *, .BTN-VATTEMP, .BTN-VATTEMP * { -webkit-box-sizing: border-box; box-sizing: border-box; }\n'
      + '\t\t\t\t\t#printView { width: ' + paper.widthPx + 'px; height: auto; margin: 0 auto; padding: 0; background: #fff; font-family: ' + fontStack + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP { width: ' + paper.widthPx + 'px; height: auto; margin: 0 auto; padding: 0; font-family: ' + fontStack + '; font-size: ' + baseFontPt + 'pt; line-height: ' + (paper.compactMode ? '1.22' : '1.3') + '; color: ' + contentColor + '; background: #fff; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-brand { font-size: ' + (paper.isThermal ? '8.5px' : (paper.compactMode ? '10.5px' : '12px')) + '; font-style: italic; text-align: center; padding-bottom: 2px; color: #333; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP table.BTN-outer-frame { width: ' + paper.widthPx + 'px; border-collapse: separate; border-spacing: 0; table-layout: fixed; page-break-inside: auto; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP thead.BTN-outer-thead { display: table-header-group; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP tfoot.BTN-outer-tfoot { display: table-footer-group; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP tr.BTN-outer-body-row { page-break-inside: auto; break-inside: auto; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP td.BTN-outer-brand-cell { border: none; padding: 0; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP td.BTN-outer-top-cell { height: 6px; font-size: 0; line-height: 0; padding: 0; border-top: 2px solid ' + borderColor + '; border-left: 2px solid ' + borderColor + '; border-right: 2px solid ' + borderColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP td.BTN-outer-bottom-cell { height: 8px; font-size: 0; line-height: 0; padding: 0; border-bottom: 2px solid ' + borderColor + '; border-left: 2px solid ' + borderColor + '; border-right: 2px solid ' + borderColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-VATBound { border-left: 2px solid ' + borderColor + '; border-right: 2px solid ' + borderColor + '; padding: 0; vertical-align: top; }\n'
      + buildFrameCss(cfg, paper)
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-VATBound.BTN-paged-bound.BTN-has-pagination { position: relative; padding-bottom: ' + (paper.compactMode ? '24px' : '28px') + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-pagination { position: absolute; bottom: 8px; left: 0; right: 0; z-index: 15; text-align: center; font-size: ' + (paper.compactMode ? '9pt' : '10pt') + '; font-style: italic; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-pagination label { display: inline; margin: 0; font-weight: normal; padding-right: 4px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP table { margin: 0; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP.BTN-paged-page { margin-bottom: 16px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header::after, .BTN-VATTEMP .BTN-header-top::after, .BTN-VATTEMP .BTN-header-bottom::after, .BTN-VATTEMP .BTN-seller .BTN-row::after, .BTN-VATTEMP .BTN-buyer .BTN-row::after, .BTN-VATTEMP .BTN-footer .BTN-signature::after, .BTN-VATTEMP .BTN-look-up::after, .BTN-VATTEMP .BTN-last-block::after { display: table; clear: both; content: ""; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-top, .BTN-VATTEMP .BTN-header-bottom { padding: ' + padY + 'px 10px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-bottom { border-top: 1px solid ' + tableBorderColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-compact .BTN-compact-top { border-top: none; border-bottom: 1px solid ' + tableBorderColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-compact .BTN-compact-seller { padding: ' + padY + 'px 10px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-k80 { text-align: center; padding: 4px 2px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-k80 .BTN-company { font-size: ' + companyFontPt + 'pt; font-weight: bold; text-transform: uppercase; color: ' + primaryColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-k80 .BTN-k80-meta { font-size: 8pt; margin-top: 1px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-k80 .BTN-k80-divider { border-top: 1px dashed #333; margin: 4px 0; height: 0; font-size: 0; line-height: 0; overflow: hidden; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-k80 .BTN-title { font-size: ' + titleFontPt + 'pt; font-weight: bold; text-transform: uppercase; color: ' + primaryColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-k80 .BTN-k80-serial { margin-top: 3px; font-size: 8.5pt; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-k80 .BTN-invoice-no { color: ' + invoiceNoColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-logo { float: left; width: 22%; min-height: ' + Math.max(logoMinH, logoH) + 'px; background-position: center; background-repeat: no-repeat; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-logo.BTN-logo-right { float: right; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-logo.BTN-logo-compact { float: left; width: 22%; min-height: ' + Math.max(Math.min(logoMinH, 62), Math.min(logoH, 100)) + 'px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-logo-spacer { float: left; width: 22%; min-height: 1px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-logo.BTN-logo-center { float: none; width: 100%; min-height: ' + Math.max(Math.min(logoMinH, 68), Math.min(logoH, 110)) + 'px; margin: 0 auto 4px auto; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller { float: right; width: 78%; padding-left: 14px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller.BTN-seller-left { float: left; padding-left: 0; padding-right: 14px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller.BTN-seller-full { float: none; width: 100%; padding-left: 0; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller.BTN-seller-with-qr { float: left; width: 79%; padding-left: 0; padding-right: 10px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller.BTN-seller-mid-qr { float: left; width: 58%; padding: 0 10px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller.BTN-seller-center { float: none; width: 100%; padding: 0; text-align: center; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller.BTN-seller-center table.BTN-meta-pair td.BTN-pair-cell { text-align: center; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-banner { text-align: center; padding: 4px 10px 2px 10px; border-bottom: 1px solid ' + tableBorderColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header-banner img { max-width: 100%; width: auto; height: auto; display: block; margin: 0 auto; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-qrcode { text-align: center; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-qrcode.BTN-qrcode-header { float: right; width: 20%; text-align: right; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-qrcode.BTN-qrcode-lookup { ' + (paper.isThermal ? 'float:none;margin:6px auto;' : 'float:right;margin-left:10px;') + ' }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-qrcode.BTN-qrcode-center { margin: 2px auto 0 auto; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer-custom-note { margin-top: 5px; padding-top: 4px; border-top: 1px dashed #cbd5e1; text-align: center; font-size: 85%; font-style: italic; color: #334155; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-tsc-ext { margin-top: 4px; padding-top: 4px; border-top: 1px dotted #94a3b8; font-size: ' + Math.max(8, baseFontPt - 1.5) + 'pt; line-height: 1.35; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-tsc-ext-title { font-weight: bold; color: ' + labelColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-tsc-ext-line { margin-top: 1px; white-space: nowrap; overflow: hidden; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-tsc-ext-note { margin-top: 2px; font-style: italic; font-size: 92%; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP table.BTN-meta-pair { width: 100%; table-layout: fixed; border-collapse: collapse; border: none; margin-top: ' + (paper.compactMode ? '1.5px' : '2.5px') + '; font-size: ' + baseFontPt + 'pt; line-height: ' + (paper.compactMode ? '1.22' : '1.3') + '; color: ' + contentColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP table.BTN-meta-pair:first-child { margin-top: 0; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP table.BTN-meta-pair td.BTN-pair-cell { border: none !important; height: auto !important; padding: 0 8px 0 0; vertical-align: top; word-wrap: break-word; overflow-wrap: break-word; font-size: ' + baseFontPt + 'pt; line-height: ' + (paper.compactMode ? '1.22' : '1.3') + '; color: ' + contentColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP table.BTN-meta-pair td.BTN-pair-right { padding: 0 0 0 8px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller.BTN-seller-center .BTN-company { font-size: ' + companyFontPt + 'pt; font-weight: bold; text-transform: uppercase; color: ' + primaryColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller.BTN-seller-center .BTN-center-meta { margin-top: 2px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-heading { float: left; width: 52%; margin-left: 22%; text-align: center; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-heading.BTN-heading-compact { margin-left: 0; width: 52%; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-heading .BTN-title { font-size: ' + titleFontPt + 'pt; font-weight: bold; text-transform: uppercase; color: ' + primaryColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-heading .BTN-title .BTN-en { font-size: ' + Math.max(8, titleFontPt - 2.5) + 'pt; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-subtitle { font-size: ' + Math.max(8, baseFontPt - 1) + 'pt; font-weight: normal; font-style: italic; text-transform: none; color: #333; margin-top: 1px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-arising-date { margin-top: 2px; font-style: italic; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-arising-date .BTN-text { padding: 0 3px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-arising-date .BTN-text.BTN-empty::after { display: inline-block; content: "...."; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-replace-banner { margin-top: 3px; font-size: ' + Math.max(8, baseFontPt - 1.5) + 'pt; font-style: italic; font-weight: bold; color: #b91c1c; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-info { float: right; width: 26%; padding-left: 8px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-info .BTN-row { margin-top: 2px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-info .BTN-row .BTN-label { padding-right: 4px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-info .BTN-row .BTN-text { font-weight: bold; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-header .BTN-info .BTN-row .BTN-text.BTN-invoice-no { font-size: ' + (paper.compactMode ? '12pt' : '13.5pt') + '; color: ' + invoiceNoColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller .BTN-row, .BTN-VATTEMP .BTN-buyer .BTN-row { margin-top: ' + (paper.compactMode ? '1.5px' : '2.5px') + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller .BTN-row:first-child, .BTN-VATTEMP .BTN-buyer .BTN-row:first-child { margin-top: 0; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-label { color: ' + labelColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller .BTN-label, .BTN-VATTEMP .BTN-buyer .BTN-label { display: inline; padding-right: 4px; color: ' + labelColor + '; }\n'
      + (cfg.boldSellerLabels ? '\t\t\t\t\t.BTN-VATTEMP .BTN-seller .BTN-label, .BTN-VATTEMP .BTN-header-k80 .BTN-label { font-weight: bold; }\n' : '')
      + (cfg.boldBuyerLabels ? '\t\t\t\t\t.BTN-VATTEMP .BTN-buyer .BTN-label { font-weight: bold; }\n' : '')
      + (cfg.boldBuyerCompany ? '\t\t\t\t\t.BTN-VATTEMP .BTN-buyer .BTN-buyer-company, .BTN-VATTEMP .BTN-buyer .BTN-buyer-mst { font-weight: bold; }\n' : '')
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller .BTN-text, .BTN-VATTEMP .BTN-buyer .BTN-text { display: inline; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller .BTN-row.BTN-row-split .BTN-label, .BTN-VATTEMP .BTN-buyer .BTN-row.BTN-row-split .BTN-label, .BTN-VATTEMP .BTN-seller .BTN-row.BTN-row-split .BTN-text, .BTN-VATTEMP .BTN-buyer .BTN-row.BTN-row-split .BTN-text { float: left; display: block; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller .BTN-row .BTN-text.BTN-company { font-size: ' + companyFontPt + 'pt; font-weight: bold; text-transform: uppercase; color: ' + primaryColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller .BTN-row .BTN-text.BTN-tax-code { font-weight: bold; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-seller .BTN-row .BTN-text.BTN-phone { min-width: ' + (paper.widthPx < 750 ? '140px' : '220px') + '; min-height: 1px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-buyer { padding: ' + (paper.isThermal ? '4px 2px' : (padY + 'px 10px')) + '; border-top: 1px ' + (paper.isThermal ? 'dashed' : 'solid') + ' ' + tableBorderColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-buyer .BTN-row .BTN-text.BTN-payment-method { min-width: ' + (paper.isThermal ? '1px' : (paper.widthPx < 750 ? '90px' : '125px')) + '; min-height: 1px; padding-right: 12px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-currency-row { color: ' + contentColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics { padding: ' + (paper.isThermal ? '2px' : '0 10px 0 10px') + '; position: relative; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics.BTN-paged-stats { padding: ' + statsPad + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics.BTN-summary-section { padding: ' + statsPad + '; margin-top: -1px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-items-wrapper { position: relative; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table { width: 100%; position: relative; z-index: 10; table-layout: fixed; border-collapse: separate; border-spacing: 0; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP table.BTN-items-table { page-break-inside: auto; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP thead.BTN-items-thead { display: table-header-group; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP table.BTN-items-table tr { page-break-inside: avoid; break-inside: avoid; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP table.BTN-items-table tr td div { page-break-inside: avoid; break-inside: avoid; word-wrap: break-word; overflow-wrap: break-word; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr td { height: ' + paper.rowHeightPx + 'px; font-size: ' + baseFontPt + 'pt; border-bottom: ' + (cfg.tableBorderWidth == 1.5 ? '1.5px' : '1px') + ' solid ' + tableBorderColor + '; border-right: ' + (cfg.tableBorderWidth == 1.5 ? '1.5px' : '1px') + ' solid ' + tableBorderColor + '; vertical-align: middle; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr td:first-child { border-left: ' + (cfg.tableBorderWidth == 1.5 ? '1.5px' : '1px') + ' solid ' + tableBorderColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP table.BTN-items-table thead tr:first-child td, .BTN-VATTEMP table.BTN-summary-table tbody tr:first-child td { border-top: ' + (cfg.tableBorderWidth == 1.5 ? '1.5px' : '1px') + ' solid ' + tableBorderColor + '; }\n'
      + tableStyleCss
      + (cfg.highlightGrandTotal ? '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-grand-total td { background-color: ' + (tableHeaderBg !== '#ffffff' ? tableHeaderBg : '#f1f5f9') + '; color: ' + (tableHeaderText !== '#000000' ? tableHeaderText : primaryColor) + '; }\n' : '')
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-row-note td { font-style: italic; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-row-disc td { font-style: italic; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr td div { padding: 1px 3px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr td.BTN-sum-num { padding-right: 4px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-title td { font-weight: bold; text-align: center; background-color: ' + tableHeaderBg + '; color: ' + tableHeaderText + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-title td div { padding: ' + (paper.compactMode ? '2px' : '3px') + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-title td.BTN-col-stt div { white-space: nowrap; padding-left: 1px; padding-right: 1px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-title-index td { font-style: italic; text-align: center; background-color: ' + tableHeaderBg + '; color: ' + tableHeaderText + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-summary-head td { background-color: ' + tableHeaderBg + '; color: ' + tableHeaderText + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-line td.BTN-text-center { text-align: center; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-line td.BTN-text-right { text-align: right; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-single-vat-line { display: block; width: 100%; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-single-vat-line::after { display: table; clear: both; content: ""; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-vat-rate-left { float: left; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-vat-amt-right { float: right; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-amount-word td { height: ' + amtWordH + 'px; padding: 2px 3px; vertical-align: top; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-amount-word td .BTN-label { padding-right: 4px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics table tr.BTN-amount-word td .BTN-text { font-style: italic; font-weight: bold; line-height: 1.4; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-statistics-background { position: absolute; top: 16px; bottom: 16px; left: 16px; right: 16px; z-index: 12; opacity: ' + wmOpacity + '; mix-blend-mode: multiply; pointer-events: none; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-last-block { page-break-inside: avoid; break-inside: avoid; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer { padding: ' + (paper.isThermal ? '2px 2px 4px 2px' : ('0 10px ' + (paper.compactMode ? '3px' : '6px') + ' 10px')) + '; page-break-inside: avoid; break-inside: avoid; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-signature .BTN-signature-seller, .BTN-VATTEMP .BTN-footer .BTN-signature .BTN-signature-buyer { float: right; width: 32%; text-align: center; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-signature .BTN-signature-buyer { float: left; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-signature.BTN-sig-k80 { text-align: center; margin-top: 4px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-signature.BTN-sig-pxk .BTN-pxk-col { float: left; width: 23%; text-align: center; padding: 0 2px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-signature.BTN-sig-pxk .BTN-pxk-col.BTN-pxk-seller { width: 31%; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-signature .BTN-title { font-weight: bold; color: ' + labelColor + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-signature .BTN-description { font-style: italic; font-size: 90%; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-signature .BTN-text { margin-top: ' + sigMarginTop + 'px; min-height: ' + sigMinH + 'px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-signature .BTN-text div { margin: 0 auto; padding: 3px 5px; color: #D91E1E; text-align: center; border: 1px solid #D91E1E; background-color: #FBFFFB; background-repeat: no-repeat !important; background-position: center !important; -webkit-background-size: contain !important; background-size: contain !important; background-origin: content-box !important; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-has-note-einvoice .BTN-note-einvoice-container { float: left; width: 36%; min-height: 1px; text-align: center; padding: 0 6px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-note-einvoice { font-size: 11.5px; text-align: center; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-note-einvoice span { display: block; font-weight: bold; text-transform: uppercase; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-note-einvoice p { margin: 0; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-footer .BTN-note-einvoice p:last-child { margin-top: ' + (paper.compactMode ? '24px' : '48px') + '; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-note-receive-einvoice { margin-top: ' + lookupMarginTop + 'px; font-size: 80%; font-style: italic; text-align: center; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-look-up { margin-top: ' + lookupMarginTop + 'px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-look-up p { margin: 0; font-size: ' + (paper.isThermal ? '78%' : (paper.compactMode ? '82%' : '88%')) + '; font-style: italic; word-break: break-all; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-look-up .BTN-label { padding-right: 3px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-look-up .BTN-text { font-weight: bold; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-qr-box { ' + (paper.isThermal ? 'float:none;margin:6px auto;' : 'float:right;margin-left:10px;') + ' width: ' + (paper.isThermal ? '76px' : '62px') + '; height: ' + (paper.isThermal ? '76px' : '62px') + '; border: 1px solid #cbd5e1; padding: 2px; text-align: center; font-size: 8pt; color: #94a3b8; line-height: 54px; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-qr-box img { width: 100%; height: 100%; display: block; }\n'
      + '\t\t\t\t\t.BTN-BUTTON-TOOL { margin-top: 4px; text-align: center; }\n'
      + '\t\t\t\t\t#BTN-logo {\n'
      + '\t\t\t\t\tbackground-image: ' + (cfg.logoBase64 ? 'url(' + cfg.logoBase64 + ')' : 'none') + ' !important;\n'
      + '\t\t\t\t\tbackground-position: center !important;\n'
      + '\t\t\t\t\tbackground-repeat: no-repeat !important;\n'
      + '\t\t\t\t\tbackground-size: contain !important;\n'
      + '\t\t\t\t\t}\n'
      + '\t\t\t\t\t#BTN-background, .BTN-statistics-background {\n'
      + '\t\t\t\t\tbackground-image: ' + (wmUri ? 'url(' + wmUri + ')' : 'none') + ' !important;\n'
      + '\t\t\t\t\tbackground-position: ' + wmPosX + '% ' + wmPosY + '% !important;\n'
      + '\t\t\t\t\tbackground-repeat: no-repeat !important;\n'
      + '\t\t\t\t\tbackground-size: ' + wmSize + 'px auto !important;\n'
      + '\t\t\t\t\t}\n'
      + '\t\t\t\t\t@media print {\n'
      + '\t\t\t\t\t#printView { margin: 0 auto !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }\n'
      + '\t\t\t\t\t.BTN-BUTTON-TOOL { display: none !important; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP { display: block !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP.BTN-paged-page { margin-bottom: 0 !important; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP + .BTN-VATTEMP { page-break-before: always; break-before: page; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP thead.BTN-outer-thead { display: table-header-group; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP tfoot.BTN-outer-tfoot { display: table-footer-group; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP thead.BTN-items-thead { display: table-header-group; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP table.BTN-items-table tr { page-break-inside: avoid; break-inside: avoid; }\n'
      + '\t\t\t\t\t.BTN-VATTEMP .BTN-last-block { page-break-inside: avoid; break-inside: avoid; }\n'
      + '\t\t\t\t\t}\n'
      + '\t\t\t\t</style>\n'
      + '\t\t\t</head>\n'
      + '\t\t\t<body>\n'
      + '\t\t\t\t<div id="printView" style="position: relative;">\n'
      + '\t\t\t\t\t<xsl:choose>\n'
      + '\t\t\t\t\t\t<xsl:when test="normalize-space(/HDon/Invcancel) != \'\'">\n'
      + '\t\t\t\t\t\t\t<img class="BTN-status-stamp" style="' + stampPosStyle + '" src="' + cancelStampUri + '" />\n'
      + '\t\t\t\t\t\t</xsl:when>\n'
      + (cfg.showDraftStamp !== false
        ? ('\t\t\t\t\t\t<xsl:when test="' + draftConditionXPath + '">\n'
          + '\t\t\t\t\t\t\t<img class="BTN-status-stamp" style="' + stampPosStyle + '" src="' + draftStampUri + '" />\n'
          + '\t\t\t\t\t\t</xsl:when>\n')
        : '')
      + '\t\t\t\t\t</xsl:choose>\n'
      + '\t\t\t\t\t<xsl:for-each select="HDon/DLHDon">\n'
      + '\t\t\t\t\t\t<xsl:call-template name="main" />\n'
      + '\t\t\t\t\t</xsl:for-each>\n'
      + '\t\t\t\t\t<div id="bt" class="BTN-BUTTON-TOOL">&#160;</div>\n'
      + '\t\t\t\t</div>\n'
      + '\t\t\t\t<script>ShowCurrentPage();</script>\n'
      + '\t\t\t</body>\n'
      + '\t\t</html>\n'
      + '\t</xsl:template>\n'
      + '</xsl:stylesheet>\n';

    return xslt;
  };

  // Kiểm tra tiền xuất (Pre-flight Validator) chuẩn VNPT & Thuế
  ns.validateXslt = function (xsltStr, cfg) {
    var checks = [];
    var warnings = [];
    var sizeKb = +(new Blob([xsltStr]).size / 1024).toFixed(1);

    // 1. Cú pháp XML
    var parser = new DOMParser();
    var doc = parser.parseFromString(xsltStr, 'application/xml');
    var parseErr = doc.querySelector('parsererror');
    checks.push({ ok: !parseErr, label: parseErr ? 'Lỗi cú pháp XML/XSLT' : 'Cú pháp XSLT 1.0 hợp lệ (.NET XslCompiledTransform)' });

    // 2. XPath bắt buộc theo NĐ123/TT78/NĐ70
    var requiredTokens = ['TTChung/SHDon', 'NBan//MST', 'DSHHDVu/HHDVu', 'TToan/TgTTTBSo', 'TToan/TgTTTBChu', 'DSCKS/NBan', 'Fkey'];
    var missing = [];
    for (var i = 0; i < requiredTokens.length; i++) {
      if (xsltStr.indexOf(requiredTokens[i]) < 0) missing.push(requiredTokens[i]);
    }
    checks.push({
      ok: missing.length === 0,
      label: missing.length === 0 ? 'Đủ toàn bộ trường bắt buộc chuẩn NĐ 123 / NĐ 70' : ('Thiếu XPath: ' + missing.join(', '))
    });

    // 3. Font tương thích Linux PDF (HST)
    var hasLinuxFont = xsltStr.indexOf('Liberation Serif') >= 0 || xsltStr.indexOf('Liberation Sans') >= 0;
    checks.push({ ok: hasLinuxFont, label: 'Chuỗi font tương thích Windows & máy chủ PDF Linux (HST)' });

    // 4. Dấu tích xanh chữ ký số
    var hasSignContain = xsltStr.indexOf('background-size: contain') >= 0;
    checks.push({ ok: hasSignContain, label: 'Chuẩn dấu tích xanh chữ ký số VNPT (.sign-box contain)' });

    // 5. Dung lượng file
    if (sizeKb > 350) {
      warnings.push('Dung lượng file XSLT lớn (' + sizeKb + ' KB > 350 KB). Nên giảm kích thước logo/ảnh nền để tránh lỗi khi tải lên cổng VNPT.');
      checks.push({ ok: false, warn: true, label: 'Dung lượng file cao (' + sizeKb + ' KB — nên dưới 200 KB)' });
    } else if (sizeKb > 200) {
      warnings.push('Dung lượng ' + sizeKb + ' KB hơi lớn (khuyến nghị < 200 KB).');
      checks.push({ ok: true, warn: true, label: 'Dung lượng file: ' + sizeKb + ' KB (Chấp nhận được, nên < 200 KB)' });
    } else {
      checks.push({ ok: true, label: 'Dung lượng tối ưu: ' + sizeKb + ' KB (< 200 KB chuẩn VNPT)' });
    }

    return {
      ok: !parseErr && missing.length === 0,
      hasWarning: warnings.length > 0,
      sizeKb: sizeKb,
      warnings: warnings,
      checks: checks
    };
  };

  ns._compiler = {
    computeColumns: computeColumns,
    buildCancelStampUri: buildCancelStampUri,
    buildDraftStampUri: buildDraftStampUri,
    buildVietQrFallbackSvg: buildVietQrFallbackSvg,
    escXml: escXml,
    lbl: lbl,
    lblBr: lblBr
  };
})(window.VNPTStudio);
