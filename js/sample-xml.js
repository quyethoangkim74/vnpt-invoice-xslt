// Bộ sinh dữ liệu XML chuẩn Thông tư 78 / NĐ 70/2025 theo thông tin khách hàng & ngành nghề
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

  ns.INDUSTRY_PRESETS = [
    {
      id: 'commerce',
      label: 'Thương mại & Bán lẻ (Điện máy, Vật tư)',
      items: [
        { code: 'DM01', name: 'Bếp từ đôi cảm ứng Inverter công suất 4000W', unit: 'Chiếc', qty: 2, price: 4850000, rate: 8 },
        { code: 'DM02', name: 'Máy hút mùi kính cong inox 70cm', unit: 'Chiếc', qty: 1, price: 3250000, rate: 10 },
        { code: 'DM03', name: 'Bộ nồi inox 304 đáy từ 5 món cao cấp', unit: 'Bộ', qty: 2, price: 1450000, rate: 8 },
        { code: 'PK04', name: 'Dây nguồn và aptomat chống giật 32A', unit: 'Bộ', qty: 2, price: 320000, rate: 8 },
        { code: 'DV05', name: 'Phí lắp đặt và kiểm tra an toàn điện tại nhà', unit: 'Lần', qty: 1, price: 350000, rate: 5 }
      ]
    },
    {
      id: 'service',
      label: 'Dịch vụ kỹ thuật & Sửa chữa ô tô / CNTT',
      items: [
        { code: 'DV01', name: 'Công tháo lắp và bảo dưỡng định kỳ hệ thống', unit: 'Công', qty: 1, price: 650000, rate: 8 },
        { code: 'PT02', name: 'Bộ lọc dầu và lọc gió chính hãng tiêu chuẩn', unit: 'Bộ', qty: 2, price: 1280000, rate: 10 },
        { code: 'PT03', name: 'Dầu bôi trơn tổng hợp toàn phần 5W-30 (Can 4L)', unit: 'Can', qty: 2, price: 890000, rate: 8 },
        { code: 'DV04', name: 'Cân chỉnh thước lái, kiểm tra an toàn phanh', unit: 'Lần', qty: 1, price: 540000, rate: 8 },
        { code: 'DV05', name: 'Hiệu chuẩn cảm biến và cập nhật phần mềm điều khiển', unit: 'Gói', qty: 1, price: 950000, rate: 5 }
      ]
    },
    {
      id: 'construction',
      label: 'Xây dựng, Nội thất & Công trình',
      items: [
        { code: 'VL01', name: 'Thép xây dựng D16 CB400V tiêu chuẩn TCVN', unit: 'Tấn', qty: 2.5, price: 14200000, rate: 10 },
        { code: 'VL02', name: 'Xi măng PCB40 bao 50kg giao tại chân công trình', unit: 'Bao', qty: 120, price: 88000, rate: 8 },
        { code: 'VL03', name: 'Gạch ốp lát Granite 60x60cm chống trơn', unit: 'm2', qty: 85, price: 245000, rate: 8 },
        { code: 'TC04', name: 'Nhân công thi công hoàn thiện hạng mục ốp lát tầng 1', unit: 'm2', qty: 85, price: 160000, rate: 8 },
        { code: 'TC05', name: 'Chi phí vận chuyển và bốc xếp vật tư công trình', unit: 'Chuyến', qty: 2, price: 1200000, rate: 5 }
      ]
    },
    {
      id: 'fnb',
      label: 'Nhà hàng, Café & Khách sạn (Hợp Máy tính tiền)',
      items: [
        { code: 'MN01', name: 'Lẩu hải sản tươi sống đặc biệt (Nồi lớn)', unit: 'Nồi', qty: 1, price: 480000, rate: 8 },
        { code: 'MN02', name: 'Tôm sú nướng muối ớt (Đĩa 500g)', unit: 'Đĩa', qty: 2, price: 320000, rate: 8 },
        { code: 'MN03', name: 'Cơm chiên hải sản đặc biệt', unit: 'Phần', qty: 2, price: 145000, rate: 8 },
        { code: 'DU04', name: 'Nước ép cam tươi nguyên chất', unit: 'Ly', qty: 4, price: 45000, rate: 8 },
        { code: 'DU05', name: 'Bia lon cao cấp ướp lạnh', unit: 'Lon', qty: 6, price: 35000, rate: 10 }
      ]
    },
    {
      id: 'medical',
      label: 'Y tế, Dược phẩm & Đơn vị HCSN (Có Mã ĐVQHNS)',
      items: [
        { code: 'DP01', name: 'Thuốc kháng sinh phổ rộng hộp 2 vỉ x 10 viên', unit: 'Hộp', qty: 50, price: 185000, rate: 5 },
        { code: 'VT02', name: 'Bộ vật tư tiêu hao xét nghiệm sinh hóa tự động', unit: 'Bộ', qty: 20, price: 620000, rate: 5 },
        { code: 'VT03', name: 'Khẩu trang y tế 4 lớp tiệt trùng hộp 50 cái', unit: 'Hộp', qty: 100, price: 38000, rate: 5 },
        { code: 'TB04', name: 'Máy đo huyết áp bắp tay tự động màn hình LCD', unit: 'Cái', qty: 5, price: 1150000, rate: 8 },
        { code: 'DV05', name: 'Dịch vụ hiệu chuẩn thiết bị y tế định kỳ năm 2026', unit: 'Gói', qty: 1, price: 4500000, rate: 0 }
      ]
    },
    {
      id: 'logistics',
      label: 'Vận tải, Kho bãi & Logistics (Hợp Phiếu xuất kho)',
      items: [
        { code: 'LG01', name: 'Thùng linh kiện điện tử mã LK-2026 (20kg/thùng)', unit: 'Thùng', qty: 45, price: 1250000, rate: 8 },
        { code: 'LG02', name: 'Pallet vỏ thiết bị nhựa ABS nguyên sinh', unit: 'Pallet', qty: 12, price: 3800000, rate: 8 },
        { code: 'LG03', name: 'Cuộn cáp tín hiệu chống nhiễu 100m', unit: 'Cuộn', qty: 30, price: 920000, rate: 10 },
        { code: 'LG04', name: 'Phụ kiện đóng gói, tem nhãn và đai kiện hàng', unit: 'Bộ', qty: 45, price: 85000, rate: 8 },
        { code: 'LG05', name: 'Cước vận chuyển tuyến TP.HCM - Bình Dương - Đồng Nai', unit: 'Chuyến', qty: 2, price: 2400000, rate: 8 }
      ]
    },
    {
      id: 'public_asset',
      label: 'Tài sản công — Thanh lý / Đấu giá (Hợp mẫu 08/TSC-HĐ)',
      items: [
        { code: 'TSC01', name: 'Xe ô tô chuyên dùng thanh lý Toyota Innova 7 chỗ (BKS 51A-882.19, năm SX 2014)', unit: 'Chiếc', qty: 1, price: 245000000, rate: 0 },
        { code: 'TSC02', name: 'Hệ thống máy chủ và tủ rack thanh lý theo Quyết định phê duyệt', unit: 'Hệ thống', qty: 1, price: 32000000, rate: 0 },
        { code: 'TSC03', name: 'Lô bàn ghế hội trường và tủ hồ sơ sắt thanh lý (40 bộ)', unit: 'Lô', qty: 1, price: 18500000, rate: 0 },
        { code: 'TSC04', name: 'Máy photocopy công nghiệp và máy in văn phòng đã hết khấu hao', unit: 'Lô', qty: 2, price: 6500000, rate: 0 },
        { code: 'TSC05', name: 'Thiết bị điều hòa trung tâm tháo dỡ thanh lý theo biên bản kiểm kê', unit: 'Bộ', qty: 3, price: 4200000, rate: 0 }
      ]
    }
  ];

  ns.SAMPLE_SCENARIOS = [
    { id: 'blank_preview', label: 'Mẫu trống xem trước (như cổng VNPT)' },
    { id: 'short_3', label: 'Hóa đơn ngắn (3 dòng)' },
    { id: 'medium_7', label: 'Hóa đơn chuẩn (7 dòng + Ghi chú/KM/CK)' },
    { id: 'long_22', label: 'Nhiều dòng & mô tả dài (22 dòng — test ngắt trang)' },
    { id: 'foreign_usd', label: 'Hóa đơn Ngoại tệ USD + Tỷ giá + Chiết khấu' },
    { id: 'replaced', label: 'Hóa đơn Thay thế / Điều chỉnh (NĐ 70)' },
    { id: 'draft', label: 'Hóa đơn nháp (chưa phát hành / chưa ký)' },
    { id: 'failed_cqt', label: 'Hóa đơn phát hành lỗi (chưa có mã CQT)' },
    { id: 'canceled', label: 'Hóa đơn đã hủy' },
    { id: 'converted', label: 'Hóa đơn chuyển đổi' }
  ];

  function itemNode(tchat, stt, code, name, unit, qty, price, disc, amt, vat, vatAmt, total, extraLot, extraExp) {
    return '        <HHDVu>\n'
      + '          <TChat>' + tchat + '</TChat>\n'
      + '          <STT>' + stt + '</STT>\n'
      + '          <MHHDVu>' + escXml(code) + '</MHHDVu>\n'
      + '          <THHDVu>' + escXml(name) + '</THHDVu>\n'
      + '          <DVTinh>' + escXml(unit) + '</DVTinh>\n'
      + '          <SLuong>' + qty + '</SLuong>\n'
      + '          <DGia>' + price + '</DGia>\n'
      + '          <STCKhau>' + disc + '</STCKhau>\n'
      + '          <ThTien>' + amt + '</ThTien>\n'
      + '          <TSuat>' + escXml(vat) + '</TSuat>\n'
      + '          <TTKhac>\n'
      + '            <TTin><TTruong>VATAmount</TTruong><DLieu>' + vatAmt + '</DLieu></TTin>\n'
      + '            <TTin><TTruong>Amount</TTruong><DLieu>' + total + '</DLieu></TTin>\n'
      + (extraLot ? '            <TTin><TTruong>SoLo</TTruong><DLieu>' + escXml(extraLot) + '</DLieu></TTin>\n' : '')
      + (extraExp ? '            <TTin><TTruong>HanDung</TTruong><DLieu>' + escXml(extraExp) + '</DLieu></TTin>\n' : '')
      + '          </TTKhac>\n'
      + '        </HHDVu>\n';
  }

  // Tạo SVG mã QR mẫu sắc nét (< 1KB)
  ns.buildSampleQrSvgUri = function () {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 29 29">'
      + '<rect width="29" height="29" fill="#fff"/>'
      + '<path fill="#111" d="M2,2h7v7h-7zM3,3v5h5v-5zM4,4h3v3h-3z'
      + 'M20,2h7v7h-7zM21,3v5h5v-5zM22,4h3v3h-3z'
      + 'M2,20h7v7h-7zM3,21v5h5v-5zM4,22h3v3h-3z'
      + 'M11,2h2v2h-2zM15,2h2v4h-2zM11,6h3v2h-3zM17,7h2v2h-2z'
      + 'M2,11h4v2h-4zM8,11h2v3h-2zM12,11h5v2h-5zM19,11h3v2h-3zM24,11h3v3h-3z'
      + 'M4,15h3v3h-3zM10,15h4v3h-4zM16,14h2v5h-2zM20,15h3v2h-3zM25,16h2v3h-2z'
      + 'M11,20h3v2h-3zM16,21h4v2h-4zM22,20h5v2h-5zM11,24h2v3h-2zM15,25h5v2h-5zM22,24h2v3h-2zM25,25h2v2h-2z"/>'
      + '</svg>';
    return 'data:image/svg+xml;base64,' + btoa(svg);
  };

  ns.buildSampleXml = function (scenarioId, invoiceType, rawDemo) {
    var demo = Object.assign({}, ns.DEFAULT_DEMO_CUSTOMER, rawDemo || {});
    var invMeta = ns.INVOICE_TYPES[invoiceType] || ns.INVOICE_TYPES.GTGT_1;
    var isSales = !!invMeta.isSalesInvoice;
    var isMulti = !!invMeta.isMultiVat;
    var isMtt = !!invMeta.isMtt;
    var isPxk = !!invMeta.isPxk;
    var isTsc = !!invMeta.isTsc;

    var indObj = ns.INDUSTRY_PRESETS[0];
    var targetInd = (isTsc && demo.industry === 'commerce') ? 'public_asset' : demo.industry;
    for (var idx = 0; idx < ns.INDUSTRY_PRESETS.length; idx++) {
      if (ns.INDUSTRY_PRESETS[idx].id === targetInd) {
        indObj = ns.INDUSTRY_PRESETS[idx];
        break;
      }
    }
    var baseItems = indObj.items;

    var khms = isPxk ? '6' : (isTsc ? '3' : (isSales ? '2' : '1'));
    var cleanSerial = (demo.serialPrefix || 'C26TAB').replace(/[^A-Z0-9]/gi, '').toUpperCase().substring(0, 6);
    if (cleanSerial.length < 4) cleanSerial = 'C26TAB';
    var khhd = isMtt
      ? (cleanSerial.substring(0, 3) + 'M' + cleanSerial.substring(4, 6))
      : (isPxk ? (cleanSerial.substring(0, 3) + 'N' + cleanSerial.substring(4, 6)) : cleanSerial);

    var isBlank = scenarioId === 'blank_preview';
    var isDraft = scenarioId === 'draft';
    var isFailedCqt = scenarioId === 'failed_cqt';
    var isUsd = scenarioId === 'foreign_usd';
    var isReplaced = scenarioId === 'replaced';
    var invCancel = scenarioId === 'canceled' ? '1' : '';
    var convertFlag = scenarioId === 'converted' ? '1' : '';
    var convertDate = scenarioId === 'converted' ? '30/12/2026' : '';
    var convertBy = scenarioId === 'converted' ? 'Nguyễn Văn Minh' : '';

    var items = '';
    var sumPre = 0, sumTax = 0, sumTot = 0, sumDisc = 0;
    var sum8Pre = 0, sum8Tax = 0, sum10Pre = 0, sum10Tax = 0, sum5Pre = 0, sum5Tax = 0, sum0Pre = 0;

    function pushItem(tchat, stt, code, name, unit, qty, price, disc, rateNum) {
      var pre = tchat === 4 ? 0 : Math.round((qty * price - disc) * 100) / 100;
      if (tchat === 3 && pre > 0) pre = -pre;
      var noVatInv = isPxk || isTsc || isSales;
      var rate = (noVatInv || tchat === 4) ? 0 : rateNum;
      var vatAmt = (tchat === 4 || noVatInv) ? 0 : Math.round(pre * rate) / 100;
      var tot = Math.round((pre + vatAmt) * 100) / 100;
      sumPre = Math.round((sumPre + pre) * 100) / 100;
      sumTax = Math.round((sumTax + vatAmt) * 100) / 100;
      sumTot = Math.round((sumTot + tot) * 100) / 100;
      sumDisc = Math.round((sumDisc + disc) * 100) / 100;
      if (tchat !== 4 && !noVatInv) {
        if (rate === 8) { sum8Pre += pre; sum8Tax += vatAmt; }
        else if (rate === 10) { sum10Pre += pre; sum10Tax += vatAmt; }
        else if (rate === 5) { sum5Pre += pre; sum5Tax += vatAmt; }
        else if (rate === 0) { sum0Pre += pre; }
      }
      var vatLabel = (tchat === 4 || noVatInv) ? '' : (rate + '%');
      var lotSample = (tchat === 4 || !stt) ? '' : ('LO-26' + (stt < 10 ? '0' + stt : stt));
      var expSample = (tchat === 4 || !stt) ? '' : '31/12/2028';
      items += itemNode(tchat, stt, code, name, unit, qty || '', price || '', disc || '', pre || '', vatLabel, vatAmt, tot || '', lotSample, expSample);
    }

    if (isBlank) {
      items += itemNode(1, '', '', '', '', '', '', '', '', '', '', '');
    } else if (scenarioId === 'short_3' || scenarioId === 'canceled' || scenarioId === 'converted' || isReplaced || isDraft || isFailedCqt) {
      for (var s = 0; s < 3; s++) {
        var itS = baseItems[s % baseItems.length];
        pushItem(1, s + 1, itS.code, itS.name, itS.unit, itS.qty, itS.price, 0, isMulti ? itS.rate : 8);
      }
    } else if (isUsd) {
      pushItem(1, 1, 'EXP01', 'Software License Enterprise Edition (Annual Subscription)', 'License', 5, 420.5, 0, 0);
      pushItem(1, 2, 'EXP02', 'Cloud Infrastructure & Technical Support Package', 'Package', 2, 650, 50, isMulti ? 10 : 8);
      pushItem(1, 3, 'EXP03', 'System Integration & Onboarding Consulting', 'Manday', 4, 185, 0, isMulti ? 8 : 8);
      sumDisc = 100;
      sumPre = Math.round((sumPre - 100) * 100) / 100;
      sumTot = Math.round((sumPre + sumTax) * 100) / 100;
    } else if (scenarioId === 'medium_7') {
      pushItem(4, '', '', 'Hạng mục cung cấp theo Hợp đồng số 2026/HĐKT-089 ngày 15/12/2026', '', 0, 0, 0, 0);
      for (var m = 0; m < 5; m++) {
        var itM = baseItems[m % baseItems.length];
        pushItem(1, m + 1, itM.code, itM.name, itM.unit, itM.qty, itM.price, m === 0 ? 50000 : 0, isMulti ? itM.rate : 8);
      }
      pushItem(2, 6, 'KM01', 'Quà tặng khuyến mãi không thu tiền theo chương trình tri ân khách hàng', 'Phần', 1, 0, 0, 0);
    } else {
      // long_22: 22 dòng có các dòng mô tả dài nhiều hàng chữ
      for (var i = 1; i <= 22; i++) {
        var itL = baseItems[(i - 1) % baseItems.length];
        var desc = (i % 5 === 0)
          ? itL.name + ' — Chi tiết nghiệm thu, bàn giao đầy đủ tiêu chuẩn kỹ thuật, kiểm định chất lượng và bảo hành chính hãng 24 tháng theo biên bản bàn giao số 2026/BB-' + i + ' ngày 30/12/2026'
          : itL.name + ' (Lô #' + i + ')';
        var r = isMulti ? (i % 4 === 0 ? 10 : (i % 3 === 0 ? 5 : 8)) : 8;
        pushItem(1, i, itL.code + '-' + i, desc, itL.unit, 1, Math.min(itL.price, 650000), 0, r);
      }
    }

    var ltsuat = '';
    if (sum0Pre > 0) ltsuat += '          <LTSuat><TSuat>0%</TSuat><ThTien>' + sum0Pre + '</ThTien><TThue>0</TThue></LTSuat>\n';
    if (sum5Pre > 0) ltsuat += '          <LTSuat><TSuat>5%</TSuat><ThTien>' + sum5Pre + '</ThTien><TThue>' + sum5Tax + '</TThue></LTSuat>\n';
    if (sum8Pre > 0) ltsuat += '          <LTSuat><TSuat>8%</TSuat><ThTien>' + sum8Pre + '</ThTien><TThue>' + sum8Tax + '</TThue></LTSuat>\n';
    if (sum10Pre > 0) ltsuat += '          <LTSuat><TSuat>10%</TSuat><ThTien>' + sum10Pre + '</ThTien><TThue>' + sum10Tax + '</TThue></LTSuat>\n';

    var sampleTickUri = 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 100 100"><path d="M12 54 L38 80 L88 20" fill="none" stroke="#16a34a" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.58"/></svg>');
    var qrUri = ns.buildSampleQrSvgUri();

    var buyerUnit = demo.industry === 'medical'
      ? 'BỆNH VIỆN ĐA KHOA TỈNH BÌNH DƯƠNG'
      : 'CÔNG TY CỔ PHẦN ĐẦU TƯ & PHÁT TRIỂN NAM VIỆT';
    var buyerMdv = '1058291';
    var tthdlqXml = isReplaced
      ? '      <TTHDLQuan><TCHDon>1</TCHDon><LHDCLQuan>1</LHDCLQuan><KHMSHDCLQuan>1</KHMSHDCLQuan><KHHDCLQuan>' + escXml(khhd) + '</KHHDCLQuan><SHDCLQuan>00000128</SHDCLQuan><NLHDCLQuan>2026-12-20</NLHDCLQuan><GChu>Thay thế cho hóa đơn Mẫu số 1 Ký hiệu ' + escXml(khhd) + ' Số 00000128 ngày 20/12/2026</GChu></TTHDLQuan>\n'
      : '';

    var amountWords = isBlank
      ? ''
      : (isUsd ? 'Bốn nghìn một trăm chín mươi lăm đô la Mỹ và năm mươi xu' : 'Số tiền thanh toán mẫu kiểm thử theo chuẩn Nghị định 70 / Thông tư 78 đồng');

    var isUnsigned = isBlank || isDraft;
    var mccqtVal = (isBlank || isDraft || isFailedCqt)
      ? ''
      : (isMtt ? 'M1-26-59482-00000367301' : '00980F527950BD4F3B8B73A591D8BE8796');
    var shdonVal = (isBlank || isDraft) ? '0' : '3673';
    var nbanSigXml = isUnsigned
      ? ''
      : ('      <ds:Signature Id="serSig">\n'
        + '        <ds:Object>\n'
        + '          <SignatureProperties>\n'
        + '            <SignatureProperty>\n'
        + '              <SigningTime>2026-12-30T13:30:00</SigningTime>\n'
        + '            </SignatureProperty>\n'
        + '          </SignatureProperties>\n'
        + '        </ds:Object>\n'
        + '      </ds:Signature>\n');

    return '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<HDon xmlns:ds="http://www.w3.org/2000/09/xmldsig#">\n'
      + '  <Fkey>' + (isBlank ? '' : 'A000027477HDS') + '</Fkey>\n'
      + '  <MCCQT>' + mccqtVal + '</MCCQT>\n'
      + '  <QRCode>' + (isUnsigned ? '' : qrUri) + '</QRCode>\n'
      + '  <Invcancel>' + invCancel + '</Invcancel>\n'
      + (isFailedCqt ? '  <CQTError>CQT từ chối cấp mã hóa đơn</CQTError>\n' : '')
      + '  <convert>' + convertFlag + '</convert>\n'
      + '  <ConvertDate>' + convertDate + '</ConvertDate>\n'
      + '  <ConvertBy>' + escXml(convertBy) + '</ConvertBy>\n'
      + '  <image URI="' + (isUnsigned ? '' : sampleTickUri) + '">' + (isUnsigned ? '' : 'Signature Valid') + '</image>\n'
      + '  <DLHDon>\n'
      + '    <TTChung>\n'
      + '      <KHMSHDon>' + (isBlank ? '' : khms) + '</KHMSHDon>\n'
      + '      <KHHDon>' + (isBlank ? '' : escXml(khhd)) + '</KHHDon>\n'
      + '      <SHDon>' + shdonVal + '</SHDon>\n'
      + '      <NLap>' + (isBlank ? '' : '2026-12-30') + '</NLap>\n'
      + '      <DVTTe>' + (isUsd ? 'USD' : 'VND') + '</DVTTe>\n'
      + '      <TGia>' + (isUsd ? '25450' : '1') + '</TGia>\n'
      + '      <HTTToan>' + (isBlank ? '' : 'TM/CK') + '</HTTToan>\n'
      + tthdlqXml
      + '    </TTChung>\n'
      + '    <NDHDon>\n'
      + '      <NBan>\n'
      + '        <Ten>' + escXml(demo.companyName) + '</Ten>\n'
      + '        <MST>' + escXml(demo.taxCode) + '</MST>\n'
      + '        <DChi>' + escXml(demo.address) + '</DChi>\n'
      + '        <SDThoai>' + escXml(demo.phone) + '</SDThoai>\n'
      + '        <Fax>' + escXml(demo.fax) + '</Fax>\n'
      + '        <DCTDTu>' + escXml(demo.email) + '</DCTDTu>\n'
      + '        <Website>' + escXml(demo.website) + '</Website>\n'
      + '        <STKNHang>' + escXml(demo.bankAccount) + '</STKNHang>\n'
      + '        <TNHang>' + escXml(demo.bankName) + '</TNHang>\n'
      + '        <MDVQHNSach>' + (isBlank ? '' : '1058899') + '</MDVQHNSach>\n'
      + '        <SQDinh>' + (isBlank ? '' : '125/QĐ-UBND') + '</SQDinh>\n'
      + '        <NQDinh>' + (isBlank ? '' : '2026-12-15') + '</NQDinh>\n'
      + '        <CQBHQDinh>' + (isBlank ? '' : 'Ủy ban Nhân dân TP. Hồ Chí Minh') + '</CQBHQDinh>\n'
      + '        <HTBan>' + (isBlank ? '' : 'Đấu giá tài sản') + '</HTBan>\n'
      + '        <LDDNBo>' + (isBlank ? '' : 'Số 128/2026/LĐĐ-ABC ngày 30/12/2026 của Giám đốc về việc điều chuyển hàng hóa') + '</LDDNBo>\n'
      + '        <HDKTSo>' + (isBlank ? '' : 'HĐĐL-2026/09') + '</HDKTSo>\n'
      + '        <HDKTNgay>' + (isBlank ? '' : '15/12/2026') + '</HDKTNgay>\n'
      + '        <HVTNXHang>' + (isBlank ? '' : 'Trần Quốc Bảo') + '</HVTNXHang>\n'
      + '        <TNVChuyen>' + (isBlank ? '' : 'Lê Minh Tuấn') + '</TNVChuyen>\n'
      + '        <PTVChuyen>' + (isBlank ? '' : 'Xe tải BKS 51C-868.99') + '</PTVChuyen>\n'
      + '        <DChiKXuat>' + (isBlank ? '' : 'Kho Tổng KCN VSIP 1, TP. Thuận An, Bình Dương') + '</DChiKXuat>\n'
      + '        <DChiKNhap>' + (isBlank ? '' : 'Chi nhánh Kho Miền Tây, Quận Ninh Kiều, TP. Cần Thơ') + '</DChiKNhap>\n'
      + '      </NBan>\n'
      + '      <NMua>\n'
      + '        <HVTNMHang>' + (isBlank ? '' : 'Nguyễn Hoàng Nam') + '</HVTNMHang>\n'
      + '        <Ten>' + (isBlank ? '' : escXml(buyerUnit)) + '</Ten>\n'
      + '        <MST>' + (isBlank ? '' : '0102737963-082') + '</MST>\n'
      + '        <MDVQHNSach>' + (isBlank ? '' : buyerMdv) + '</MDVQHNSach>\n'
      + '        <CCCDan>' + (isBlank ? '' : '079092001234') + '</CCCDan>\n'
      + '        <SHChieu></SHChieu>\n'
      + '        <SDThoai>' + (isBlank ? '' : '0909 123 456') + '</SDThoai>\n'
      + '        <DCTDTu>' + (isBlank ? '' : 'ketoan@namviet.vn') + '</DCTDTu>\n'
      + '        <DChi>' + (isBlank ? '' : 'Lầu 3, Tòa nhà 33 Quách Văn Tuấn, Phường Bảy Hiền, TP. Hồ Chí Minh') + '</DChi>\n'
      + '        <STKNHang>' + (isBlank ? '' : '9876543210') + '</STKNHang>\n'
      + '        <TNHang>' + (isBlank ? '' : 'BIDV TP.HCM') + '</TNHang>\n'
      + '        <DDVCHDen>' + (isBlank ? '' : 'Kho số 2, Khu công nghiệp Tân Bình, TP. Hồ Chí Minh') + '</DDVCHDen>\n'
      + '        <TGVCHDTu>' + (isBlank ? '' : '2026-12-30') + '</TGVCHDTu>\n'
      + '        <TGVCHDDen>' + (isBlank ? '' : '2027-01-05') + '</TGVCHDDen>\n'
      + '        <TTKhac>\n'
      + '          <TTin><TTruong>SoHopDong</TTruong><DLieu>' + (isBlank ? '' : '2026/HĐKT-089') + '</DLieu></TTin>\n'
      + '          <TTin><TTruong>MaKH</TTruong><DLieu>' + (isBlank ? '' : 'KH-NV0082') + '</DLieu></TTin>\n'
      + '        </TTKhac>\n'
      + '      </NMua>\n'
      + '      <DSHHDVu>\n'
      + items
      + '      </DSHHDVu>\n'
      + '      <TToan>\n'
      + '        <THTTLTSuat>\n'
      + ltsuat
      + '        </THTTLTSuat>\n'
      + '        <TTCKTMai>' + (isBlank ? '' : (isUsd ? '100' : '0')) + '</TTCKTMai>\n'
      + '        <TgTCThue>' + (isBlank ? '0' : sumPre) + '</TgTCThue>\n'
      + '        <TgTThue>' + (isBlank ? '0' : sumTax) + '</TgTThue>\n'
      + '        <TgTTTBSo>' + (isBlank ? '0' : sumTot) + '</TgTTTBSo>\n'
      + '        <TgTTTBChu>' + escXml(amountWords) + '</TgTTTBChu>\n'
      + '      </TToan>\n'
      + '    </NDHDon>\n'
      + '  </DLHDon>\n'
      + '  <DSCKS>\n'
      + '    <NBan>\n'
      + nbanSigXml
      + '    </NBan>\n'
      + '    <NMua></NMua>\n'
      + '  </DSCKS>\n'
      + '</HDon>\n';
  };
})(window.VNPTStudio);
