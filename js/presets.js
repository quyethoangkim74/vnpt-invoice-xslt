// Bộ khung viền SVG, khổ giấy A4/A5/K80, 7 loại chứng từ chuẩn NĐ123/TT78/NĐ70, phối màu & preset
window.VNPTStudio = window.VNPTStudio || {};

window.VNPTStudio.PAPER_SPECS = {
  'A4_PORTRAIT': {
    id: 'A4_PORTRAIT',
    label: 'A4 Dọc (210 × 297 mm)',
    shortTag: 'A4',
    pageCss: 'A4 portrait',
    marginCss: '5mm 8mm 5mm 8mm',
    widthPx: 830,
    defaultMaxHeight: 1165,
    targetFillHeight: 1172,
    baseFontPt: 11,
    titleFontPt: 15,
    companyFontPt: 14.5,
    rowHeightPx: 24,
    sigMinHeightPx: 88,
    logoMinHeight: 82,
    compactMode: false,
    isThermal: false
  },
  'A5_LANDSCAPE': {
    id: 'A5_LANDSCAPE',
    label: 'A5 Ngang (210 × 148 mm)',
    shortTag: 'A5_Ngang',
    pageCss: 'A5 landscape',
    marginCss: '3.5mm 6mm 3.5mm 6mm',
    widthPx: 830,
    defaultMaxHeight: 560,
    targetFillHeight: 572,
    baseFontPt: 8.5,
    titleFontPt: 12,
    companyFontPt: 11.5,
    rowHeightPx: 18,
    sigMinHeightPx: 54,
    logoMinHeight: 44,
    compactMode: true,
    isThermal: false
  },
  'A5_PORTRAIT': {
    id: 'A5_PORTRAIT',
    label: 'A5 Dọc (148 × 210 mm)',
    shortTag: 'A5_Doc',
    pageCss: 'A5 portrait',
    marginCss: '5mm 6mm 5mm 6mm',
    widthPx: 620,
    defaultMaxHeight: 875,
    targetFillHeight: 892,
    baseFontPt: 9,
    titleFontPt: 12.5,
    companyFontPt: 11.5,
    rowHeightPx: 20,
    sigMinHeightPx: 68,
    logoMinHeight: 58,
    compactMode: true,
    isThermal: false
  },
  'K80_THERMAL': {
    id: 'K80_THERMAL',
    label: 'Khổ in nhiệt K80 (80mm — Máy tính tiền)',
    shortTag: 'K80',
    pageCss: '80mm auto',
    marginCss: '2mm 2mm 2mm 2mm',
    widthPx: 304,
    defaultMaxHeight: 3000,
    targetFillHeight: 0,
    baseFontPt: 8.5,
    titleFontPt: 11,
    companyFontPt: 10,
    rowHeightPx: 18,
    sigMinHeightPx: 36,
    logoMinHeight: 42,
    compactMode: true,
    isThermal: true
  }
};

window.VNPTStudio.INVOICE_TYPES = {
  'GTGT_1': {
    id: 'GTGT_1',
    shortTag: 'GTGT_1Thue',
    label: 'Hóa đơn GTGT (1 thuế suất)',
    patternHint: 'Mẫu 1C... (TT78 / NĐ70) — 6 cột chuẩn',
    defaultTitleVi: 'HÓA ĐƠN GIÁ TRỊ GIA TĂNG',
    defaultTitleEn: '(VAT INVOICE)',
    isMultiVat: false,
    isSalesInvoice: false,
    isMtt: false,
    isPxk: false,
    showVatSummaryRow: true
  },
  'GTGT_MULTI': {
    id: 'GTGT_MULTI',
    shortTag: 'GTGT_NhieuThue',
    label: 'Hóa đơn GTGT (Nhiều thuế suất)',
    patternHint: 'Mẫu 1C... — 9 cột + Bảng tổng hợp 0/5/8/10%',
    defaultTitleVi: 'HÓA ĐƠN GIÁ TRỊ GIA TĂNG',
    defaultTitleEn: '(VAT INVOICE)',
    isMultiVat: true,
    isSalesInvoice: false,
    isMtt: false,
    isPxk: false,
    showVatSummaryRow: true
  },
  'BAN_HANG_1': {
    id: 'BAN_HANG_1',
    shortTag: 'BanHang',
    label: 'Hóa đơn Bán hàng (02GTTT — Không thuế GTGT)',
    patternHint: 'Mẫu 2C... / 2K... (NĐ 123 / NĐ 70 / TT 32) — 6 cột, không tách thuế GTGT',
    defaultTitleVi: 'HÓA ĐƠN BÁN HÀNG',
    defaultTitleEn: '(SALES INVOICE)',
    isMultiVat: false,
    isSalesInvoice: true,
    isMtt: false,
    isPxk: false,
    showVatSummaryRow: false
  },
  'MTT_GTGT': {
    id: 'MTT_GTGT',
    shortTag: 'MTT_GTGT',
    label: 'HĐ GTGT khởi tạo từ Máy tính tiền',
    patternHint: 'Mẫu 1C...M... (NĐ70/2025) — Hợp khổ A5 & K80',
    defaultTitleVi: 'HÓA ĐƠN GIÁ TRỊ GIA TĂNG',
    defaultTitleEn: '(VAT INVOICE — POS)',
    subTitleVi: '(Khởi tạo từ máy tính tiền)',
    subTitleEn: '(Generated from cash register)',
    isMultiVat: false,
    isSalesInvoice: false,
    isMtt: true,
    isPxk: false,
    showVatSummaryRow: true
  },
  'MTT_BAN_HANG': {
    id: 'MTT_BAN_HANG',
    shortTag: 'MTT_BanHang',
    label: 'HĐ Bán hàng từ Máy tính tiền',
    patternHint: 'Mẫu 2C...M... (NĐ 70 / TT 32) — Không thuế GTGT, hợp khổ A5 & K80',
    defaultTitleVi: 'HÓA ĐƠN BÁN HÀNG',
    defaultTitleEn: '(SALES INVOICE — POS)',
    subTitleVi: '(Khởi tạo từ máy tính tiền)',
    subTitleEn: '(Generated from cash register)',
    isMultiVat: false,
    isSalesInvoice: true,
    isMtt: true,
    isPxk: false,
    showVatSummaryRow: false
  },
  'PXK_VCNB': {
    id: 'PXK_VCNB',
    shortTag: 'PXK_VCNB',
    label: 'Phiếu xuất kho kiêm VCNB',
    patternHint: 'Mẫu 6C... (03XKNB) — Lệnh điều động & Vận chuyển',
    defaultTitleVi: 'PHIẾU XUẤT KHO KIÊM VẬN CHUYỂN NỘI BỘ',
    defaultTitleEn: '(DELIVERY NOTE FOR INTERNAL TRANSFER)',
    isMultiVat: false,
    isSalesInvoice: true,
    isMtt: false,
    isPxk: true,
    pxkKind: 'vcnb',
    showVatSummaryRow: false
  },
  'PXK_DL': {
    id: 'PXK_DL',
    shortTag: 'PXK_DaiLy',
    label: 'Phiếu xuất kho hàng gửi bán đại lý',
    patternHint: 'Mẫu 6C... (04HGDL) — Hợp đồng đại lý & Kho nhận',
    defaultTitleVi: 'PHIẾU XUẤT KHO HÀNG GỬI BÁN ĐẠI LÝ',
    defaultTitleEn: '(DELIVERY NOTE FOR CONSIGNMENT)',
    isMultiVat: false,
    isSalesInvoice: true,
    isMtt: false,
    isPxk: true,
    pxkKind: 'daily',
    showVatSummaryRow: false
  },
  'TSC_BAN': {
    id: 'TSC_BAN',
    shortTag: 'Ban_TaiSanCong',
    label: 'Hóa đơn Bán tài sản công (08/TSC-HĐ)',
    patternHint: 'Mẫu 3C... (NĐ 123 / TT 78) — QĐ bán, Hình thức bán, Vận chuyển',
    defaultTitleVi: 'HÓA ĐƠN BÁN TÀI SẢN CÔNG',
    defaultTitleEn: '(PUBLIC ASSET SALE INVOICE)',
    isMultiVat: false,
    isSalesInvoice: true,
    isMtt: false,
    isPxk: false,
    isTsc: true,
    showVatSummaryRow: false
  }
};

// Tạo SVG khung viền hoa văn siêu nhẹ dưới dạng data URI (< 2KB, nét tuyệt đối khi in PDF)
window.VNPTStudio.buildFrameSvgDataUri = function (frameStyle, color) {
  var c = color || '#1e3a5f';
  var svg = '';
  if (frameStyle === 'ornate_classic') {
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 1160" preserveAspectRatio="none">'
      + '<rect x="3" y="3" width="824" height="1154" fill="none" stroke="' + c + '" stroke-width="3"/>'
      + '<rect x="9" y="9" width="812" height="1142" fill="none" stroke="' + c + '" stroke-width="1"/>'
      + '<path d="M3,36 L36,3 M794,3 L827,36 M3,1124 L36,1157 M794,1157 L827,1124" stroke="' + c + '" stroke-width="2" fill="none"/>'
      + '<path d="M9,28 C20,28 28,20 28,9 M821,28 C810,28 802,20 802,9 M9,1132 C20,1132 28,1140 28,1151 M821,1132 C810,1132 802,1140 802,1151" stroke="' + c + '" stroke-width="1.6" fill="none"/>'
      + '</svg>';
  } else if (frameStyle === 'vnpt_modern') {
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 1160" preserveAspectRatio="none">'
      + '<rect x="2" y="2" width="826" height="1156" rx="8" ry="8" fill="none" stroke="' + c + '" stroke-width="2.5"/>'
      + '<rect x="7" y="7" width="816" height="1146" rx="5" ry="5" fill="none" stroke="' + c + '" stroke-width="0.9" stroke-dasharray="6,3"/>'
      + '<path d="M2,28 L2,2 L28,2 M802,2 L828,2 L828,28 M2,1132 L2,1158 L28,1158 M802,1158 L828,1158 L828,1132" stroke="' + c + '" stroke-width="4" fill="none"/>'
      + '</svg>';
  } else if (frameStyle === 'royal_corner') {
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 1160" preserveAspectRatio="none">'
      + '<rect x="4" y="4" width="822" height="1152" fill="none" stroke="' + c + '" stroke-width="2.5"/>'
      + '<rect x="10" y="10" width="810" height="1140" fill="none" stroke="' + c + '" stroke-width="1"/>'
      + '<rect x="4" y="4" width="18" height="18" fill="none" stroke="' + c + '" stroke-width="2"/>'
      + '<rect x="808" y="4" width="18" height="18" fill="none" stroke="' + c + '" stroke-width="2"/>'
      + '<rect x="4" y="1138" width="18" height="18" fill="none" stroke="' + c + '" stroke-width="2"/>'
      + '<rect x="808" y="1138" width="18" height="18" fill="none" stroke="' + c + '" stroke-width="2"/>'
      + '<circle cx="13" cy="13" r="3" fill="' + c + '"/><circle cx="817" cy="13" r="3" fill="' + c + '"/>'
      + '<circle cx="13" cy="1147" r="3" fill="' + c + '"/><circle cx="817" cy="1147" r="3" fill="' + c + '"/>'
      + '</svg>';
  } else if (frameStyle === 'trong_dong') {
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 1160" preserveAspectRatio="none">'
      + '<rect x="3" y="3" width="824" height="1154" fill="none" stroke="' + c + '" stroke-width="3"/>'
      + '<rect x="9" y="9" width="812" height="1142" fill="none" stroke="' + c + '" stroke-width="1.2"/>'
      + '<rect x="13" y="13" width="804" height="1134" fill="none" stroke="' + c + '" stroke-width="0.6" stroke-dasharray="3,3"/>'
      + '<g fill="none" stroke="' + c + '" stroke-width="1.4">'
      + '<circle cx="17" cy="17" r="7.5" fill="#fff"/><circle cx="17" cy="17" r="3"/><path d="M17,7 L17,12 M17,22 L17,27 M7,17 L12,17 M22,17 L27,17"/>'
      + '<circle cx="813" cy="17" r="7.5" fill="#fff"/><circle cx="813" cy="17" r="3"/><path d="M813,7 L813,12 M813,22 L813,27 M803,17 L808,17 M818,17 L823,17"/>'
      + '<circle cx="17" cy="1143" r="7.5" fill="#fff"/><circle cx="17" cy="1143" r="3"/><path d="M17,1133 L17,1138 M17,1148 L17,1153 M7,1143 L12,1143 M22,1143 L27,1143"/>'
      + '<circle cx="813" cy="1143" r="7.5" fill="#fff"/><circle cx="813" cy="1143" r="3"/><path d="M813,1133 L813,1138 M813,1148 L813,1153 M803,1143 L808,1143 M818,1143 L823,1143"/>'
      + '</g></svg>';
  } else if (frameStyle === 'hoa_sen') {
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 1160" preserveAspectRatio="none">'
      + '<rect x="4" y="4" width="822" height="1152" rx="6" ry="6" fill="none" stroke="' + c + '" stroke-width="2.5"/>'
      + '<rect x="10" y="10" width="810" height="1140" rx="3" ry="3" fill="none" stroke="' + c + '" stroke-width="0.9"/>'
      + '<g fill="none" stroke="' + c + '" stroke-width="1.5">'
      + '<path d="M10,34 C10,16 16,10 34,10 C22,18 18,22 10,34 Z M10,24 C18,24 24,18 24,10"/>'
      + '<path d="M820,34 C820,16 814,10 796,10 C808,18 812,22 820,34 Z M820,24 C812,24 806,18 806,10"/>'
      + '<path d="M10,1126 C10,1144 16,1150 34,1150 C22,1142 18,1138 10,1126 Z M10,1136 C18,1136 24,1142 24,1150"/>'
      + '<path d="M820,1126 C820,1144 814,1150 796,1150 C808,1142 812,1138 820,1126 Z M820,1136 C812,1136 806,1142 806,1150"/>'
      + '</g></svg>';
  } else if (frameStyle === 'gold_double') {
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 1160" preserveAspectRatio="none">'
      + '<rect x="2" y="2" width="826" height="1156" fill="none" stroke="' + c + '" stroke-width="4"/>'
      + '<rect x="8" y="8" width="814" height="1144" fill="none" stroke="' + c + '" stroke-width="1"/>'
      + '<rect x="12" y="12" width="806" height="1136" fill="none" stroke="' + c + '" stroke-width="1.5"/>'
      + '<path d="M2,18 L18,18 L18,2 M828,18 L812,18 L812,2 M2,1142 L18,1142 L18,1158 M828,1142 L812,1142 L812,1158" fill="none" stroke="' + c + '" stroke-width="2"/>'
      + '</svg>';
  } else if (frameStyle === 'trong_dong_border') {
    var topTicks = '', botTicks = '', leftTicks = '', rightTicks = '';
    for (var tx = 28; tx <= 802; tx += 12) {
      topTicks += 'M' + tx + ',5 L' + (tx + 6) + ',11 L' + (tx + 12) + ',5 ';
      botTicks += 'M' + tx + ',1155 L' + (tx + 6) + ',1149 L' + (tx + 12) + ',1155 ';
    }
    for (var ty = 28; ty <= 1132; ty += 12) {
      leftTicks += 'M5,' + ty + ' L11,' + (ty + 6) + ' L5,' + (ty + 12) + ' ';
      rightTicks += 'M825,' + ty + ' L819,' + (ty + 6) + ' L825,' + (ty + 12) + ' ';
    }
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 1160" preserveAspectRatio="none">'
      + '<rect x="3" y="3" width="824" height="1154" fill="none" stroke="' + c + '" stroke-width="2.4"/>'
      + '<rect x="12" y="12" width="806" height="1136" fill="none" stroke="' + c + '" stroke-width="1.2"/>'
      + '<path d="' + topTicks + botTicks + leftTicks + rightTicks + '" fill="none" stroke="' + c + '" stroke-width="1" opacity="0.85"/>'
      + '<g fill="none" stroke="' + c + '" stroke-width="1.4">'
      + '<rect x="3" y="3" width="22" height="22" fill="#fff"/><circle cx="14" cy="14" r="6.5"/><circle cx="14" cy="14" r="2.5" fill="' + c + '"/>'
      + '<rect x="805" y="3" width="22" height="22" fill="#fff"/><circle cx="816" cy="14" r="6.5"/><circle cx="816" cy="14" r="2.5" fill="' + c + '"/>'
      + '<rect x="3" y="1135" width="22" height="22" fill="#fff"/><circle cx="14" cy="1146" r="6.5"/><circle cx="14" cy="1146" r="2.5" fill="' + c + '"/>'
      + '<rect x="805" y="1135" width="22" height="22" fill="#fff"/><circle cx="816" cy="1146" r="6.5"/><circle cx="816" cy="1146" r="2.5" fill="' + c + '"/>'
      + '</g></svg>';
  } else {
    return '';
  }
  return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
};

// Bộ 6 hoa văn nền giữa hóa đơn chuẩn Việt Nam (SVG vector siêu nhẹ, đồng bộ theo màu khung)
window.VNPTStudio.WATERMARK_PATTERNS = [
  { id: 'trong_dong_lac_hong', name: 'Trống đồng Đông Sơn', desc: 'Mặt trời 12 tia, vành răng cưa & Chim Lạc cổ điển' },
  { id: 'trong_dong_tinh_gian', name: 'Trống đồng 16 tia mảnh', desc: 'Mặt trời 16 tia & hồi văn mảnh, dễ đọc chữ' },
  { id: 'hoa_sen_cach_dieu', name: 'Hoa sen 12 cánh', desc: 'Đài sen đối xứng sang trọng, hợp doanh nghiệp' },
  { id: 'guilloche_rosette', name: 'Hoa văn Guilloche', desc: 'Hoa thị đan lưới chuẩn chứng từ ngân hàng / Thuế' },
  { id: 'hoa_cuc_co_dien', name: 'Hoa văn Cung đình', desc: 'Vòng hoa thị 8 cánh & họa tiết mây cổ điển' },
  { id: 'sao_nguyet_que', name: 'Sao vàng & Nguyệt quế', desc: 'Trang trọng, hợp cơ quan Nhà nước / Tài sản công' }
];

window.VNPTStudio.buildWatermarkPatternSvgDataUri = function (patternId, color) {
  var c = color || '#0d47a1';
  var svg = '';
  var i, a;

  if (patternId === 'trong_dong_lac_hong') {
    var rays = '', chevrons = '', ringDots = '', birds = '', outerZig = '';
    for (i = 0; i < 12; i++) {
      a = i * 30;
      rays += '<polygon points="250,180 241,226 259,226" fill="' + c + '" transform="rotate(' + a + ' 250 250)"/>';
      rays += '<path d="M250,192 L246,210 L254,210 Z" fill="none" stroke="' + c + '" stroke-width="1.2" transform="rotate(' + (a + 15) + ' 250 250)"/>';
    }
    for (i = 0; i < 36; i++) {
      a = i * 10;
      chevrons += '<path d="M246,147 L250,136 L254,147" fill="none" stroke="' + c + '" stroke-width="1.3" transform="rotate(' + a + ' 250 250)"/>';
    }
    for (i = 0; i < 24; i++) {
      a = i * 15;
      ringDots += '<g transform="rotate(' + a + ' 250 250)"><circle cx="250" cy="122" r="5" fill="none" stroke="' + c + '" stroke-width="1.2"/><circle cx="250" cy="122" r="1.6" fill="' + c + '"/></g>';
    }
    for (i = 0; i < 8; i++) {
      a = i * 45;
      birds += '<g transform="rotate(' + a + ' 250 250)">'
        + '<path d="M225,84 C234,79 246,79 258,83 C266,85 273,82 280,79 C274,86 266,90 257,90 C248,90 240,88 232,91 Z" fill="' + c + '"/>'
        + '<path d="M242,81 C246,68 256,64 268,69 C258,72 252,76 249,82 Z" fill="' + c + '" opacity="0.88"/>'
        + '<path d="M236,88 C230,96 222,98 214,95 C221,93 227,90 232,87 Z" fill="' + c + '" opacity="0.85"/>'
        + '</g>';
    }
    for (i = 0; i < 48; i++) {
      a = i * 7.5;
      outerZig += '<path d="M247,42 L250,31 L253,42" fill="none" stroke="' + c + '" stroke-width="1.3" transform="rotate(' + a + ' 250 250)"/>';
    }
    svg = '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">'
      + '<circle cx="250" cy="250" r="236" fill="none" stroke="' + c + '" stroke-width="3.5"/>'
      + '<circle cx="250" cy="250" r="228" fill="none" stroke="' + c + '" stroke-width="1.2"/>'
      + outerZig
      + '<circle cx="250" cy="250" r="205" fill="none" stroke="' + c + '" stroke-width="2"/>'
      + '<circle cx="250" cy="250" r="198" fill="none" stroke="' + c + '" stroke-width="1"/>'
      + birds
      + '<circle cx="250" cy="250" r="144" fill="none" stroke="' + c + '" stroke-width="2"/>'
      + '<circle cx="250" cy="250" r="137" fill="none" stroke="' + c + '" stroke-width="1"/>'
      + ringDots
      + '<circle cx="250" cy="250" r="118" fill="none" stroke="' + c + '" stroke-width="1.5"/>'
      + chevrons
      + '<circle cx="250" cy="250" r="98" fill="none" stroke="' + c + '" stroke-width="2"/>'
      + '<circle cx="250" cy="250" r="80" fill="none" stroke="' + c + '" stroke-width="1.4"/>'
      + rays
      + '<circle cx="250" cy="250" r="30" fill="none" stroke="' + c + '" stroke-width="2.5"/>'
      + '<circle cx="250" cy="250" r="18" fill="' + c + '"/>'
      + '</svg>';
  } else if (patternId === 'trong_dong_tinh_gian') {
    var r16 = '', ticks = '', frets = '';
    for (i = 0; i < 16; i++) {
      a = i * 22.5;
      r16 += '<polygon points="250,152 244,218 256,218" fill="none" stroke="' + c + '" stroke-width="1.6" transform="rotate(' + a + ' 250 250)"/>';
    }
    for (i = 0; i < 64; i++) {
      a = i * 5.625;
      ticks += '<line x1="250" y1="62" x2="250" y2="76" stroke="' + c + '" stroke-width="1.2" transform="rotate(' + a + ' 250 250)"/>';
    }
    for (i = 0; i < 32; i++) {
      a = i * 11.25;
      frets += '<path d="M242,46 L242,34 L254,34 L254,42 L247,42" fill="none" stroke="' + c + '" stroke-width="1.3" transform="rotate(' + a + ' 250 250)"/>';
    }
    svg = '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">'
      + '<circle cx="250" cy="250" r="234" fill="none" stroke="' + c + '" stroke-width="2.6"/>'
      + '<circle cx="250" cy="250" r="224" fill="none" stroke="' + c + '" stroke-width="1"/>'
      + frets
      + '<circle cx="250" cy="250" r="196" fill="none" stroke="' + c + '" stroke-width="1.6"/>'
      + ticks
      + '<circle cx="250" cy="250" r="168" fill="none" stroke="' + c + '" stroke-width="1.4" stroke-dasharray="6,4"/>'
      + '<circle cx="250" cy="250" r="142" fill="none" stroke="' + c + '" stroke-width="1.8"/>'
      + '<circle cx="250" cy="250" r="106" fill="none" stroke="' + c + '" stroke-width="1.2"/>'
      + r16
      + '<circle cx="250" cy="250" r="32" fill="none" stroke="' + c + '" stroke-width="2"/>'
      + '<circle cx="250" cy="250" r="14" fill="none" stroke="' + c + '" stroke-width="2"/>'
      + '<circle cx="250" cy="250" r="5" fill="' + c + '"/>'
      + '</svg>';
  } else if (patternId === 'hoa_sen_cach_dieu') {
    var outerPetals = '', innerPetals = '', lotusRing = '';
    for (i = 0; i < 12; i++) {
      a = i * 30;
      outerPetals += '<path d="M250,56 C278,108 286,162 250,218 C214,162 222,108 250,56 Z" fill="none" stroke="' + c + '" stroke-width="2" transform="rotate(' + a + ' 250 250)"/>';
      innerPetals += '<path d="M250,114 C268,148 272,184 250,222 C228,184 232,148 250,114 Z" fill="none" stroke="' + c + '" stroke-width="1.6" transform="rotate(' + (a + 15) + ' 250 250)"/>';
    }
    for (i = 0; i < 24; i++) {
      a = i * 15;
      lotusRing += '<circle cx="250" cy="36" r="4" fill="' + c + '" opacity="0.7" transform="rotate(' + a + ' 250 250)"/>';
    }
    svg = '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">'
      + '<circle cx="250" cy="250" r="234" fill="none" stroke="' + c + '" stroke-width="2.2"/>'
      + '<circle cx="250" cy="250" r="224" fill="none" stroke="' + c + '" stroke-width="1" stroke-dasharray="4,4"/>'
      + lotusRing
      + outerPetals
      + innerPetals
      + '<circle cx="250" cy="250" r="36" fill="#fff" stroke="' + c + '" stroke-width="2.2"/>'
      + '<circle cx="250" cy="250" r="24" fill="none" stroke="' + c + '" stroke-width="1.2" stroke-dasharray="3,3"/>'
      + '<circle cx="250" cy="250" r="8" fill="' + c + '"/>'
      + '</svg>';
  } else if (patternId === 'guilloche_rosette') {
    var ellipses = '', scallops = '';
    for (i = 0; i < 18; i++) {
      a = i * 10;
      ellipses += '<ellipse cx="250" cy="250" rx="212" ry="74" fill="none" stroke="' + c + '" stroke-width="1.15" transform="rotate(' + a + ' 250 250)"/>';
    }
    for (i = 0; i < 36; i++) {
      a = i * 10;
      scallops += '<circle cx="250" cy="36" r="14" fill="none" stroke="' + c + '" stroke-width="1.1" transform="rotate(' + a + ' 250 250)"/>';
    }
    svg = '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">'
      + '<circle cx="250" cy="250" r="234" fill="none" stroke="' + c + '" stroke-width="2.2"/>'
      + scallops
      + ellipses
      + '<circle cx="250" cy="250" r="118" fill="none" stroke="' + c + '" stroke-width="1.4"/>'
      + '<circle cx="250" cy="250" r="56" fill="none" stroke="' + c + '" stroke-width="1.6"/>'
      + '<circle cx="250" cy="250" r="18" fill="none" stroke="' + c + '" stroke-width="1.4"/>'
      + '</svg>';
  } else if (patternId === 'hoa_cuc_co_dien') {
    var petals8 = '', clouds = '';
    for (i = 0; i < 8; i++) {
      a = i * 45;
      petals8 += '<g transform="rotate(' + a + ' 250 250)">'
        + '<path d="M250,82 C276,104 282,154 250,210 C218,154 224,104 250,82 Z" fill="none" stroke="' + c + '" stroke-width="2.2"/>'
        + '<path d="M250,104 C264,124 268,158 250,196 C232,158 236,124 250,104 Z" fill="none" stroke="' + c + '" stroke-width="1.1"/>'
        + '<path d="M214,68 C228,46 272,46 286,68" fill="none" stroke="' + c + '" stroke-width="1.8"/>'
        + '</g>';
    }
    for (i = 0; i < 16; i++) {
      a = i * 22.5;
      clouds += '<path d="M236,42 Q250,26 264,42" fill="none" stroke="' + c + '" stroke-width="1.4" transform="rotate(' + a + ' 250 250)"/>';
    }
    svg = '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">'
      + '<circle cx="250" cy="250" r="236" fill="none" stroke="' + c + '" stroke-width="2.8"/>'
      + '<circle cx="250" cy="250" r="224" fill="none" stroke="' + c + '" stroke-width="1.2"/>'
      + clouds
      + '<circle cx="250" cy="250" r="192" fill="none" stroke="' + c + '" stroke-width="1.5"/>'
      + petals8
      + '<circle cx="250" cy="250" r="38" fill="#fff" stroke="' + c + '" stroke-width="2.2"/>'
      + '<circle cx="250" cy="250" r="22" fill="none" stroke="' + c + '" stroke-width="1.4"/>'
      + '<circle cx="250" cy="250" r="9" fill="' + c + '"/>'
      + '</svg>';
  } else if (patternId === 'sao_nguyet_que') {
    var leaves = '';
    for (i = 0; i < 11; i++) {
      a = -68 + i * 13.6;
      leaves += '<g transform="rotate(' + a + ' 250 250)">'
        + '<path d="M74,250 C88,236 106,238 114,250 C106,262 88,264 74,250 Z" fill="' + c + '" opacity="0.82"/>'
        + '<path d="M426,250 C412,236 394,238 386,250 C394,262 412,264 426,250 Z" fill="' + c + '" opacity="0.82"/>'
        + '</g>';
    }
    svg = '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">'
      + '<circle cx="250" cy="250" r="232" fill="none" stroke="' + c + '" stroke-width="3"/>'
      + '<circle cx="250" cy="250" r="222" fill="none" stroke="' + c + '" stroke-width="1.2"/>'
      + '<circle cx="250" cy="250" r="158" fill="none" stroke="' + c + '" stroke-width="1.5" stroke-dasharray="5,4"/>'
      + leaves
      + '<path d="M180,404 C218,430 282,430 320,404" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/>'
      + '<polygon points="250,126 278,208 364,208 294,258 320,340 250,290 180,340 206,258 136,208 222,208" fill="none" stroke="' + c + '" stroke-width="4" stroke-linejoin="round"/>'
      + '<polygon points="250,152 271,214 336,214 283,252 303,314 250,276 197,314 217,252 164,214 229,214" fill="' + c + '" opacity="0.28"/>'
      + '</svg>';
  } else {
    return '';
  }
  return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
};

window.VNPTStudio.FRAME_STYLES = [
  { id: 'single', label: 'Viền đơn chuẩn (2px)' },
  { id: 'double', label: 'Viền đôi cổ điển (Double)' },
  { id: 'thick_thin', label: 'Khung kép dày - mỏng' },
  { id: 'rounded', label: 'Viền bo góc hiện đại' },
  { id: 'ornate_classic', label: 'Hoa văn góc cổ điển (SVG)' },
  { id: 'vnpt_modern', label: 'Khung góc nhấn hiện đại (SVG)' },
  { id: 'royal_corner', label: 'Khung ô góc truyền thống (SVG)' },
  { id: 'trong_dong', label: 'Hoa văn Trống đồng góc (SVG)' },
  { id: 'trong_dong_border', label: 'Hoa văn Trống đồng chạy viền 4 cạnh (SVG)' },
  { id: 'hoa_sen', label: 'Hoa văn Hoa sen góc (SVG)' },
  { id: 'gold_double', label: 'Khung chỉ kép trang trọng (SVG)' },
  { id: 'custom_image', label: 'Ảnh khung viền tự tải lên' }
];

window.VNPTStudio.COLOR_THEMES = [
  {
    id: 'classic_black',
    name: 'Đen Thuế',
    swatch: '#111827',
    patch: { primaryColor: '#000000', borderColor: '#333333', tableBorderColor: '#000000', tableHeaderBg: '#ffffff', tableHeaderText: '#000000', invoiceNoColor: '#ff0000', watermarkColor: '#334155' }
  },
  {
    id: 'vnpt_blue',
    name: 'Xanh VNPT',
    swatch: '#0056b3',
    patch: { primaryColor: '#0d47a1', borderColor: '#0d47a1', tableBorderColor: '#1e3a5f', tableHeaderBg: '#eef5fc', tableHeaderText: '#0d47a1', invoiceNoColor: '#dc2626', watermarkColor: '#0d47a1' }
  },
  {
    id: 'crimson_red',
    name: 'Đỏ Đô',
    swatch: '#991b1b',
    patch: { primaryColor: '#8b0000', borderColor: '#991b1b', tableBorderColor: '#451a1a', tableHeaderBg: '#fef2f2', tableHeaderText: '#8b0000', invoiceNoColor: '#dc2626', watermarkColor: '#991b1b' }
  },
  {
    id: 'royal_gold',
    name: 'Vàng Gold',
    swatch: '#a16207',
    patch: { primaryColor: '#713f12', borderColor: '#a16207', tableBorderColor: '#78350f', tableHeaderBg: '#fefce8', tableHeaderText: '#713f12', invoiceNoColor: '#b91c1c', watermarkColor: '#a16207' }
  },
  {
    id: 'medical_green',
    name: 'Xanh Lá',
    swatch: '#166534',
    patch: { primaryColor: '#14532d', borderColor: '#166534', tableBorderColor: '#1b4332', tableHeaderBg: '#f0fdf4', tableHeaderText: '#14532d', invoiceNoColor: '#dc2626', watermarkColor: '#166534' }
  },
  {
    id: 'tech_indigo',
    name: 'Tím Hiện đại',
    swatch: '#4338ca',
    patch: { primaryColor: '#312e81', borderColor: '#4338ca', tableBorderColor: '#3730a3', tableHeaderBg: '#eef2ff', tableHeaderText: '#312e81', invoiceNoColor: '#e11d48', watermarkColor: '#4338ca' }
  }
];

window.VNPTStudio.HEADER_LAYOUTS = [
  { id: 'two_tier', label: '2 tầng truyền thống (Người bán trên, Tiêu đề dưới)' },
  { id: 'compact_one_tier', label: '1 tầng gọn (Logo - Tiêu đề - Ký hiệu cùng hàng)' },
  { id: 'centered', label: 'Căn giữa trang trọng (Logo & tên công ty giữa)' }
];

window.VNPTStudio.TABLE_STYLES = [
  { id: 'full', label: 'Kẻ ô đầy đủ (Truyền thống)' },
  { id: 'vertical_only', label: 'Kẻ dọc ẩn kẻ ngang giữa dòng (Thoáng mắt)' },
  { id: 'zebra', label: 'Tô nền xen kẽ dòng chẵn / lẻ (Hiện đại)' }
];

// Danh sách ngân hàng chuẩn API api.vietqr.io
window.VNPTStudio.VIETQR_BANKS = [
  { id: 'vietinbank', name: 'VietinBank — Ngân hàng Công Thương VN (ICB)' },
  { id: 'vietcombank', name: 'Vietcombank — Ngoại thương VN (VCB)' },
  { id: 'bidv', name: 'BIDV — Đầu tư & Phát triển VN' },
  { id: 'agribank', name: 'Agribank — Nông nghiệp & PTNT VN' },
  { id: 'techcombank', name: 'Techcombank — Kỹ Thương VN (TCB)' },
  { id: 'mbbank', name: 'MB Bank — Ngân hàng Quân Đội (MB)' },
  { id: 'acb', name: 'ACB — Ngân hàng Á Châu' },
  { id: 'vpbank', name: 'VPBank — Việt Nam Thịnh Vượng' },
  { id: 'tpbank', name: 'TPBank — Ngân hàng Tiên Phong' },
  { id: 'sacombank', name: 'Sacombank — Sài Gòn Thương Tín' },
  { id: 'hdbank', name: 'HDBank — Phát triển TP.HCM' },
  { id: 'vib', name: 'VIB — Ngân hàng Quốc Tế' },
  { id: 'shb', name: 'SHB — Sài Gòn - Hà Nội' },
  { id: 'ocb', name: 'OCB — Ngân hàng Phương Đông' },
  { id: 'msb', name: 'MSB — Ngân hàng Hàng Hải' },
  { id: 'seabank', name: 'SeABank — Đông Nam Á' },
  { id: 'lpbank', name: 'LPBank — Lộc Phát Việt Nam' },
  { id: 'eximbank', name: 'Eximbank — Xuất Nhập Khẩu VN' },
  { id: 'namabank', name: 'Nam A Bank — Ngân hàng Nam Á' },
  { id: 'abbank', name: 'ABBANK — Ngân hàng An Bình' },
  { id: 'bacabank', name: 'Bac A Bank — Ngân hàng Bắc Á' },
  { id: 'scb', name: 'SCB — Ngân hàng Sài Gòn' },
  { id: 'vietbank', name: 'VietBank — Việt Nam Thương Tín' },
  { id: 'baovietbank', name: 'BaoViet Bank — Ngân hàng Bảo Việt' },
  { id: 'ncb', name: 'NCB — Ngân hàng Quốc Dân' },
  { id: 'pvcombank', name: 'PVcomBank — Đại Chúng VN' },
  { id: 'saigonbank', name: 'Saigonbank — Sài Gòn Công Thương' },
  { id: 'pgbank', name: 'PGBank — Thịnh Vượng và Phát triển' },
  { id: 'kienlongbank', name: 'KienlongBank — Ngân hàng Kiên Long' },
  { id: 'bvbank', name: 'BVBank — Ngân hàng Bản Việt' },
  { id: 'wooribank', name: 'Woori Bank Việt Nam' },
  { id: 'shinhanbank', name: 'Shinhan Bank Việt Nam' },
  { id: 'hsbc', name: 'HSBC Việt Nam' },
  { id: 'uob', name: 'UOB Việt Nam' },
  { id: 'timo', name: 'Timo Digital Bank' },
  { id: 'cake', name: 'CAKE by VPBank' }
];

// Danh sách dòng mặc định cho kéo-thả bố cục Người bán / Người mua
window.VNPTStudio.DEFAULT_SELLER_FIELDS = [
  { id: 'company', label: 'Tên đơn vị người bán', enabled: true, locked: true, pairWithPrev: false },
  { id: 'mst', label: 'Mã số thuế', enabled: true, pairWithPrev: false },
  { id: 'address', label: 'Địa chỉ', enabled: true, pairWithPrev: false },
  { id: 'phone', label: 'Điện thoại', enabled: true, pairWithPrev: false },
  { id: 'fax', label: 'Số Fax', enabled: true, pairWithPrev: true },
  { id: 'email', label: 'Email', enabled: false, pairWithPrev: false },
  { id: 'website', label: 'Website', enabled: false, pairWithPrev: true },
  { id: 'bank', label: 'Số tài khoản ngân hàng', enabled: false, pairWithPrev: false }
];

window.VNPTStudio.DEFAULT_BUYER_FIELDS = [
  { id: 'buyerName', label: 'Họ tên người mua hàng', enabled: true, pairWithPrev: false },
  { id: 'company', label: 'Tên đơn vị', enabled: true, pairWithPrev: false },
  { id: 'mst', label: 'Mã số thuế', enabled: true, pairWithPrev: false },
  { id: 'budgetCode', label: 'Mã ĐVQHNS (MDVQHNSach)', enabled: true, pairWithPrev: false },
  { id: 'cccd', label: 'CCCD / Số hộ chiếu', enabled: true, pairWithPrev: false },
  { id: 'address', label: 'Địa chỉ', enabled: true, pairWithPrev: false },
  { id: 'phone', label: 'Điện thoại người mua', enabled: false, pairWithPrev: false },
  { id: 'email', label: 'Email người mua', enabled: false, pairWithPrev: true },
  { id: 'payment', label: 'Hình thức thanh toán', enabled: true, pairWithPrev: false },
  { id: 'bank', label: 'Số tài khoản người mua', enabled: true, pairWithPrev: true },
  { id: 'custom1', label: 'Trường bổ sung 1 (TTKhac)', enabled: false, pairWithPrev: false },
  { id: 'custom2', label: 'Trường bổ sung 2 (TTKhac)', enabled: false, pairWithPrev: true }
];

window.VNPTStudio.cloneFieldList = function (list) {
  return (list || []).map(function (it) {
    return {
      id: it.id,
      label: it.label,
      enabled: !!it.enabled,
      locked: !!it.locked,
      pairWithPrev: !!it.pairWithPrev
    };
  });
};

// Đảm bảo tương thích cấu hình cũ + chuẩn hóa danh sách kéo-thả Người bán / Người mua
window.VNPTStudio.normalizeLayoutFields = function (cfg) {
  var defS = window.VNPTStudio.DEFAULT_SELLER_FIELDS;
  var defB = window.VNPTStudio.DEFAULT_BUYER_FIELDS;

  function mergeList(saved, defs, legacyMap) {
    var out = [];
    var seen = {};
    if (Array.isArray(saved) && saved.length > 0) {
      saved.forEach(function (item) {
        if (!item || !item.id || seen[item.id]) return;
        var def = null;
        for (var i = 0; i < defs.length; i++) {
          if (defs[i].id === item.id) { def = defs[i]; break; }
        }
        if (!def) return;
        seen[item.id] = true;
        out.push({
          id: def.id,
          label: def.label,
          enabled: def.locked ? true : !!item.enabled,
          locked: !!def.locked,
          pairWithPrev: def.locked ? false : !!item.pairWithPrev
        });
      });
    }
    defs.forEach(function (def) {
      if (seen[def.id]) return;
      var en = def.locked ? true : (legacyMap && typeof legacyMap[def.id] === 'boolean' ? legacyMap[def.id] : !!def.enabled);
      out.push({
        id: def.id,
        label: def.label,
        enabled: en,
        locked: !!def.locked,
        pairWithPrev: def.locked ? false : !!def.pairWithPrev
      });
    });
    return out;
  }

  var sLegacy = {
    fax: cfg.showSellerFax !== undefined ? !!cfg.showSellerFax : true,
    email: !!cfg.showSellerEmailWeb,
    website: !!cfg.showSellerEmailWeb,
    bank: !!cfg.showSellerBank
  };
  var bLegacy = {
    buyerName: cfg.showBuyerName !== undefined ? !!cfg.showBuyerName : true,
    budgetCode: cfg.showBuyerBudgetCode !== undefined ? !!cfg.showBuyerBudgetCode : true,
    cccd: cfg.showBuyerCCCD !== undefined ? !!cfg.showBuyerCCCD : true,
    phone: !!cfg.showBuyerPhoneEmail,
    email: !!cfg.showBuyerPhoneEmail,
    bank: cfg.showBuyerBank !== undefined ? !!cfg.showBuyerBank : true
  };

  return {
    sellerFields: mergeList(cfg.sellerFields, defS, sLegacy),
    buyerFields: mergeList(cfg.buyerFields, defB, bLegacy)
  };
};

// Gom các trường bật thành từng hàng (tối đa 2 trường trên 1 hàng — đảm bảo hài hòa không rớt dòng)
window.VNPTStudio.groupFieldsIntoRows = function (fields, isSeller, isThermal) {
  var rows = [];
  for (var i = 0; i < fields.length; i++) {
    var f = fields[i];
    if (!f || !f.enabled) continue;
    var canPair = !isThermal
      && !!f.pairWithPrev
      && rows.length > 0
      && rows[rows.length - 1].length === 1
      && !(isSeller && (f.id === 'company' || rows[rows.length - 1][0].id === 'company'));
    if (canPair) {
      rows[rows.length - 1].push(f);
    } else {
      rows.push([f]);
    }
  }
  return rows;
};

// Bỏ dấu tiếng Việt chuẩn hóa tên chủ tài khoản VietQR
window.VNPTStudio.stripVietnamese = function (str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9 \-\/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

window.VNPTStudio.DEFAULT_DEMO_CUSTOMER = {
  companyName: 'CÔNG TY CỔ PHẦN GIẢI PHÁP CÔNG NGHỆ ABC',
  taxCode: '0106869738',
  address: 'Số 123 Đường Nguyễn Thị Minh Khai, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
  phone: '028 3822 6868',
  fax: '028 3822 6869',
  bankAccount: '19036868888666',
  bankName: 'Ngân hàng TMCP Kỹ Thương Việt Nam (Techcombank)',
  email: 'ketoan@congtyabc.vn',
  website: 'https://congtyabc.vn',
  serialPrefix: 'C26TAB',
  industry: 'commerce'
};

window.VNPTStudio.DEFAULT_CONFIG = {
  templateName: '0106869738_GTGT_1Thue_A4',
  invoiceType: 'GTGT_1',         // GTGT_1 | GTGT_MULTI | BAN_HANG_1 | MTT_GTGT | MTT_BAN_HANG | PXK_VCNB | PXK_DL
  paperSize: 'A4_PORTRAIT',      // A4_PORTRAIT | A5_LANDSCAPE | A5_PORTRAIT | K80_THERMAL
  bilingual: true,
  headerLayout: 'two_tier',      // two_tier | compact_one_tier | centered

  // Màu sắc, Font & Bảng
  fontFamily: 'Times New Roman',
  fontSizeDelta: 0,              // -1.5 đến +2 pt
  tableStyle: 'full',            // full | vertical_only | zebra
  colNameBonusPx: 0,             // -40 đến +60 px điều chỉnh độ rộng cột Tên hàng hóa
  primaryColor: '#0d47a1',
  borderColor: '#0d47a1',
  tableBorderColor: '#1e3a5f',
  tableHeaderBg: '#eef5fc',
  tableHeaderText: '#0d47a1',
  invoiceNoColor: '#dc2626',
  labelColor: '#000000',         // Màu chữ các tiêu đề mục (MST, Địa chỉ, Người mua...)
  contentColor: '#000000',       // Màu chữ nội dung toàn tờ hóa đơn
  boldSellerLabels: false,       // Bôi đen (in đậm) tiêu đề thông tin Người bán
  boldBuyerLabels: false,        // Bôi đen (in đậm) tiêu đề thông tin Người mua
  boldBuyerCompany: false,       // In đậm Tên đơn vị & MST người mua

  // Khung viền
  frameStyle: 'vnpt_modern',
  frameWidthPx: 2,
  customFrameBase64: '',

  // Logo
  showLogo: true,
  logoBase64: '',
  logoPosition: 'left',          // left | right
  logoWidthPx: 130,
  logoHeightPx: 80,

  // Hình nền giữa hóa đơn (Watermark)
  watermarkMode: 'text',         // none | text | pattern | image
  watermarkText: 'CÔNG TY ABC',
  watermarkColor: '#0d47a1',
  watermarkAngle: 0,             // 0 | -20 | -35
  watermarkPattern: 'trong_dong_lac_hong', // Hoa văn nền tùy chọn (không mặc định)
  watermarkPatternSyncFrame: true,         // Đồng bộ màu hoa văn theo màu khung viền
  watermarkPatternColor: '#0d47a1',
  watermarkOpacity: 0.12,
  watermarkSizePx: 460,
  watermarkPosY: 54,             // Vị trí dọc hình nền (0% trên cùng -> 100% dưới cùng)
  watermarkPosX: 50,             // Vị trí ngang hình nền (0% trái -> 100% phải)
  watermarkImageBase64: '',

  // Dấu trạng thái hóa đơn (Hóa đơn nháp / chưa phát hành / lỗi)
  showDraftStamp: true,          // Tự đóng dấu HÓA ĐƠN NHÁP khi chưa phát hành / chưa ký / lỗi
  draftWhenMissingMccqt: true,   // Đóng dấu HÓA ĐƠN NHÁP nếu HĐ có mã (1C/2C) chưa có mã CQT (lỗi phát hành)

  // Mã QR chuyển khoản VietQR (api.vietqr.io)
  showVietQr: false,
  vietQrBankId: 'vietinbank',
  vietQrAccountNo: '111000108013',
  vietQrAccountName: 'CONG TY CO PHAN GIAI PHAP CONG NGHE ABC',
  vietQrTemplate: 'compact2',    // compact2 | compact | qr_only | print | custom
  vietQrCustomTemplate: '',      // VD: gfo2QF9
  vietQrAddInfoPrefix: 'HD So ',
  vietQrHeightPx: 115,
  vietQrPosition: 'footer_lookup', // footer_lookup | footer_center | header_right

  // Thẩm mỹ nâng cao (Banner đầu trang, chân trang, nhấn dòng tổng cộng, nét kẻ)
  headerBannerBase64: '',
  headerBannerHeightPx: 72,
  footerCustomNote: '',
  highlightGrandTotal: false,
  tableBorderWidth: 1,           // 1 | 1.5 px

  // Trường & Cột mở rộng theo ngành (TTKhac) + Số lẻ thập phân
  decimalPlaces: 2,              // 0 | 2 | 3 | 4
  customCol1Enabled: false,
  customCol1LabelVi: 'Số lô',
  customCol1LabelEn: 'Lot No',
  customCol1Tag: 'SoLo',
  customCol1Width: 74,
  customCol2Enabled: false,
  customCol2LabelVi: 'Hạn dùng',
  customCol2LabelEn: 'Exp Date',
  customCol2Tag: 'HanDung',
  customCol2Width: 86,
  buyerCustom1LabelVi: 'Số hợp đồng',
  buyerCustom1LabelEn: 'Contract No',
  buyerCustom1Tag: 'SoHopDong',
  buyerCustom2LabelVi: 'Mã khách hàng',
  buyerCustom2LabelEn: 'Customer ID',
  buyerCustom2Tag: 'MaKH',

  // Kéo-thả sắp xếp các dòng tiêu đề Người bán & Người mua
  sellerFields: null,            // Khởi tạo từ DEFAULT_SELLER_FIELDS
  buyerFields: null,             // Khởi tạo từ DEFAULT_BUYER_FIELDS

  // Trường hiển thị chuẩn NĐ 123 / TT 78 / NĐ 70/2025
  showBrandLine: true,
  brandText: 'Giải pháp hóa đơn điện tử được cung cấp bởi Tổng Công ty Dịch vụ Viễn thông (VNPT-Vinaphone) - MST: 0106869738 - Tel: 18001260',
  showSellerFax: true,
  showSellerBank: false,
  showSellerEmailWeb: false,
  showBuyerName: true,
  showBuyerCCCD: true,
  showBuyerBudgetCode: true,     // Mã ĐVQHNS (MDVQHNSach - NĐ 70/2025)
  showBuyerPhoneEmail: false,
  showBuyerBank: true,
  showQrBox: false,              // Hiển thị ô mã QR chuẩn Tổng cục Thuế
  hideEmptyMccqt: false,         // Tự ẩn dòng Mã CQT khi là hóa đơn không mã
  showSalesVatRow: false,        // Hóa đơn Bán hàng chuẩn 02GTTT không có thuế GTGT
  showTscExtension: true,        // Hiện phần "Gia hạn thời gian vận chuyển (*)" cho HĐ Bán tài sản công
  showCodeCol: false,            // Cột Mã hàng (MHHDVu)
  showDiscountCol: false,        // Cột Chiết khấu (STCKhau)

  // Phân trang tự động
  autoPaginate: true,
  fillFullPage: true,            // Tự giãn đầy khung chuẩn khổ giấy A4/A5 khi ít dòng
  repeatHeaderAllPages: true,
  addEmptyRowOnSummaryPage: true,
  minEmptyRowsSinglePage: 0,
  maxPageHeightOverride: 0,      // 0 = tự động theo khổ giấy
  lookupDomainSuffix: '-tt78.vnpt-invoice.com.vn'
};

// 6 Preset dựng sẵn cho Kinh doanh chọn nhanh 1 click
window.VNPTStudio.PRESETS = [
  {
    id: 'gtgt_1_a4_blue',
    name: 'GTGT 1 thuế — A4 Xanh VNPT',
    desc: '6 cột chuẩn, khung góc nhấn xanh, song ngữ',
    patch: {
      invoiceType: 'GTGT_1',
      paperSize: 'A4_PORTRAIT',
      headerLayout: 'two_tier',
      frameStyle: 'vnpt_modern',
      tableStyle: 'full',
      primaryColor: '#0d47a1',
      borderColor: '#0d47a1',
      tableBorderColor: '#1e3a5f',
      tableHeaderBg: '#eef5fc',
      tableHeaderText: '#0d47a1',
      bilingual: true
    }
  },
  {
    id: 'gtgt_multi_a4',
    name: 'GTGT Nhiều thuế — A4 Chuẩn',
    desc: '9 cột + bảng tổng hợp 0/5/8/10%, khung Trống đồng',
    patch: {
      invoiceType: 'GTGT_MULTI',
      paperSize: 'A4_PORTRAIT',
      headerLayout: 'two_tier',
      frameStyle: 'trong_dong',
      tableStyle: 'full',
      primaryColor: '#000000',
      borderColor: '#333333',
      tableBorderColor: '#000000',
      tableHeaderBg: '#ffffff',
      tableHeaderText: '#000000',
      bilingual: true
    }
  },
  {
    id: 'banhang_a4_portrait',
    name: 'Hóa đơn Bán hàng — A4 Dọc',
    desc: 'Mẫu 2C (02GTTT) chuẩn NĐ 70 / TT 32 — 6 cột, không thuế GTGT',
    patch: {
      invoiceType: 'BAN_HANG_1',
      paperSize: 'A4_PORTRAIT',
      headerLayout: 'two_tier',
      frameStyle: 'vnpt_modern',
      tableStyle: 'full',
      primaryColor: '#14532d',
      borderColor: '#166534',
      tableBorderColor: '#1b4332',
      tableHeaderBg: '#f0fdf4',
      tableHeaderText: '#14532d',
      showSalesVatRow: false,
      bilingual: false
    }
  },
  {
    id: 'banhang_a5_landscape',
    name: 'Hóa đơn Bán hàng — A5 Ngang',
    desc: 'Mẫu 2C (02GTTT) tiết kiệm giấy, không thuế GTGT, header 1 tầng gọn',
    patch: {
      invoiceType: 'BAN_HANG_1',
      paperSize: 'A5_LANDSCAPE',
      headerLayout: 'compact_one_tier',
      frameStyle: 'double',
      tableStyle: 'full',
      primaryColor: '#14532d',
      borderColor: '#166534',
      tableBorderColor: '#1b4332',
      tableHeaderBg: '#f0fdf4',
      tableHeaderText: '#14532d',
      showSalesVatRow: false,
      bilingual: false
    }
  },
  {
    id: 'mtt_gtgt_k80',
    name: 'HĐ Máy tính tiền — Khổ K80',
    desc: 'Chuẩn NĐ70/2025 in bill nhiệt 80mm cho nhà hàng/POS',
    patch: {
      invoiceType: 'MTT_GTGT',
      paperSize: 'K80_THERMAL',
      headerLayout: 'centered',
      frameStyle: 'single',
      tableStyle: 'full',
      primaryColor: '#000000',
      borderColor: '#000000',
      tableBorderColor: '#000000',
      tableHeaderBg: '#f3f4f6',
      tableHeaderText: '#000000',
      bilingual: false,
      showQrBox: true,
      showSellerFax: false
    }
  },
  {
    id: 'gtgt_1_a5_landscape',
    name: 'GTGT 1 thuế — A5 Ngang Hoa sen',
    desc: 'Khổ A5 ngang song ngữ, khung Hoa sen đỏ đô',
    patch: {
      invoiceType: 'GTGT_1',
      paperSize: 'A5_LANDSCAPE',
      headerLayout: 'compact_one_tier',
      frameStyle: 'hoa_sen',
      tableStyle: 'full',
      primaryColor: '#8b0000',
      borderColor: '#991b1b',
      tableBorderColor: '#451a1a',
      tableHeaderBg: '#fef2f2',
      tableHeaderText: '#8b0000',
      bilingual: true
    }
  },
  {
    id: 'pxk_vcnb_a4',
    name: 'Phiếu xuất kho VCNB — A4',
    desc: 'Mẫu 6C (03XKNB) chuẩn Thuế: Lệnh điều động, Kho xuất/nhập',
    patch: {
      invoiceType: 'PXK_VCNB',
      paperSize: 'A4_PORTRAIT',
      headerLayout: 'two_tier',
      frameStyle: 'gold_double',
      tableStyle: 'full',
      primaryColor: '#713f12',
      borderColor: '#a16207',
      tableBorderColor: '#78350f',
      tableHeaderBg: '#fefce8',
      tableHeaderText: '#713f12',
      bilingual: false
    }
  },
  {
    id: 'tsc_ban_a4',
    name: 'HĐ Bán Tài sản công — A4',
    desc: 'Mẫu 3C (08/TSC-HĐ): QĐ bán, Hình thức bán, Vận chuyển & Gia hạn',
    patch: {
      invoiceType: 'TSC_BAN',
      paperSize: 'A4_PORTRAIT',
      headerLayout: 'compact_one_tier',
      frameStyle: 'trong_dong',
      tableStyle: 'full',
      primaryColor: '#8b0000',
      borderColor: '#991b1b',
      tableBorderColor: '#451a1a',
      tableHeaderBg: '#fef2f2',
      tableHeaderText: '#8b0000',
      boldSellerLabels: true,
      boldBuyerLabels: true,
      showTscExtension: true,
      bilingual: false
    }
  }
];
