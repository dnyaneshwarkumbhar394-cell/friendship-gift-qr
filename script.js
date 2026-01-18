// ===== VERSION INFO =====
// Friendship Gift QR v1.0
// Developed by Dnyaneshwar Kumbhar

// wallet
let wallet = Number(localStorage.getItem("wallet")) || 0;
document.getElementById("wallet").innerText = wallet;

// daily limit
const DAILY_LIMIT = 100;

// current year
document.getElementById("year").innerText = new Date().getFullYear();

// helper: today key
function todayKey() {
  return new Date().toDateString();
}

// create QR
function createQR() {
  document.getElementById("qrcode").innerHTML = "";

  const points = Number(document.getElementById("points").value);
  const giftCode =
    "GIFT-" + points + "-" + Math.random().toString(36).substring(2, 9);

  const giftData = {
    points: points,
    createdAt: Date.now()
  };

  localStorage.setItem(giftCode, JSON.stringify(giftData));

  new QRCode(document.getElementById("qrcode"), {
    text: giftCode,
    width: 150,
    height: 150
  });

  show(points + " Points QR created (Valid for 24 hours)");
}

// scan QR
function scanQR() {
  const code = document.getElementById("scanInput").value;
  const data = localStorage.getItem(code);

  if (!data) {
    show("❌ Invalid or Already Used QR");
    return;
  }

  const gift = JSON.parse(data);

  // expiry check (24 hours)
  if (Date.now() - gift.createdAt > 24 * 60 * 60 * 1000) {
    localStorage.removeItem(code);
    show("⌛ QR expired (24 hours limit)");
    return;
  }

  // daily limit check
  let daily = JSON.parse(localStorage.getItem("daily")) || {
    date: todayKey(),
    points: 0
  };

  if (daily.date !== todayKey()) {
    daily = { date: todayKey(), points: 0 };
  }

  if (daily.points + gift.points > DAILY_LIMIT) {
    show("⚠️ Daily limit reached (Max 100 points / 24 hours)");
    return;
  }

  // success
  wallet += gift.points;
  daily.points += gift.points;

  localStorage.setItem("wallet", wallet);
  localStorage.setItem("daily", JSON.stringify(daily));
  localStorage.removeItem(code);

  document.getElementById("wallet").innerText = wallet;
  show("🎉 You received " + gift.points + " Friendship Points!");
}

// message helper
function show(msg) {
  document.getElementById("result").innerText = msg;
}