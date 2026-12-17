/**
 * HỆ THỐNG GIÁM SÁT SỬA CHỮA CHIẾU SÁNG ĐÔ THỊ, TRANG TRÍ & GIAO THÔNG — v3.0
 * Tài khoản 3 cấp (Chủ đầu tư > Giám sát Nhà thầu > Đội sửa chữa) + Luồng duyệt 2 bước + Audit Log
 * Tương thích ngược 100% với toàn bộ dữ liệu Google Sheet hiện có.
 */

const CONFIG = {
  DRIVE_FOLDER_ID: '',
  DEFAULT_FOLDER_NAME: 'Anh_SuaChua_ChieuSang',
  PASSWORD_SALT: 'GS_CHIEUSANG_V3_2026_SALT',
  SESSION_TTL_MS: 7 * 24 * 60 * 60 * 1000, // 7 ngày

  SHEETS: {
    ROUTES: 'DM_Tuyen',
    LOG: 'NhatKy_SuaChua',
    BUDGET: 'DM_DuToan',
    TASKS: 'Phieu_GiaoViec',
    AUDIT: 'NhatKy_ChinhSua',
    ACCOUNTS: 'DM_TaiKhoan',
    SUM_VT: 'TH_VatTu_CaoAp',
    SUM_250: 'TH_250W',
    SUM_150: 'TH_150W',
    SUM_125: 'TH_125W'
  }
};

const ROLES = {
  OWNER: 'OWNER_ADMIN',
  CONTRACTOR: 'CONTRACTOR_SUP',
  CREW: 'CREW'
};

const ROLE_LABELS = {
  OWNER_ADMIN: 'Giám sát Chủ đầu tư',
  CONTRACTOR_SUP: 'Giám sát Nhà thầu',
  CREW: 'Đội sửa chữa'
};

const TO_HOP_COLUMNS = [
  'Bóng, kích mồi, chấn lưu',
  'Bóng, đui cao áp, chấn lưu',
  'Bóng, Chấn lưu',
  'Bóng, kích mồi',
  'Bóng, đui đèn cao áp',
  'Chấn lưu, kích mồi',
  'Chấn lưu',
  'Bóng đơn',
  'Kích mồi',
  'Bộ chao / TB tận dụng'
];

const DEFAULT_ROUTES = [
  ['T01', 'Đường Bàn Văn Hoan', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T02', 'Đường vào Bản Áng', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T03', 'Cầu Bắc Kạn', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T04', 'Cầu Dương Quang', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T05', 'Cầu Huyền Tụng', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T06', 'Dân cư 244', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T07', 'Dân cư Chí Kiên', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T08', 'Dân cư Đức Xuân 2', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T09', 'Đường Dương Mạc Hiếu', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T10', 'Đường Đội Kỳ', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T11', 'Đường ra cầu Đội Kỳ', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T12', 'Đường Hoàng Trường Minh', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T13', 'Đường Hoàng Văn Thụ', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T14', 'Đường Kon Tum', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T15', 'Đường N2', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T16', 'Đường xuống Ngầm', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T17', 'Đường Nguyễn Văn Thoát', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T18', 'Đường Nguyễn Văn Tố', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T19', 'Đường Nông Quốc Chấn', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T20', 'Đường Nông Văn Quang', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T21', 'Phố Đức Xuân', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T22', 'Phố Quang Sơn', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T23', 'Đường Thanh Niên', 'Chiếu sáng cao áp', '250W', '', 'Đang quản lý'],
  ['T24', 'TBA Đức Xuân 9', 'Chiếu sáng cao áp', '250W', 'Chiếu sáng khu dân cư', 'Đang quản lý'],
  ['T25', 'TBA Đức Xuân 13', 'Chiếu sáng cao áp', '250W', 'Chiếu sáng khu dân cư', 'Đang quản lý'],
  ['T26', 'TBA Đức Xuân 14', 'Chiếu sáng cao áp', '250W', 'Chiếu sáng khu dân cư', 'Đang quản lý'],
  ['T27', 'TBA Đức Xuân 15', 'Chiếu sáng cao áp', '250W', 'Chiếu sáng khu dân cư', 'Đang quản lý'],
  ['T28', 'TBA Đức Xuân 16', 'Chiếu sáng cao áp', '250W', 'Chiếu sáng khu dân cư', 'Đang quản lý'],
  ['T29', 'TBA Đức Xuân 26', 'Chiếu sáng cao áp', '250W', 'Chiếu sáng khu dân cư', 'Đang quản lý'],
  ['T30', 'Đường Phùng Chí Kiên', 'Chiếu sáng cao áp', '150W', '', 'Đang quản lý'],
  ['T31', 'Đường Chiến Thắng Phủ Thông', 'Chiếu sáng cao áp', '150W', '', 'Đang quản lý'],
  ['T32', 'Đường vào Mỹ Thanh', 'Chiếu sáng cao áp', '150W', '', 'Đang quản lý'],
  ['T33', 'Đường Nguyễn Thị Minh Khai', 'Chiếu sáng cao áp', '150W', '', 'Đang quản lý'],
  ['T34', 'Đường Thái Nguyên', 'Chiếu sáng cao áp', '150W', '', 'Đang quản lý'],
  ['T35', 'Đường Võ Nguyên Giáp', 'Chiếu sáng cao áp', '150W', '', 'Đang quản lý'],
  ['T36', 'Khu Dân cư Đức Xuân 1', 'Chiếu sáng cao áp', '125W', '', 'Đang quản lý'],
  ['T37', 'Hùng Vương dãy B', 'Chiếu sáng cao áp', '125W', '', 'Đang quản lý'],
  ['L01', 'Đường Thanh Niên (Cầu Đội Kỳ)', 'Chiếu sáng LED', 'LED 150W', 'Bóng LED đường phố', 'Đang quản lý'],
  ['L02', 'Đường Thanh Niên (Đoạn LED 120W)', 'Chiếu sáng LED', 'LED 120W', 'Có trong dự toán', 'Đang quản lý'],
  ['L03', 'TBA Đức Xuân 14 (Đèn LED)', 'Chiếu sáng LED', 'LED 120W', 'Có trong dự toán', 'Đang quản lý'],
  ['TT01', 'Cầu Đội Kỳ (Cột LED trang trí)', 'Đèn trang trí', 'LED 8W', 'Hệ thống LED trang trí', 'Đang quản lý'],
  ['TT02', 'Cụm đèn trang trí Trung tâm phường', 'Đèn trang trí', 'Nguồn 12V', 'Bổ sung tên tuyến thực tế', 'Đang quản lý'],
  ['GT01', 'Nút giao thông Ngã tư trung tâm', 'Tín hiệu giao thông', 'THGT', 'Bổ sung tên nút thực tế', 'Đang quản lý']
];

const DEFAULT_BUDGET = [
  ['DT2026', 'CA250-01', 'Chiếu sáng cao áp', '250W', 'Bóng, kích mồi, chấn lưu', 'Bộ', 50, 950000, 'Đang áp dụng'],
  ['DT2026', 'CA250-02', 'Chiếu sáng cao áp', '250W', 'Bóng, đui cao áp, chấn lưu', 'Bộ', 15, 920000, 'Đang áp dụng'],
  ['DT2026', 'CA250-03', 'Chiếu sáng cao áp', '250W', 'Bóng, Chấn lưu', 'Bộ', 45, 780000, 'Đang áp dụng'],
  ['DT2026', 'CA250-04', 'Chiếu sáng cao áp', '250W', 'Bóng, kích mồi', 'Bộ', 30, 520000, 'Đang áp dụng'],
  ['DT2026', 'CA250-05', 'Chiếu sáng cao áp', '250W', 'Bóng, đui đèn cao áp', 'Bộ', 15, 480000, 'Đang áp dụng'],
  ['DT2026', 'CA250-06', 'Chiếu sáng cao áp', '250W', 'Chấn lưu, kích mồi', 'Bộ', 25, 620000, 'Đang áp dụng'],
  ['DT2026', 'CA250-07', 'Chiếu sáng cao áp', '250W', 'Chấn lưu', 'Cái', 20, 450000, 'Đang áp dụng'],
  ['DT2026', 'CA250-08', 'Chiếu sáng cao áp', '250W', 'Bóng đơn', 'Quả', 30, 350000, 'Đang áp dụng'],
  ['DT2026', 'CA250-09', 'Chiếu sáng cao áp', '250W', 'Kích mồi', 'Cái', 20, 180000, 'Đang áp dụng'],
  ['DT2026', 'CA250-TD', 'Chiếu sáng cao áp', '250W', 'Bộ chao / TB tận dụng', 'Bộ', 30, 220000, 'Đang áp dụng'],
  ['DT2026', 'CA150-01', 'Chiếu sáng cao áp', '150W', 'Bóng, kích mồi, chấn lưu', 'Bộ', 25, 820000, 'Đang áp dụng'],
  ['DT2026', 'CA150-02', 'Chiếu sáng cao áp', '150W', 'Bóng, đui cao áp, chấn lưu', 'Bộ', 10, 790000, 'Đang áp dụng'],
  ['DT2026', 'CA150-03', 'Chiếu sáng cao áp', '150W', 'Bóng, Chấn lưu', 'Bộ', 20, 680000, 'Đang áp dụng'],
  ['DT2026', 'CA150-04', 'Chiếu sáng cao áp', '150W', 'Bóng, kích mồi', 'Bộ', 15, 450000, 'Đang áp dụng'],
  ['DT2026', 'CA150-06', 'Chiếu sáng cao áp', '150W', 'Chấn lưu, kích mồi', 'Bộ', 15, 540000, 'Đang áp dụng'],
  ['DT2026', 'CA150-07', 'Chiếu sáng cao áp', '150W', 'Chấn lưu', 'Cái', 15, 380000, 'Đang áp dụng'],
  ['DT2026', 'CA150-08', 'Chiếu sáng cao áp', '150W', 'Bóng đơn', 'Quả', 20, 310000, 'Đang áp dụng'],
  ['DT2026', 'CA150-09', 'Chiếu sáng cao áp', '150W', 'Kích mồi', 'Cái', 15, 170000, 'Đang áp dụng'],
  ['DT2026', 'CA150-TD', 'Chiếu sáng cao áp', '150W', 'Bộ chao / TB tận dụng', 'Bộ', 20, 200000, 'Đang áp dụng'],
  ['DT2026', 'CA125-01', 'Chiếu sáng cao áp', '125W', 'Bóng, kích mồi, chấn lưu', 'Bộ', 15, 760000, 'Đang áp dụng'],
  ['DT2026', 'CA125-03', 'Chiếu sáng cao áp', '125W', 'Bóng, Chấn lưu', 'Bộ', 15, 620000, 'Đang áp dụng'],
  ['DT2026', 'CA125-04', 'Chiếu sáng cao áp', '125W', 'Bóng, kích mồi', 'Bộ', 10, 420000, 'Đang áp dụng'],
  ['DT2026', 'CA125-08', 'Chiếu sáng cao áp', '125W', 'Bóng đơn', 'Quả', 15, 290000, 'Đang áp dụng'],
  ['DT2026', 'CA125-TD', 'Chiếu sáng cao áp', '125W', 'Bộ chao / TB tận dụng', 'Bộ', 10, 190000, 'Đang áp dụng'],
  ['DT2026', 'LED-150', 'Chiếu sáng LED', 'LED 150W', 'Bóng LED 150W', 'Bộ', 10, 2750000, 'Đang áp dụng'],
  ['DT2026', 'LED-120', 'Chiếu sáng LED', 'LED 120W', 'Bóng LED 120W', 'Bộ', 20, 2250000, 'Đang áp dụng'],
  ['DT2026', 'TT-LED8W', 'Đèn trang trí', 'LED 8W', 'Bóng LED 8W trang trí', 'Quả', 30, 40000, 'Đang áp dụng'],
  ['DT2026', 'TT-NG12V', 'Đèn trang trí', 'Nguồn 12V', 'Nguồn LED 12V trang trí', 'Cái', 30, 400000, 'Đang áp dụng'],
  ['DT2026', 'GT-THGT', 'Tín hiệu giao thông', 'THGT', 'Bộ đèn tín hiệu giao thông (Đỏ/Vàng/Xanh)', 'Bộ', 10, 1850000, 'Đang áp dụng']
];

const LOG_HEADERS = [
  'Mã phiếu', 'Thời gian', 'Tháng/Năm', 'Đội sửa chữa', 'Phân hệ',
  'Tên tuyến / TBA', 'Công suất', 'Số cột', 'Cần đèn', 'Mã điểm đèn',
  'Thiết bị tận dụng', 'Mã tận dụng', 'Linh kiện chính', 'Tổ hợp dự toán',
  'Bóng', 'Chấn lưu', 'Kích mồi', 'Đui đèn', 'Bộ chao',
  'Aptomat 16A', 'Aptomat 63A', 'Ghíp', 'Dây điện (m)',
  'Thiết bị LED/TT/GT', 'SL LED/TT/GT', 'Nguồn dự toán',
  'Có phát sinh', 'Nội dung phát sinh', 'SL phát sinh', 'Ghi chú phát sinh',
  'Tọa độ GPS', 'Ảnh Trước', 'Ảnh Sau', 'Cảnh báo lặp lỗi',
  'Trạng thái', 'Ghi chú Giám sát'
];

const BUDGET_HEADERS = ['Mã đợt', 'Mã CV', 'Phân hệ', 'Công suất', 'Tên hạng mục / Tổ hợp', 'ĐVT', 'Trần KL', 'Đơn giá', 'Trạng thái'];
const TASK_HEADERS = ['Mã việc', 'Thời gian giao', 'Phân hệ', 'Tên tuyến / TBA', 'Công suất', 'Số cột', 'Cần đèn', 'Mức độ', 'Nội dung sự cố', 'Hạn xử lý', 'Trạng thái', 'Mã phiếu xử lý', 'Thời gian hoàn thành'];
const AUDIT_HEADERS = ['Thời gian sửa', 'Mã phiếu', 'Người hiệu chỉnh', 'Nội dung trước sửa', 'Nội dung sau sửa', 'Lý do'];
const ACCOUNT_HEADERS = ['Tên đăng nhập', 'Mật khẩu (SHA-256)', 'Họ tên / Đơn vị', 'Vai trò', 'Số điện thoại', 'Trạng thái', 'Ngày tạo'];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('⚡ Giám sát Chiếu sáng')
    .addItem('1. Khởi tạo / Nâng cấp cấu trúc v3.0', 'setupDatabase')
    .addItem('2. Cập nhật lại các sheet tổng hợp', 'rebuildSummarySheets')
    .addToUi();
}

function doGet(e) {
  ensureInitialized_();
  if (e && e.parameter && e.parameter.action) {
    return handleApiRequest_(e.parameter.action, e.parameter);
  }
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Giám sát Sửa chữa Chiếu sáng & Giao thông')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function doPost(e) {
  ensureInitialized_();
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(raw);
    return handleApiRequest_(body.action, body.payload || {});
  } catch (err) {
    return jsonResponse_({ success: false, message: String(err && err.message ? err.message : err) });
  }
}

function handleApiRequest_(action, payload) {
  try {
    let result;
    switch (action) {
      case 'loginUser': result = loginUser(payload); break;
      case 'verifySession': result = verifySession(payload); break;
      case 'logoutUser': result = logoutUser(payload); break;
      case 'changeMyPassword': result = changeMyPassword(payload); break;
      case 'getInitialData': result = getInitialData(payload); break;
      case 'submitTicket': result = submitTicket(payload); break;
      case 'resubmitCrewTicket': result = resubmitCrewTicket(payload); break;
      case 'updateTicketStatus': result = updateTicketStatus(payload); break;
      case 'bulkApproveTickets': result = bulkApproveTickets(payload); break;
      case 'editTicketBySupervisor': result = editTicketBySupervisor(payload); break;
      case 'deleteTicketByOwner': result = deleteTicketByOwner(payload); break;
      case 'saveRouteItem': result = saveRouteItem(payload); break;
      case 'saveBudgetItem': result = saveBudgetItem(payload); break;
      case 'createDispatchTask': result = createDispatchTask(payload); break;
      case 'closeDispatchTask': result = closeDispatchTask(payload); break;
      case 'saveAccount': result = saveAccount(payload); break;
      case 'resetAccountPassword': result = resetAccountPassword(payload); break;
      case 'toggleAccountStatus': result = toggleAccountStatus(payload); break;
      default:
        result = { success: false, message: 'Unknown action: ' + action };
    }
    return jsonResponse_(result);
  } catch (err) {
    return jsonResponse_({ success: false, message: String(err && err.message ? err.message : err) });
  }
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ==================== KHỞI TẠO CSDL & TÀI KHOẢN MẶC ĐỊNH ==================== */
function ensureInitialized_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (
    !ss.getSheetByName(CONFIG.SHEETS.ROUTES) ||
    !ss.getSheetByName(CONFIG.SHEETS.LOG) ||
    !ss.getSheetByName(CONFIG.SHEETS.BUDGET) ||
    !ss.getSheetByName(CONFIG.SHEETS.TASKS) ||
    !ss.getSheetByName(CONFIG.SHEETS.AUDIT) ||
    !ss.getSheetByName(CONFIG.SHEETS.ACCOUNTS)
  ) {
    setupDatabase(true);
  }
}

function setupDatabase(silent) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let shRoutes = ss.getSheetByName(CONFIG.SHEETS.ROUTES);
  if (!shRoutes) {
    shRoutes = ss.insertSheet(CONFIG.SHEETS.ROUTES);
    const routeHeaders = ['Mã tuyến', 'Tên tuyến / TBA', 'Phân hệ', 'Công suất chuẩn', 'Ghi chú', 'Trạng thái'];
    shRoutes.getRange(1, 1, 1, routeHeaders.length).setValues([routeHeaders]);
    shRoutes.getRange(2, 1, DEFAULT_ROUTES.length, 6).setValues(DEFAULT_ROUTES);
    styleHeader_(shRoutes, routeHeaders.length, '#1e3a8a');
    shRoutes.autoResizeColumns(1, 6);
  } else if (shRoutes.getLastColumn() < 6) {
    shRoutes.getRange(1, 6).setValue('Trạng thái').setBackground('#1e3a8a').setFontColor('#ffffff').setFontWeight('bold');
    const lr = shRoutes.getLastRow();
    if (lr > 1) {
      const vals = shRoutes.getRange(2, 6, lr - 1, 1).getValues();
      shRoutes.getRange(2, 6, lr - 1, 1).setValues(vals.map(v => [v[0] ? v[0] : 'Đang quản lý']));
    }
  }

  let shLog = ss.getSheetByName(CONFIG.SHEETS.LOG);
  if (!shLog) {
    shLog = ss.insertSheet(CONFIG.SHEETS.LOG);
    shLog.getRange(1, 1, 1, LOG_HEADERS.length).setValues([LOG_HEADERS]);
    styleHeader_(shLog, LOG_HEADERS.length, '#0f766e');
    shLog.setFrozenColumns(4);
  }

  let shBudget = ss.getSheetByName(CONFIG.SHEETS.BUDGET);
  if (!shBudget) {
    shBudget = ss.insertSheet(CONFIG.SHEETS.BUDGET);
    shBudget.getRange(1, 1, 1, BUDGET_HEADERS.length).setValues([BUDGET_HEADERS]);
    shBudget.getRange(2, 1, DEFAULT_BUDGET.length, BUDGET_HEADERS.length).setValues(DEFAULT_BUDGET);
    styleHeader_(shBudget, BUDGET_HEADERS.length, '#4338ca');
    shBudget.autoResizeColumns(1, BUDGET_HEADERS.length);
  }

  let shTasks = ss.getSheetByName(CONFIG.SHEETS.TASKS);
  if (!shTasks) {
    shTasks = ss.insertSheet(CONFIG.SHEETS.TASKS);
    shTasks.getRange(1, 1, 1, TASK_HEADERS.length).setValues([TASK_HEADERS]);
    styleHeader_(shTasks, TASK_HEADERS.length, '#b45309');
    shTasks.autoResizeColumns(1, TASK_HEADERS.length);
  }

  let shAudit = ss.getSheetByName(CONFIG.SHEETS.AUDIT);
  if (!shAudit) {
    shAudit = ss.insertSheet(CONFIG.SHEETS.AUDIT);
    shAudit.getRange(1, 1, 1, AUDIT_HEADERS.length).setValues([AUDIT_HEADERS]);
    styleHeader_(shAudit, AUDIT_HEADERS.length, '#334155');
    shAudit.autoResizeColumns(1, AUDIT_HEADERS.length);
  }

  let shAcc = ss.getSheetByName(CONFIG.SHEETS.ACCOUNTS);
  if (!shAcc) {
    shAcc = ss.insertSheet(CONFIG.SHEETS.ACCOUNTS);
    shAcc.getRange(1, 1, 1, ACCOUNT_HEADERS.length).setValues([ACCOUNT_HEADERS]);
    const tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
    const today = Utilities.formatDate(new Date(), tz, 'dd/MM/yyyy');
    const initPin = PropertiesService.getScriptProperties().getProperty('SUPERVISOR_PIN') || '123456';
    const defaultAccounts = [
      ['chudautu', hashPassword_('chudautu', initPin), 'Cán bộ Giám sát Chủ đầu tư', ROLES.OWNER, '', 'Hoạt động', today],
      ['nhathau', hashPassword_('nhathau', '123456'), 'Giám sát Nhà thầu thi công', ROLES.CONTRACTOR, '', 'Hoạt động', today],
      ['dinhngoctuyen', hashPassword_('dinhngoctuyen', '123456'), 'Đinh Ngọc Tuyền', ROLES.CREW, '', 'Hoạt động', today],
      ['lykien', hashPassword_('lykien', '123456'), 'Lý Kiên', ROLES.CREW, '', 'Hoạt động', today],
      ['minhthanh', hashPassword_('minhthanh', '123456'), 'Nông Minh Thành', ROLES.CREW, '', 'Hoạt động', today]
    ];
    shAcc.getRange(2, 1, defaultAccounts.length, ACCOUNT_HEADERS.length).setValues(defaultAccounts);
    styleHeader_(shAcc, ACCOUNT_HEADERS.length, '#0f172a');
    shAcc.autoResizeColumns(1, ACCOUNT_HEADERS.length);
  }

  getOrCreateDriveFolder_();
  rebuildSummarySheets();

  if (!silent) {
    SpreadsheetApp.getUi().alert('Nâng cấp v3.0 thành công! Đã tạo bảng tài khoản 3 cấp DM_TaiKhoan.');
  }
}

function styleHeader_(sheet, numCols, bgHex) {
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, numCols).setBackground(bgHex).setFontColor('#ffffff').setFontWeight('bold').setVerticalAlignment('middle');
  sheet.setRowHeight(1, 30);
}

/* ==================== XÁC THỰC TÀI KHOẢN & PHÂN QUYỀN 3 CẤP ==================== */
function hashPassword_(username, rawPassword) {
  const input = String(username || '').trim().toLowerCase() + ':' + String(rawPassword || '').trim() + ':' + CONFIG.PASSWORD_SALT;
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, input, Utilities.Charset.UTF_8);
  return bytes.map(b => ('0' + ((b < 0 ? b + 256 : b)).toString(16)).slice(-2)).join('');
}

function getAccountRows_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(CONFIG.SHEETS.ACCOUNTS);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, ACCOUNT_HEADERS.length).getDisplayValues();
}

function getSessionUser_(token) {
  if (!token) return null;
  const key = 'SESS_' + String(token).trim();
  const raw = PropertiesService.getScriptProperties().getProperty(key);
  if (!raw) return null;
  try {
    const obj = JSON.parse(raw);
    if (!obj || !obj.exp || Date.now() > obj.exp) {
      PropertiesService.getScriptProperties().deleteProperty(key);
      return null;
    }
    // Kiểm tra lại trạng thái tài khoản trên sheet (khóa tài khoản có hiệu lực tức thì)
    const rows = getAccountRows_();
    const found = rows.find(r => String(r[0]).trim().toLowerCase() === obj.username);
    if (!found || found[5] !== 'Hoạt động') {
      PropertiesService.getScriptProperties().deleteProperty(key);
      return null;
    }
    return {
      username: found[0].trim().toLowerCase(),
      fullName: found[2].trim(),
      role: found[3].trim(),
      roleLabel: ROLE_LABELS[found[3].trim()] || found[3].trim(),
      phone: found[4].trim()
    };
  } catch (e) {
    return null;
  }
}

function loginUser(payload) {
  ensureInitialized_();
  const u = String(payload.username || '').trim().toLowerCase();
  const p = String(payload.password || '').trim();
  if (!u || !p) return { success: false, message: 'Vui lòng nhập tên đăng nhập và mật khẩu.' };

  const rows = getAccountRows_();
  const found = rows.find(r => String(r[0]).trim().toLowerCase() === u);
  if (!found) return { success: false, message: 'Tên đăng nhập không tồn tại.' };
  if (found[5] !== 'Hoạt động') return { success: false, message: 'Tài khoản này đang bị tạm khóa. Liên hệ Giám sát Chủ đầu tư.' };

  const expectedHash = hashPassword_(u, p);
  if (String(found[1]).trim() !== expectedHash) {
    return { success: false, message: 'Mật khẩu không chính xác.' };
  }

  const token = Utilities.getUuid().replace(/-/g, '') + Date.now().toString(36);
  const userObj = {
    username: u,
    fullName: found[2].trim(),
    role: found[3].trim(),
    roleLabel: ROLE_LABELS[found[3].trim()] || found[3].trim(),
    phone: found[4].trim()
  };

  PropertiesService.getScriptProperties().setProperty('SESS_' + token, JSON.stringify({
    username: u,
    role: userObj.role,
    exp: Date.now() + CONFIG.SESSION_TTL_MS
  }));

  return { success: true, token: token, user: userObj };
}

function verifySession(payload) {
  ensureInitialized_();
  const user = getSessionUser_(payload && payload.token);
  if (!user) return { authenticated: false };
  return { authenticated: true, user: user };
}

function logoutUser(payload) {
  if (payload && payload.token) {
    PropertiesService.getScriptProperties().deleteProperty('SESS_' + String(payload.token).trim());
  }
  return { success: true };
}

function changeMyPassword(payload) {
  const user = getSessionUser_(payload.token);
  if (!user) return { success: false, message: 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.' };

  const oldPw = String(payload.oldPassword || '').trim();
  const newPw = String(payload.newPassword || '').trim();
  if (newPw.length < 4 || newPw.length > 32) {
    return { success: false, message: 'Mật khẩu mới cần dài từ 4 đến 32 ký tự.' };
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(CONFIG.SHEETS.ACCOUNTS);
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, ACCOUNT_HEADERS.length).getDisplayValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toLowerCase() === user.username) {
      if (String(rows[i][1]).trim() !== hashPassword_(user.username, oldPw)) {
        return { success: false, message: 'Mật khẩu hiện tại không đúng.' };
      }
      sh.getRange(i + 2, 2).setValue(hashPassword_(user.username, newPw));
      return { success: true };
    }
  }
  return { success: false, message: 'Không tìm thấy tài khoản.' };
}

/* ==================== QUẢN TRỊ TÀI KHOẢN (CHỈ CHỦ ĐẦU TƯ) ==================== */
function saveAccount(payload) {
  const user = getSessionUser_(payload.token);
  if (!user || user.role !== ROLES.OWNER) {
    return { success: false, message: 'Chỉ Giám sát Chủ đầu tư mới có quyền quản lý tài khoản.' };
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(CONFIG.SHEETS.ACCOUNTS);
    const uname = String(payload.username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    const fullName = String(payload.fullName || '').trim();
    const role = String(payload.role || ROLES.CREW).trim();
    const phone = String(payload.phone || '').trim();
    const password = String(payload.password || '').trim();

    if (!uname || uname.length < 3) return { success: false, message: 'Tên đăng nhập tối thiểu 3 ký tự (chữ/số, không dấu).' };
    if (!fullName) return { success: false, message: 'Vui lòng nhập Họ tên / Tên tổ.' };
    if (!ROLE_LABELS[role]) return { success: false, message: 'Vai trò không hợp lệ.' };

    const lastRow = sh.getLastRow();
    const rows = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, ACCOUNT_HEADERS.length).getDisplayValues() : [];
    let targetRow = -1;
    for (let i = 0; i < rows.length; i++) {
      if (String(rows[i][0]).trim().toLowerCase() === uname) {
        targetRow = i + 2;
        break;
      }
    }

    if (targetRow !== -1) {
      // Cập nhật thông tin tài khoản hiện có (không tự hạ quyền chính mình)
      if (uname === user.username && role !== ROLES.OWNER) {
        return { success: false, message: 'Không thể tự hạ quyền tài khoản Chủ đầu tư đang đăng nhập.' };
      }
      sh.getRange(targetRow, 3, 1, 3).setValues([[fullName, role, phone]]);
      if (password && password.length >= 4) {
        sh.getRange(targetRow, 2).setValue(hashPassword_(uname, password));
      }
      return { success: true, message: 'Đã cập nhật tài khoản ' + uname };
    } else {
      if (!password || password.length < 4) {
        return { success: false, message: 'Mật khẩu khởi tạo tối thiểu 4 ký tự.' };
      }
      const tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
      const today = Utilities.formatDate(new Date(), tz, 'dd/MM/yyyy');
      sh.appendRow([uname, hashPassword_(uname, password), fullName, role, phone, 'Hoạt động', today]);
      return { success: true, message: 'Đã tạo tài khoản ' + uname };
    }
  } finally {
    lock.releaseLock();
  }
}

function resetAccountPassword(payload) {
  const user = getSessionUser_(payload.token);
  if (!user || user.role !== ROLES.OWNER) {
    return { success: false, message: 'Chỉ Giám sát Chủ đầu tư mới được đặt lại mật khẩu.' };
  }
  const uname = String(payload.username || '').trim().toLowerCase();
  const newPw = String(payload.newPassword || '').trim();
  if (newPw.length < 4) return { success: false, message: 'Mật khẩu mới tối thiểu 4 ký tự.' };

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(CONFIG.SHEETS.ACCOUNTS);
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toLowerCase() === uname) {
      sh.getRange(i + 2, 2).setValue(hashPassword_(uname, newPw));
      return { success: true };
    }
  }
  return { success: false, message: 'Không tìm thấy tài khoản.' };
}

function toggleAccountStatus(payload) {
  const user = getSessionUser_(payload.token);
  if (!user || user.role !== ROLES.OWNER) {
    return { success: false, message: 'Chỉ Giám sát Chủ đầu tư mới được khóa/mở khóa tài khoản.' };
  }
  const uname = String(payload.username || '').trim().toLowerCase();
  if (uname === user.username) {
    return { success: false, message: 'Không thể tự khóa tài khoản đang đăng nhập.' };
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(CONFIG.SHEETS.ACCOUNTS);
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, ACCOUNT_HEADERS.length).getDisplayValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toLowerCase() === uname) {
      const next = rows[i][5] === 'Hoạt động' ? 'Tạm khóa' : 'Hoạt động';
      sh.getRange(i + 2, 6).setValue(next);
      return { success: true, trangThai: next };
    }
  }
  return { success: false, message: 'Không tìm thấy tài khoản.' };
}

/* ==================== GOOGLE DRIVE & PHÂN LOẠI TỔ HỢP ==================== */
function getOrCreateDriveFolder_() {
  let folder;
  if (CONFIG.DRIVE_FOLDER_ID && CONFIG.DRIVE_FOLDER_ID.trim() !== '') {
    folder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID.trim());
  } else {
    const it = DriveApp.getFoldersByName(CONFIG.DEFAULT_FOLDER_NAME);
    folder = it.hasNext() ? it.next() : DriveApp.createFolder(CONFIG.DEFAULT_FOLDER_NAME);
  }
  try { folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
  return folder;
}

function saveBase64Image_(dataUrl, fileName, folder) {
  if (!dataUrl || dataUrl.indexOf('base64,') === -1) return '';
  const parts = dataUrl.split('base64,');
  const mimeMatch = parts[0].match(/data:(.*?);/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const bytes = Utilities.base64Decode(parts[1]);
  const blob = Utilities.newBlob(bytes, mimeType, fileName);
  const file = folder.createFile(blob);
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
  return 'https://drive.google.com/file/d/' + file.getId() + '/view';
}

function classifyToHop_(p) {
  if (p.phanHe !== 'Chiếu sáng cao áp') return '';
  if (p.suDungTanDung) return 'Bộ chao / TB tận dụng';
  const b = !!p.bong, cl = !!p.chanLuu, k = !!p.kichMoi, dui = !!p.duiDen, chao = !!p.boChao;
  if (b && k && cl) return 'Bóng, kích mồi, chấn lưu';
  if (b && dui && cl) return 'Bóng, đui cao áp, chấn lưu';
  if (b && cl) return 'Bóng, Chấn lưu';
  if (b && k) return 'Bóng, kích mồi';
  if (b && dui) return 'Bóng, đui đèn cao áp';
  if (cl && k) return 'Chấn lưu, kích mồi';
  if (cl && !b && !k && !dui) return 'Chấn lưu';
  if (b && !cl && !k && !dui) return 'Bóng đơn';
  if (k && !b && !cl && !dui) return 'Kích mồi';
  if (chao) return 'Bộ chao / TB tận dụng';
  return 'Tổ hợp khác / Phụ kiện';
}

/* ==================== API TẢI DỮ LIỆU PHÂN CẤP THEO VAI TRÒ ==================== */
function getInitialData(payload) {
  ensureInitialized_();
  const user = getSessionUser_(payload && payload.token);
  if (!user) {
    return { authenticated: false, message: 'Vui lòng đăng nhập để truy cập hệ thống.' };
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const isOwner = user.role === ROLES.OWNER;
  const isSupervisor = (user.role === ROLES.OWNER || user.role === ROLES.CONTRACTOR);

  // 1. Tuyến đường / TBA
  const shRoutes = ss.getSheetByName(CONFIG.SHEETS.ROUTES);
  const rCols = Math.max(5, Math.min(6, shRoutes.getLastColumn()));
  const routeVals = shRoutes.getLastRow() > 1 ? shRoutes.getRange(2, 1, shRoutes.getLastRow() - 1, rCols).getValues() : [];
  const routes = routeVals
    .filter(r => r[1] && String(r[1]).trim() !== '')
    .map(r => ({
      maTuyen: String(r[0] || '').trim(),
      tenTuyen: String(r[1] || '').trim(),
      phanHe: String(r[2] || 'Chiếu sáng cao áp').trim(),
      congSuat: String(r[3] || '250W').trim(),
      ghiChu: String(r[4] || '').trim(),
      trangThai: String(r[5] || 'Đang quản lý').trim()
    }));

  // 2. Nhật ký sửa chữa (Đội sửa chữa vẫn xem được đầy đủ phiếu để đối chiếu & kiểm tra lặp lỗi, chỉ ẩn quyền sửa/xóa/duyệt)
  const shLog = ss.getSheetByName(CONFIG.SHEETS.LOG);
  const logVals = shLog.getLastRow() > 1 ? shLog.getRange(2, 1, shLog.getLastRow() - 1, LOG_HEADERS.length).getDisplayValues() : [];
  const records = logVals.filter(r => r[0] && String(r[0]).trim() !== '').map(rowToRecord_).reverse();

  // 3. Dự toán (Chỉ Chủ đầu tư được xem Đơn giá VNĐ; Nhà thầu chỉ xem Trần KL; Đội sửa chữa không cần)
  let budget = [];
  if (isSupervisor) {
    const shBudget = ss.getSheetByName(CONFIG.SHEETS.BUDGET);
    const budgetVals = shBudget && shBudget.getLastRow() > 1 ? shBudget.getRange(2, 1, shBudget.getLastRow() - 1, BUDGET_HEADERS.length).getValues() : [];
    budget = budgetVals
      .filter(r => r[1] && String(r[1]).trim() !== '')
      .map(r => ({
        maDot: String(r[0] || 'DT2026').trim(),
        maCV: String(r[1] || '').trim(),
        phanHe: String(r[2] || '').trim(),
        congSuat: String(r[3] || '').trim(),
        tenHangMuc: String(r[4] || '').trim(),
        dvt: String(r[5] || 'Bộ').trim(),
        tranKL: Number(r[6]) || 0,
        donGia: isOwner ? (Number(r[7]) || 0) : 0,
        trangThai: String(r[8] || 'Đang áp dụng').trim()
      }));
  }

  // 4. Phiếu giao việc
  const shTasks = ss.getSheetByName(CONFIG.SHEETS.TASKS);
  const taskVals = shTasks && shTasks.getLastRow() > 1 ? shTasks.getRange(2, 1, shTasks.getLastRow() - 1, TASK_HEADERS.length).getDisplayValues() : [];
  const tasks = taskVals
    .filter(r => r[0] && String(r[0]).trim() !== '')
    .map(r => ({
      maViec: r[0], thoiGianGiao: r[1], phanHe: r[2], tenTuyen: r[3], congSuat: r[4],
      soCot: r[5], canDen: r[6] || 'Đơn', mucDo: r[7] || 'Bình thường', noiDung: r[8],
      hanXuLy: r[9], trangThai: r[10] || 'Chờ xử lý', maPhieuXuLy: r[11] || '', thoiGianHoanThanh: r[12] || ''
    }))
    .reverse();

  // 5. Audit Log (Chủ đầu tư & Giám sát Nhà thầu xem được)
  let audits = [];
  if (isSupervisor) {
    const shAudit = ss.getSheetByName(CONFIG.SHEETS.AUDIT);
    const auditVals = shAudit && shAudit.getLastRow() > 1 ? shAudit.getRange(2, 1, shAudit.getLastRow() - 1, AUDIT_HEADERS.length).getDisplayValues() : [];
    audits = auditVals
      .filter(r => r[1])
      .map(r => ({ thoiGian: r[0], maPhieu: r[1], nguoiSua: r[2], truocSua: r[3], sauSua: r[4], lyDo: r[5] }))
      .reverse()
      .slice(0, 100);
  }

  // 6. Danh sách tài khoản (DUY NHẤT Giám sát Chủ đầu tư thấy, không trả về hash mật khẩu)
  let accounts = [];
  if (isOwner) {
    accounts = getAccountRows_().map(r => ({
      username: r[0],
      fullName: r[2],
      role: r[3],
      roleLabel: ROLE_LABELS[r[3]] || r[3],
      phone: r[4],
      trangThai: r[5],
      ngayTao: r[6]
    }));
  }

  return {
    authenticated: true,
    user: user,
    routes: routes,
    records: records,
    budget: budget,
    tasks: tasks,
    audits: audits,
    accounts: accounts
  };
}

function rowToRecord_(r) {
  return {
    maPhieu: r[0], thoiGian: r[1], thangNam: r[2], doiSuaChua: r[3], phanHe: r[4],
    tenTuyen: r[5], congSuat: r[6], soCot: r[7], canDen: r[8], maDiemDen: r[9],
    suDungTanDung: r[10] === 'Có', maTanDung: r[11], linhKienChinh: r[12], toHopDuToan: r[13],
    bong: Number(r[14]) || 0, chanLuu: Number(r[15]) || 0, kichMoi: Number(r[16]) || 0,
    duiDen: Number(r[17]) || 0, boChao: Number(r[18]) || 0,
    aptomat16: Number(r[19]) || 0, aptomat63: Number(r[20]) || 0, ghip: Number(r[21]) || 0, dayDien: Number(r[22]) || 0,
    thietBiLedKhac: r[23], slLedKhac: Number(r[24]) || 0, nguonDuToan: r[25],
    coPhatSinh: r[26] === 'Có', noiDungPhatSinh: r[27], slPhatSinh: r[28], ghiChuPhatSinh: r[29],
    gps: r[30], anhTruoc: r[31], anhSau: r[32], canhBaoLapLoi: r[33],
    trangThai: r[34] || 'Chờ nhà thầu duyệt', ghiChuGiamSat: r[35]
  };
}

/* ==================== GỬI PHIẾU & BỔ SUNG PHIẾU TRẢ LẠI ==================== */
function submitTicket(payload) {
  const user = getSessionUser_(payload.token);
  if (!user) return { success: false, message: 'Vui lòng đăng nhập để gửi phiếu.' };

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    ensureInitialized_();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const shLog = ss.getSheetByName(CONFIG.SHEETS.LOG);
    const folder = getOrCreateDriveFolder_();

    const now = new Date();
    const tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
    const thoiGian = Utilities.formatDate(now, tz, 'dd/MM/yyyy HH:mm');
    const thangNam = Utilities.formatDate(now, tz, 'yyyy-MM');
    const dateCode = Utilities.formatDate(now, tz, 'yyyyMMdd');
    const seq = String(shLog.getLastRow()).padStart(3, '0');
    const maPhieu = 'SC-' + dateCode + '-' + seq;

    const tenTuyen = String(payload.tenTuyen || '').trim();
    const soCot = String(payload.soCot || '').trim();
    const canDen = String(payload.canDen || 'Đơn').trim();
    const cotLabel = canDen === 'Đơn' ? soCot : (soCot + canDen);
    const maDiemDen = (tenTuyen + ' | Cột ' + cotLabel).toUpperCase();

    const lastRow = shLog.getLastRow();
    let repeatCount = 0;
    if (lastRow > 1) {
      const existing = shLog.getRange(2, 1, lastRow - 1, 10).getDisplayValues();
      const cutoff = now.getTime() - 90 * 24 * 60 * 60 * 1000;
      for (let i = 0; i < existing.length; i++) {
        if (String(existing[i][9]).toUpperCase() === maDiemDen) {
          const parsedDate = parseVNDate_(existing[i][1]);
          if (!parsedDate || parsedDate.getTime() >= cutoff) repeatCount++;
        }
      }
    }
    const canhBaoLapLoi = repeatCount > 0 ? ('Lặp lần ' + (repeatCount + 1) + ' trong 90 ngày') : '';

    const safeName = tenTuyen.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 20) + '_Cot_' + cotLabel;
    const urlTruoc = payload.anhTruocBase64 ? saveBase64Image_(payload.anhTruocBase64, maPhieu + '_' + safeName + '_TRUOC.jpg', folder) : '';
    const urlSau = payload.anhSauBase64 ? saveBase64Image_(payload.anhSauBase64, maPhieu + '_' + safeName + '_SAU.jpg', folder) : '';

    const toHop = classifyToHop_(payload);
    const isCaoAp = payload.phanHe === 'Chiếu sáng cao áp';
    const isTanDung = !!payload.suDungTanDung;

    let lkList = [];
    if (isCaoAp) {
      if (payload.bong) lkList.push('Bóng');
      if (payload.chanLuu) lkList.push('Chấn lưu');
      if (payload.kichMoi) lkList.push('Kích mồi');
      if (payload.duiDen) lkList.push('Đui đèn');
      if (payload.boChao) lkList.push('Bộ chao');
      if (isTanDung) lkList.push('[Tận dụng: ' + (payload.maTanDung || 'TB tận dụng') + ']');
    } else {
      lkList.push((payload.thietBiLedKhac || 'Thiết bị khác') + ' (x' + (Number(payload.slLedKhac) || 1) + ')');
    }

    const qBong = (isCaoAp && !isTanDung && payload.bong) ? 1 : 0;
    const qChanLuu = (isCaoAp && !isTanDung && payload.chanLuu) ? 1 : 0;
    const qKichMoi = (isCaoAp && !isTanDung && payload.kichMoi) ? 1 : 0;
    const qDui = (isCaoAp && !isTanDung && payload.duiDen) ? 1 : 0;
    const qChao = (isCaoAp && !isTanDung && payload.boChao) ? 1 : 0;

    // Nếu GS Nhà thầu tự nhập thì nhảy thẳng sang 'Chờ CĐT duyệt'; nếu Đội nhập -> 'Chờ nhà thầu duyệt'
    const initialStatus = user.role === ROLES.CONTRACTOR ? 'Chờ CĐT duyệt' : 'Chờ nhà thầu duyệt';
    const crewDisplay = String(payload.doiSuaChua || '').trim() || (user.fullName + ' (@' + user.username + ')');

    const row = [
      maPhieu, thoiGian, thangNam, crewDisplay, payload.phanHe,
      tenTuyen, payload.congSuat || '', soCot, canDen, maDiemDen,
      isTanDung ? 'Có' : 'Không', isTanDung ? (payload.maTanDung || 'Tận dụng thiết bị 150W') : '',
      lkList.join(', '), toHop,
      qBong, qChanLuu, qKichMoi, qDui, qChao,
      Number(payload.aptomat16) || 0, Number(payload.aptomat63) || 0, Number(payload.ghip) || 0, Number(payload.dayDien) || 0,
      isCaoAp ? '' : (payload.thietBiLedKhac || ''), isCaoAp ? 0 : (Number(payload.slLedKhac) || 0),
      isCaoAp ? 'Trong dự toán' : (payload.nguonDuToan || 'Trong dự toán'),
      payload.coPhatSinh ? 'Có' : 'Không',
      payload.coPhatSinh ? String(payload.noiDungPhatSinh || '').trim() : '',
      payload.coPhatSinh ? String(payload.slPhatSinh || '').trim() : '',
      payload.coPhatSinh ? String(payload.ghiChuPhatSinh || '').trim() : '',
      String(payload.gps || ''), urlTruoc, urlSau, canhBaoLapLoi,
      initialStatus,
      payload.linkedTaskId ? ('[Xử lý giao việc: ' + payload.linkedTaskId + ']') : ''
    ];

    shLog.appendRow(row);

    if (payload.linkedTaskId) {
      const shTasks = ss.getSheetByName(CONFIG.SHEETS.TASKS);
      if (shTasks && shTasks.getLastRow() > 1) {
        const tIds = shTasks.getRange(2, 1, shTasks.getLastRow() - 1, 1).getDisplayValues();
        for (let i = 0; i < tIds.length; i++) {
          if (tIds[i][0] === payload.linkedTaskId) {
            shTasks.getRange(i + 2, 11, 1, 3).setValues([['Đã xử lý', maPhieu, thoiGian]]);
            break;
          }
        }
      }
    }

    return { success: true, maPhieu: maPhieu, record: rowToRecord_(row.map(String)) };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Đội sửa chữa bổ sung ảnh/giải trình CHỈ KHI phiếu bị trả về 'Yêu cầu làm lại'
 */
function resubmitCrewTicket(payload) {
  const user = getSessionUser_(payload.token);
  if (!user) return { success: false, message: 'Vui lòng đăng nhập.' };

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const shLog = ss.getSheetByName(CONFIG.SHEETS.LOG);
    const lastRow = shLog.getLastRow();
    if (lastRow < 2) return { success: false, message: 'Không tìm thấy phiếu.' };

    const ids = shLog.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    let targetRow = -1;
    for (let i = 0; i < ids.length; i++) {
      if (ids[i][0] === payload.maPhieu) { targetRow = i + 2; break; }
    }
    if (targetRow === -1) return { success: false, message: 'Không tìm thấy phiếu ' + payload.maPhieu };

    const curStatus = String(shLog.getRange(targetRow, 35).getDisplayValue()).trim();
    if (curStatus !== 'Yêu cầu làm lại') {
      return { success: false, message: 'Phiếu đang ở trạng thái "' + curStatus + '" — không thể sửa đổi.' };
    }

    const folder = getOrCreateDriveFolder_();
    const tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
    const nowStr = Utilities.formatDate(new Date(), tz, 'dd/MM/yyyy HH:mm');

    if (payload.anhTruocBase64) {
      const u1 = saveBase64Image_(payload.anhTruocBase64, payload.maPhieu + '_BOSUNG_TRUOC.jpg', folder);
      shLog.getRange(targetRow, 32).setValue(u1);
    }
    if (payload.anhSauBase64) {
      const u2 = saveBase64Image_(payload.anhSauBase64, payload.maPhieu + '_BOSUNG_SAU.jpg', folder);
      shLog.getRange(targetRow, 33).setValue(u2);
    }

    const oldNote = String(shLog.getRange(targetRow, 36).getDisplayValue() || '').trim();
    const reply = String(payload.ghiChuBoSung || 'Đã bổ sung theo yêu cầu').trim();
    const newNote = (oldNote ? (oldNote + ' | ') : '') + '[Đội bổ sung ' + nowStr + ' - ' + user.fullName + ': ' + reply + ']';

    shLog.getRange(targetRow, 35).setValue('Chờ nhà thầu duyệt');
    shLog.getRange(targetRow, 36).setValue(newNote);

    return { success: true };
  } finally {
    lock.releaseLock();
  }
}

function parseVNDate_(str) {
  const m = String(str || '').match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})/);
  if (!m) return null;
  return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4]), Number(m[5]));
}

/* ==================== DUYỆT 2 BƯỚC (NHÀ THẦU -> CHỦ ĐẦU TƯ) ==================== */
function updateTicketStatus(payload) {
  const user = getSessionUser_(payload.token);
  if (!user || (user.role !== ROLES.OWNER && user.role !== ROLES.CONTRACTOR)) {
    return { success: false, message: 'Bạn không có quyền phê duyệt phiếu.' };
  }

  const requestedStatus = String(payload.trangThai || '').trim();
  // Chặn nghiêm ngặt Giám sát Nhà thầu tự ý duyệt nghiệm thu cuối cùng ('Đã duyệt')
  if (user.role === ROLES.CONTRACTOR && requestedStatus === 'Đã duyệt') {
    return { success: false, message: 'Chỉ Giám sát Chủ đầu tư mới có quyền Nghiệm thu chính thức (Đã duyệt).' };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const shLog = ss.getSheetByName(CONFIG.SHEETS.LOG);
    const lastRow = shLog.getLastRow();
    if (lastRow < 2) return { success: false, message: 'Không tìm thấy dữ liệu.' };

    const ids = shLog.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    let targetRow = -1;
    for (let i = 0; i < ids.length; i++) {
      if (ids[i][0] === payload.maPhieu) { targetRow = i + 2; break; }
    }
    if (targetRow === -1) return { success: false, message: 'Không tìm thấy mã phiếu ' + payload.maPhieu };

    const curStatus = String(shLog.getRange(targetRow, 35).getDisplayValue()).trim();
    if (user.role === ROLES.CONTRACTOR && curStatus === 'Đã duyệt') {
      return { success: false, message: 'Phiếu này đã được Chủ đầu tư nghiệm thu khóa cứng.' };
    }

    const tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
    const nowStr = Utilities.formatDate(new Date(), tz, 'dd/MM HH:mm');
    const roleTag = user.role === ROLES.OWNER ? 'CĐT' : 'GS Nhà thầu';
    const rawNote = String(payload.ghiChuGiamSat || '').trim();
    const oldNote = String(shLog.getRange(targetRow, 36).getDisplayValue() || '').trim();

    let stamp = '[' + roleTag + ' (' + user.fullName + ') → ' + requestedStatus + ' lúc ' + nowStr + ']';
    let finalNote = rawNote ? (rawNote + ' ' + stamp) : (oldNote ? (oldNote + ' | ' + stamp) : stamp);
    // Tránh lặp stamp dài quá mức nếu ghi chú cũ đã nằm trong rawNote
    if (rawNote && oldNote && rawNote.indexOf(oldNote) !== -1) {
      finalNote = rawNote + ' ' + stamp;
    }

    shLog.getRange(targetRow, 35).setValue(requestedStatus);
    shLog.getRange(targetRow, 36).setValue(finalNote);

    if (requestedStatus === 'Đã duyệt' || curStatus === 'Đã duyệt') {
      rebuildSummarySheets();
    }
    return { success: true };
  } finally {
    lock.releaseLock();
  }
}

function bulkApproveTickets(payload) {
  const user = getSessionUser_(payload.token);
  if (!user || (user.role !== ROLES.OWNER && user.role !== ROLES.CONTRACTOR)) {
    return { success: false, message: 'Bạn không có quyền duyệt hàng loạt.' };
  }
  const targetStatus = user.role === ROLES.OWNER ? 'Đã duyệt' : 'Chờ CĐT duyệt';
  const list = payload.maPhieuList || [];
  if (!list.length) return { success: false, message: 'Chưa chọn phiếu nào.' };

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const shLog = ss.getSheetByName(CONFIG.SHEETS.LOG);
    const lastRow = shLog.getLastRow();
    if (lastRow < 2) return { success: false, message: 'Không có dữ liệu.' };

    const ids = shLog.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    const statuses = shLog.getRange(2, 35, lastRow - 1, 1).getDisplayValues();
    const idSet = {};
    list.forEach(id => { idSet[id] = true; });

    const tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
    const nowStr = Utilities.formatDate(new Date(), tz, 'dd/MM HH:mm');
    const roleTag = user.role === ROLES.OWNER ? 'CĐT' : 'GS Nhà thầu';

    let count = 0;
    for (let i = 0; i < ids.length; i++) {
      if (idSet[ids[i][0]]) {
        if (user.role === ROLES.CONTRACTOR && statuses[i][0] === 'Đã duyệt') continue;
        shLog.getRange(i + 2, 35).setValue(targetStatus);
        const prevNote = String(shLog.getRange(i + 2, 36).getDisplayValue() || '').trim();
        const stamp = '[' + roleTag + ' (' + user.fullName + ') duyệt loạt lúc ' + nowStr + ']';
        shLog.getRange(i + 2, 36).setValue(prevNote ? (prevNote + ' | ' + stamp) : stamp);
        count++;
      }
    }
    if (targetStatus === 'Đã duyệt') rebuildSummarySheets();
    return { success: true, count: count, targetStatus: targetStatus };
  } finally {
    lock.releaseLock();
  }
}

/* ==================== HIỆU CHỈNH & XÓA PHIẾU (AUDIT LOG THEO TÀI KHOẢN) ==================== */
function editTicketBySupervisor(payload) {
  const user = getSessionUser_(payload.token);
  if (!user || (user.role !== ROLES.OWNER && user.role !== ROLES.CONTRACTOR)) {
    return { success: false, message: 'Bạn không có quyền hiệu chỉnh phiếu.' };
  }
  if (user.role === ROLES.CONTRACTOR && payload.approveAfterEdit) {
    // Nhà thầu bấm Lưu & Trình -> chuyển 'Chờ CĐT duyệt' (không được tự 'Đã duyệt')
    payload.nextStatusOverride = 'Chờ CĐT duyệt';
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    ensureInitialized_();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const shLog = ss.getSheetByName(CONFIG.SHEETS.LOG);
    const lastRow = shLog.getLastRow();
    if (lastRow < 2) return { success: false, message: 'Không có dữ liệu.' };

    const ids = shLog.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    let targetRow = -1;
    for (let i = 0; i < ids.length; i++) {
      if (ids[i][0] === payload.maPhieu) { targetRow = i + 2; break; }
    }
    if (targetRow === -1) return { success: false, message: 'Không tìm thấy phiếu ' + payload.maPhieu };

    const oldVals = shLog.getRange(targetRow, 1, 1, LOG_HEADERS.length).getDisplayValues()[0];
    const oldRec = rowToRecord_(oldVals);

    if (user.role === ROLES.CONTRACTOR && oldRec.trangThai === 'Đã duyệt') {
      return { success: false, message: 'Phiếu đã được Chủ đầu tư nghiệm thu — Nhà thầu không được chỉnh sửa.' };
    }

    const tenTuyen = String(payload.tenTuyen || oldRec.tenTuyen).trim();
    const congSuat = String(payload.congSuat || oldRec.congSuat).trim();
    const soCot = String(payload.soCot || oldRec.soCot).trim();
    const canDen = String(payload.canDen || oldRec.canDen || 'Đơn').trim();
    const phanHe = String(payload.phanHe || oldRec.phanHe).trim();
    const cotLabel = canDen === 'Đơn' ? soCot : (soCot + canDen);
    const maDiemDen = (tenTuyen + ' | Cột ' + cotLabel).toUpperCase();

    const isCaoAp = phanHe === 'Chiếu sáng cao áp';
    const isTanDung = !!payload.suDungTanDung;
    const toHop = classifyToHop_({
      phanHe: phanHe, suDungTanDung: isTanDung,
      bong: payload.bong, chanLuu: payload.chanLuu, kichMoi: payload.kichMoi, duiDen: payload.duiDen, boChao: payload.boChao
    });

    let lkList = [];
    if (isCaoAp) {
      if (payload.bong) lkList.push('Bóng');
      if (payload.chanLuu) lkList.push('Chấn lưu');
      if (payload.kichMoi) lkList.push('Kích mồi');
      if (payload.duiDen) lkList.push('Đui đèn');
      if (payload.boChao) lkList.push('Bộ chao');
      if (isTanDung) lkList.push('[Tận dụng: ' + (payload.maTanDung || 'TB tận dụng') + ']');
    } else {
      lkList.push((payload.thietBiLedKhac || oldRec.thietBiLedKhac || 'Thiết bị khác') + ' (x' + (Number(payload.slLedKhac) || 1) + ')');
    }

    const qBong = (isCaoAp && !isTanDung && payload.bong) ? 1 : 0;
    const qChanLuu = (isCaoAp && !isTanDung && payload.chanLuu) ? 1 : 0;
    const qKichMoi = (isCaoAp && !isTanDung && payload.kichMoi) ? 1 : 0;
    const qDui = (isCaoAp && !isTanDung && payload.duiDen) ? 1 : 0;
    const qChao = (isCaoAp && !isTanDung && payload.boChao) ? 1 : 0;

    let newStatus = oldRec.trangThai;
    if (payload.approveAfterEdit) {
      newStatus = user.role === ROLES.OWNER ? 'Đã duyệt' : 'Chờ CĐT duyệt';
    }
    const lyDo = String(payload.lyDoChinhSua || '').trim();
    const noteText = String(payload.ghiChuGiamSat || '').trim();
    const actorTag = user.fullName + ' (' + user.roleLabel + ')';
    const finalNote = lyDo ? ((noteText ? noteText + ' | ' : '') + '[Hiệu chỉnh bởi ' + actorTag + ': ' + lyDo + ']') : noteText;

    const updatedRow = [
      oldVals[0], oldVals[1], oldVals[2], oldVals[3],
      phanHe, tenTuyen, congSuat, soCot, canDen, maDiemDen,
      isTanDung ? 'Có' : 'Không', isTanDung ? (payload.maTanDung || oldRec.maTanDung || 'TB tận dụng') : '',
      lkList.join(', '), toHop,
      qBong, qChanLuu, qKichMoi, qDui, qChao,
      Number(payload.aptomat16) || 0, Number(payload.aptomat63) || 0, Number(payload.ghip) || 0, Number(payload.dayDien) || 0,
      isCaoAp ? '' : (payload.thietBiLedKhac || ''), isCaoAp ? 0 : (Number(payload.slLedKhac) || 0),
      isCaoAp ? 'Trong dự toán' : (payload.nguonDuToan || 'Trong dự toán'),
      oldVals[26], oldVals[27], oldVals[28], oldVals[29],
      oldVals[30], oldVals[31], oldVals[32], oldVals[33],
      newStatus, finalNote
    ];

    shLog.getRange(targetRow, 1, 1, LOG_HEADERS.length).setValues([updatedRow]);

    const shAudit = ss.getSheetByName(CONFIG.SHEETS.AUDIT);
    const tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
    const nowStr = Utilities.formatDate(new Date(), tz, 'dd/MM/yyyy HH:mm');
    const oldSummary = oldRec.tenTuyen + ' | Cột ' + oldRec.soCot + ' (' + oldRec.congSuat + ') | ' + oldRec.linhKienChinh;
    const newSummary = tenTuyen + ' | Cột ' + soCot + ' (' + congSuat + ') | ' + lkList.join(', ');
    shAudit.appendRow([nowStr, payload.maPhieu, actorTag, oldSummary, newSummary, lyDo || 'Hiệu chỉnh thông số']);

    rebuildSummarySheets();
    return { success: true };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Xóa phiếu trùng/sai — DUY NHẤT Giám sát Chủ đầu tư được phép (có ghi vết Audit Log)
 */
function deleteTicketByOwner(payload) {
  const user = getSessionUser_(payload.token);
  if (!user || user.role !== ROLES.OWNER) {
    return { success: false, message: 'Chỉ Giám sát Chủ đầu tư mới có quyền xóa phiếu.' };
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const shLog = ss.getSheetByName(CONFIG.SHEETS.LOG);
    const lastRow = shLog.getLastRow();
    if (lastRow < 2) return { success: false, message: 'Không có dữ liệu.' };

    const ids = shLog.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    let targetRow = -1;
    for (let i = 0; i < ids.length; i++) {
      if (ids[i][0] === payload.maPhieu) { targetRow = i + 2; break; }
    }
    if (targetRow === -1) return { success: false, message: 'Không tìm thấy phiếu ' + payload.maPhieu };

    const oldVals = shLog.getRange(targetRow, 1, 1, LOG_HEADERS.length).getDisplayValues()[0];
    const oldRec = rowToRecord_(oldVals);
    shLog.deleteRow(targetRow);

    const shAudit = ss.getSheetByName(CONFIG.SHEETS.AUDIT);
    const tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
    const nowStr = Utilities.formatDate(new Date(), tz, 'dd/MM/yyyy HH:mm');
    shAudit.appendRow([
      nowStr, payload.maPhieu, user.fullName + ' (Chủ đầu tư)',
      oldRec.tenTuyen + ' | Cột ' + oldRec.soCot + ' | ' + oldRec.linhKienChinh,
      '[ĐÃ XÓA PHIẾU]',
      String(payload.lyDo || 'Xóa phiếu trùng/sai').trim()
    ]);

    rebuildSummarySheets();
    return { success: true };
  } finally {
    lock.releaseLock();
  }
}

/* ==================== QUẢN TRỊ TUYẾN, DỰ TOÁN & GIAO VIỆC ==================== */
function saveRouteItem(payload) {
  const user = getSessionUser_(payload.token);
  if (!user || user.role !== ROLES.OWNER) {
    return { success: false, message: 'Chỉ Giám sát Chủ đầu tư mới được chỉnh sửa danh mục Tuyến đường.' };
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    ensureInitialized_();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(CONFIG.SHEETS.ROUTES);
    const lastRow = sh.getLastRow();
    const tenTuyen = String(payload.tenTuyen || '').trim();
    if (!tenTuyen) return { success: false, message: 'Vui lòng nhập tên tuyến / TBA.' };

    const phanHe = String(payload.phanHe || 'Chiếu sáng cao áp').trim();
    const congSuat = String(payload.congSuat || '250W').trim();
    const ghiChu = String(payload.ghiChu || '').trim();
    const trangThai = String(payload.trangThai || 'Đang quản lý').trim();

    let maTuyen = String(payload.maTuyen || '').trim();
    let targetRow = -1;
    if (maTuyen && lastRow > 1) {
      const ids = sh.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
      for (let i = 0; i < ids.length; i++) {
        if (ids[i][0] === maTuyen) { targetRow = i + 2; break; }
      }
    }
    if (targetRow !== -1) {
      sh.getRange(targetRow, 1, 1, 6).setValues([[maTuyen, tenTuyen, phanHe, congSuat, ghiChu, trangThai]]);
    } else {
      if (!maTuyen) {
        const prefix = phanHe === 'Chiếu sáng LED' ? 'L' : (phanHe === 'Đèn trang trí' ? 'TT' : (phanHe === 'Tín hiệu giao thông' ? 'GT' : 'T'));
        maTuyen = prefix + String(lastRow).padStart(2, '0');
      }
      sh.appendRow([maTuyen, tenTuyen, phanHe, congSuat, ghiChu, trangThai]);
    }
    return { success: true, maTuyen: maTuyen };
  } finally {
    lock.releaseLock();
  }
}

function saveBudgetItem(payload) {
  const user = getSessionUser_(payload.token);
  if (!user || user.role !== ROLES.OWNER) {
    return { success: false, message: 'Chỉ Giám sát Chủ đầu tư mới được chỉnh sửa Trần & Đơn giá dự toán.' };
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    ensureInitialized_();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(CONFIG.SHEETS.BUDGET);
    const lastRow = sh.getLastRow();
    const maDot = String(payload.maDot || 'DT2026').trim();
    const maCV = String(payload.maCV || '').trim();
    const phanHe = String(payload.phanHe || 'Chiếu sáng cao áp').trim();
    const congSuat = String(payload.congSuat || '250W').trim();
    const tenHangMuc = String(payload.tenHangMuc || '').trim();
    const dvt = String(payload.dvt || 'Bộ').trim();
    const tranKL = Number(payload.tranKL) || 0;
    const donGia = Number(payload.donGia) || 0;
    const trangThai = String(payload.trangThai || 'Đang áp dụng').trim();
    if (!maCV || !tenHangMuc) return { success: false, message: 'Cần nhập Mã CV và Tên hạng mục.' };

    let targetRow = -1;
    if (lastRow > 1) {
      const ids = sh.getRange(2, 2, lastRow - 1, 1).getDisplayValues();
      for (let i = 0; i < ids.length; i++) {
        if (ids[i][0] === maCV) { targetRow = i + 2; break; }
      }
    }
    const rowData = [maDot, maCV, phanHe, congSuat, tenHangMuc, dvt, tranKL, donGia, trangThai];
    if (targetRow !== -1) sh.getRange(targetRow, 1, 1, BUDGET_HEADERS.length).setValues([rowData]);
    else sh.appendRow(rowData);
    return { success: true };
  } finally {
    lock.releaseLock();
  }
}

function createDispatchTask(payload) {
  const user = getSessionUser_(payload.token);
  if (!user || (user.role !== ROLES.OWNER && user.role !== ROLES.CONTRACTOR)) {
    return { success: false, message: 'Bạn không có quyền giao việc.' };
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    ensureInitialized_();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(CONFIG.SHEETS.TASKS);
    const now = new Date();
    const tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
    const thoiGian = Utilities.formatDate(now, tz, 'dd/MM/yyyy HH:mm');
    const dateCode = Utilities.formatDate(now, tz, 'yyyyMMdd');
    const maViec = 'GV-' + dateCode + '-' + String(sh.getLastRow()).padStart(3, '0');
    const mucDo = String(payload.mucDo || 'Bình thường').trim();
    const hoursAdd = mucDo === 'Khẩn cấp' ? 4 : 24;
    const hanXuLy = Utilities.formatDate(new Date(now.getTime() + hoursAdd * 3600 * 1000), tz, 'dd/MM/yyyy HH:mm');

    const desc = '[' + user.roleLabel + ' - ' + user.fullName + '] ' + String(payload.noiDung || '').trim();
    sh.appendRow([
      maViec, thoiGian, String(payload.phanHe || 'Chiếu sáng cao áp'),
      String(payload.tenTuyen || '').trim(), String(payload.congSuat || '').trim(),
      String(payload.soCot || '').trim(), String(payload.canDen || 'Đơn'),
      mucDo, desc, hanXuLy, 'Chờ xử lý', '', ''
    ]);
    return { success: true, maViec: maViec };
  } finally {
    lock.releaseLock();
  }
}

function closeDispatchTask(payload) {
  const user = getSessionUser_(payload.token);
  if (!user || (user.role !== ROLES.OWNER && user.role !== ROLES.CONTRACTOR)) {
    return { success: false, message: 'Bạn không có quyền đóng lệnh giao việc.' };
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(CONFIG.SHEETS.TASKS);
  if (!sh || sh.getLastRow() < 2) return { success: false };
  const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues();
  const tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
  const nowStr = Utilities.formatDate(new Date(), tz, 'dd/MM/yyyy HH:mm');
  for (let i = 0; i < ids.length; i++) {
    if (ids[i][0] === payload.maViec) {
      sh.getRange(i + 2, 11).setValue(payload.trangThai || 'Đã hủy');
      sh.getRange(i + 2, 13).setValue(nowStr);
      return { success: true };
    }
  }
  return { success: false, message: 'Không tìm thấy mã giao việc.' };
}

/* ==================== TỔNG HỢP 4 SHEET BÁO CÁO (CHỈ PHIẾU CĐT ĐÃ DUYỆT) ==================== */
function rebuildSummarySheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const shLog = ss.getSheetByName(CONFIG.SHEETS.LOG);
  if (!shLog) return;

  const lastRow = shLog.getLastRow();
  const approved = [];
  if (lastRow > 1) {
    const vals = shLog.getRange(2, 1, lastRow - 1, LOG_HEADERS.length).getDisplayValues();
    for (let i = 0; i < vals.length; i++) {
      const rec = rowToRecord_(vals[i]);
      if (rec.trangThai === 'Đã duyệt') approved.push(rec);
    }
  }

  const vtMap = {};
  approved.filter(r => r.phanHe === 'Chiếu sáng cao áp').forEach(r => {
    const key = r.tenTuyen + '||' + r.congSuat;
    if (!vtMap[key]) {
      vtMap[key] = {
        tenTuyen: r.tenTuyen, congSuat: r.congSuat, cotList: [],
        b250: 0, cl250: 0, b150: 0, cl150: 0, b125: 0, cl125: 0,
        kich: 0, dui: 0, chao: 0, ap16: 0, ap63: 0, tanDung: 0, ghip: 0, day: 0
      };
    }
    const o = vtMap[key];
    const cotTag = r.soCot + (r.canDen === 'Đơn' ? '' : r.canDen);
    o.cotList.push(cotTag + ' (' + r.linhKienChinh + ')');
    if (r.congSuat === '250W') { o.b250 += r.bong; o.cl250 += r.chanLuu; }
    else if (r.congSuat === '150W') { o.b150 += r.bong; o.cl150 += r.chanLuu; }
    else if (r.congSuat === '125W') { o.b125 += r.bong; o.cl125 += r.chanLuu; }
    o.kich += r.kichMoi; o.dui += r.duiDen; o.chao += r.boChao;
    o.ap16 += r.aptomat16; o.ap63 += r.aptomat63;
    if (r.suDungTanDung) o.tanDung += 1;
    o.ghip += r.ghip; o.day += r.dayDien;
  });

  const vtHeaders = [
    'STT', 'Tên tuyến / TBA', 'Công suất', 'Chi tiết cột đã sửa',
    'Bóng 250W', 'Chấn lưu 250W', 'Bóng 150W', 'Chấn lưu 150W', 'Bóng 125W', 'Chấn lưu 125W',
    'Kích mồi', 'Đui đèn', 'Bộ chao', 'Aptomat 16A', 'Aptomat 63A', 'Tận dụng', 'Ghíp', 'Dây điện (m)'
  ];
  const vtRows = Object.values(vtMap)
    .sort((a, b) => a.tenTuyen.localeCompare(b.tenTuyen))
    .map((o, idx) => [
      idx + 1, o.tenTuyen, o.congSuat, o.cotList.join('; '),
      o.b250, o.cl250, o.b150, o.cl150, o.b125, o.cl125,
      o.kich, o.dui, o.chao, o.ap16, o.ap63, o.tanDung, o.ghip, o.day
    ]);
  writeSummaryTable_(ss, CONFIG.SHEETS.SUM_VT, vtHeaders, vtRows, 4, '#1e3a8a');

  buildWattageSheet_(ss, CONFIG.SHEETS.SUM_250, '250W', approved, '#0f766e');
  buildWattageSheet_(ss, CONFIG.SHEETS.SUM_150, '150W', approved, '#0369a1');
  buildWattageSheet_(ss, CONFIG.SHEETS.SUM_125, '125W', approved, '#4338ca');
}

function buildWattageSheet_(ss, sheetName, wattage, approved, colorHex) {
  const map = {};
  approved.filter(r => r.phanHe === 'Chiếu sáng cao áp' && r.congSuat === wattage).forEach(r => {
    if (!map[r.tenTuyen]) {
      map[r.tenTuyen] = {};
      TO_HOP_COLUMNS.forEach(c => map[r.tenTuyen][c] = 0);
    }
    if (map[r.tenTuyen].hasOwnProperty(r.toHopDuToan)) map[r.tenTuyen][r.toHopDuToan] += 1;
  });

  const headers = ['Tên tuyến / TBA (' + wattage + ')'].concat(TO_HOP_COLUMNS);
  const rows = Object.keys(map).sort().map(tuyen => [tuyen].concat(TO_HOP_COLUMNS.map(c => map[tuyen][c])));
  writeSummaryTable_(ss, sheetName, headers, rows, 1, colorHex);
}

function writeSummaryTable_(ss, sheetName, headers, rows, numericStartColIndex, colorHex) {
  let sh = ss.getSheetByName(sheetName);
  if (!sh) sh = ss.insertSheet(sheetName);
  sh.clear();
  sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  styleHeader_(sh, headers.length, colorHex);

  if (rows.length > 0) {
    sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
    const totalRow = new Array(headers.length).fill('');
    totalRow[0] = 'TỔNG CỘNG';
    for (let c = numericStartColIndex; c < headers.length; c++) {
      let sum = 0;
      for (let r = 0; r < rows.length; r++) sum += (Number(rows[r][c]) || 0);
      totalRow[c] = sum;
    }
    sh.getRange(rows.length + 2, 1, 1, headers.length).setValues([totalRow]).setBackground('#f1f5f9').setFontWeight('bold');
  }
}
