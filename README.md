# TOTP 驗證碼生成器

想要簡單的分享 TOTP 給沒在用 TOTP 的朋友嗎？

一個基於瀏覽器的TOTP (Time-based One-Time Password) 生成器，可從URL參數獲取密鑰並生成6位數的驗證碼。

## 功能特色

- 基於時間的動態驗證碼 (TOTP)
- 每30秒自動更新驗證碼
- 點擊驗證碼可一鍵複製到剪貼簿
- 支援深色/淺色主題切換
- 自動適應系統主題偏好
- 響應式設計，支援行動裝置

## 使用方式

1. 在URL中加入`key`參數，例如：
   ```
   index.html?key=YOUR_SECRET_KEY
   ```
   其中`YOUR_SECRET_KEY`應替換為您的Base32編碼密鑰

2. 頁面將顯示6位數的TOTP驗證碼和剩餘有效時間

3. 點擊驗證碼可複製到剪貼簿

4. 點擊右下角主題切換按鈕可手動切換深色/淺色主題

## 開發說明

### 技術棧

- HTML5
- CSS3 (使用CSS變數實現主題切換)
- JavaScript (ES6)
- [CryptoJS](https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js) - 用於HMAC-SHA1計算

### 本地開發

1. 克隆或下載本專案
2. 直接打開`index.html`即可使用

### 部署

可直接部署到任何靜態網站託管服務，如：
- GitHub Pages
- Netlify
- Vercel
- 或任何Web伺服器

## 授權

MIT License

Copyright (c) 2025 beeOTP
