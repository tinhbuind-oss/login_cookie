const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const COOKIES_FILE = path.join(__dirname, "cookies.json");

function convertSameSite(value) {
  if (!value) return "Lax";
  if (value === "no_restriction") return "None";
  if (value === "lax") return "Lax";
  if (value === "strict") return "Strict";
  return "Lax";
}

function loadCookies() {
  const rawCookies = JSON.parse(fs.readFileSync(COOKIES_FILE, "utf8"));

  return rawCookies.map((c) => {
    const cookie = {
      name: c.name,
      value: c.value,
      domain: c.domain,
      path: c.path || "/",
      httpOnly: !!c.httpOnly,
      secure: !!c.secure,
      sameSite: convertSameSite(c.sameSite),
    };

    if (c.expirationDate) {
      cookie.expires = Math.floor(c.expirationDate);
    }

    return cookie;
  });
}

async function main() {
  if (!fs.existsSync(COOKIES_FILE)) {
    throw new Error("Chua co file cookies.json");
  }

  const browser = await chromium.launch({
    headless: false,
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125 Safari/537.36",
  });

  const cookies = loadCookies();
  await context.addCookies(cookies);

  const page = await context.newPage();

  await page.goto("https://www.threads.com/", {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });

  console.log("Da nap cookie va mo Threads.");
  console.log("Neu thay trang chu/account cua ban la da dang nhap thanh cong.");
  console.log("Cua so trinh duyet se giu mo. Bam Ctrl + C trong terminal de thoat.");

  await new Promise(() => {});
}

main().catch((err) => {
  console.error("Loi:", err.message);
});