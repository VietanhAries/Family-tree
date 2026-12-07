// Đổi ngày dương sang âm lịch (thuật toán Hồ Ngọc Đức, múi giờ Việt Nam). File này không cần sửa.
// Dùng: solarToLunar(ngày, tháng, năm) -> { d, m, y, leap }  (leap = true nếu là tháng nhuận)
(function () {
  const TZ = 7;
  const jdOf = (d, m, y) => {
    const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    let jd = d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
    if (jd < 2299161) jd = d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - 32083;
    return jd;
  };
  function newMoonDay(k) {                       // ngày sóc thứ k
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, r = Math.PI / 180;
    const jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * r);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mp = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    const c = (0.1734 - 0.000393 * T) * Math.sin(M * r) + 0.0021 * Math.sin(2 * r * M) - 0.4068 * Math.sin(Mp * r) + 0.0161 * Math.sin(2 * r * Mp)
      - 0.0004 * Math.sin(3 * r * Mp) + 0.0104 * Math.sin(2 * r * F) - 0.0051 * Math.sin(r * (M + Mp)) - 0.0074 * Math.sin(r * (M - Mp))
      + 0.0004 * Math.sin(r * (2 * F + M)) - 0.0004 * Math.sin(r * (2 * F - M)) - 0.0006 * Math.sin(r * (2 * F + Mp))
      + 0.0010 * Math.sin(r * (2 * F - Mp)) + 0.0005 * Math.sin(r * (2 * Mp + M));
    const dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Math.floor(jd + c - dt + 0.5 + TZ / 24);
  }
  function sunLongitude(jdn) {                   // kinh độ Mặt Trời, chia 12 phần (0-11)
    const T = (jdn - 2451545.5 - TZ / 24) / 36525, T2 = T * T, r = Math.PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    const DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(r * M) + (0.019993 - 0.000101 * T) * Math.sin(2 * r * M) + 0.000290 * Math.sin(3 * r * M);
    let L = (L0 + DL) * r;
    L -= Math.PI * 2 * Math.floor(L / (Math.PI * 2));
    return Math.floor(L / Math.PI * 6);
  }
  function lunarMonth11(y) {                     // ngày bắt đầu tháng 11 âm lịch của năm y
    const k = Math.floor((jdOf(31, 12, y) - 2415021) / 29.530588853);
    let nm = newMoonDay(k);
    if (sunLongitude(nm) >= 9) nm = newMoonDay(k - 1);
    return nm;
  }
  function leapMonthOffset(a11) {                // vị trí tháng nhuận
    const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let i = 1, last, arc = sunLongitude(newMoonDay(k + i));
    do { last = arc; i++; arc = sunLongitude(newMoonDay(k + i)); } while (arc !== last && i < 14);
    return i - 1;
  }
  window.solarToLunar = function (d, m, y) {
    const day = jdOf(d, m, y), k = Math.floor((day - 2415021.076998695) / 29.530588853);
    let start = newMoonDay(k + 1);
    if (start > day) start = newMoonDay(k);
    let a11 = lunarMonth11(y), b11 = a11, ly;
    if (a11 >= start) { ly = y; a11 = lunarMonth11(y - 1); } else { ly = y + 1; b11 = lunarMonth11(y + 1); }
    const diff = Math.floor((start - a11) / 29);
    let lm = diff + 11, leap = false;
    if (b11 - a11 > 365) {
      const off = leapMonthOffset(a11);
      if (diff >= off) { lm = diff + 10; if (diff === off) leap = true; }
    }
    if (lm > 12) lm -= 12;
    if (lm >= 11 && diff < 4) ly -= 1;
    return { d: day - start + 1, m: lm, y: ly, leap };
  };
})();
