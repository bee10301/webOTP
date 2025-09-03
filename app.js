// TOTP 生成器
document.addEventListener("DOMContentLoaded", function () {
  // 主題切換功能
  const themeToggle = document.getElementById("theme-toggle");
  const prefersDarkScheme = window.matchMedia("(prefers-color-scheme: dark)");

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }

  function initTheme() {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      setTheme(prefersDarkScheme.matches ? "dark" : "light");
    }
  }

  themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    setTheme(currentTheme === "dark" ? "light" : "dark");
  });

  prefersDarkScheme.addEventListener("change", (e) => {
    if (!localStorage.getItem("theme")) {
      setTheme(e.matches ? "dark" : "light");
    }
  });

  initTheme();

  // TOTP 功能
  const otpElement = document.getElementById("otp-code");
  const countdownElement = document.getElementById("countdown");
  const notification = document.createElement("div");
  notification.className = "notification";
  document.body.appendChild(notification);

  // 從URL獲取key參數
  function getKeyFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get("key");
  }

  // Base32解碼
  function base32Decode(base32) {
    const base32Chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    let bits = 0;
    let value = 0;
    let output = [];

    for (let i = 0; i < base32.length; i++) {
      const c = base32[i].toUpperCase();
      if (base32Chars.indexOf(c) === -1) continue;

      value = (value << 5) | base32Chars.indexOf(c);
      bits += 5;

      if (bits >= 8) {
        output.push((value >>> (bits - 8)) & 0xff);
        bits -= 8;
      }
    }

    return new Uint8Array(output);
  }

  // 生成TOTP
  function generateTOTP(secret, timeStep = 30, digits = 6) {
    const time = Math.floor(Date.now() / 1000);
    const counter = Math.floor(time / timeStep);

    // 將計數器轉換為8字節數組
    const counterBytes = new ArrayBuffer(8);
    const counterView = new DataView(counterBytes);
    counterView.setUint32(4, counter, false);

    // 將計數器轉換為WordArray
    const counterWords = [];
    for (let i = 0; i < 8; i++) {
      counterWords[i >>> 2] |= counterView.getUint8(i) << (24 - (i % 4) * 8);
    }
    const counterWordArray = CryptoJS.lib.WordArray.create(counterWords, 8);

    // 將密鑰轉換為WordArray
    const secretWords = [];
    for (let i = 0; i < secret.length; i++) {
      secretWords[i >>> 2] |= secret[i] << (24 - (i % 4) * 8);
    }
    const secretWordArray = CryptoJS.lib.WordArray.create(
      secretWords,
      secret.length
    );

    // 使用HMAC-SHA1
    const hmac = CryptoJS.HmacSHA1(counterWordArray, secretWordArray);

    const hmacResult = hmac.toString(CryptoJS.enc.Hex);
    const offset = parseInt(hmacResult.substr(39, 1), 16) * 2;
    const otp = (
      parseInt(hmacResult.substr(offset, 8), 16) & 0x7fffffff
    ).toString();

    return otp.substr(otp.length - digits).padStart(digits, "0");
  }

  // 更新顯示
  // 顯示通知訊息
  function showNotification(message) {
    notification.textContent = message;
    notification.style.display = "block";
    setTimeout(() => {
      notification.style.display = "none";
    }, 2000);
  }

  function updateDisplay() {
    const secretKey = getKeyFromURL();

    if (!secretKey) {
      otpElement.textContent = "請提供key";
      countdownElement.textContent = "";
      return;
    }

    try {
      const decodedSecret = base32Decode(secretKey);
      const otp = generateTOTP(decodedSecret);
      otpElement.textContent = otp;

      // 更新倒數計時
      const now = new Date();
      const seconds = now.getSeconds();
      const remaining = 30 - (seconds % 30);
      countdownElement.textContent = `剩餘時間: ${remaining}秒`;
    } catch (error) {
      otpElement.textContent = "無效的key";
      countdownElement.textContent = "";
    }
  }

  // 初始化
  updateDisplay();

  // 點擊OTP代碼時複製到剪貼簿
  otpElement.addEventListener("click", () => {
    const otp = otpElement.textContent;
    if (otp && otp !== "------" && otp !== "請提供key" && otp !== "無效的key") {
      navigator.clipboard
        .writeText(otp)
        .then(() => showNotification("已複製到剪貼簿"))
        .catch(() => showNotification("複製失敗"));
    }
  });

  // 每1秒更新一次倒數計時
  setInterval(updateDisplay, 1000);
});
