const puppeteer = require('puppeteer');
const fetch = require('node-fetch');

const TELEGRAM_TOKEN = "8289231832:AAEWX7LWXCgvHNvOgAb3GxdSFdmP6H-LHdE";
const CHAT_ID = "-4952171774";

let lastId = "";

async function check() {
  try {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox']
    });

    const page = await browser.newPage();

    // เข้าเว็บ
    await page.goto('http://amssplus.singprimary.go.th/index.php', {
      waitUntil: 'networkidle2'
    });

    // login
    await page.type('input[name="username"]', '1179900019544');
    await page.type('input[name="password"]', '1179900019544');

    await Promise.all([
      page.click('input[type="submit"]'),
      page.waitForNavigation({ waitUntil: 'networkidle2' })
    ]);

    // ไปหน้าหนังสือ
    await page.goto('http://amssplus.singprimary.go.th/index.php?option=book&task=main/receive&saraban_index=19');

    const html = await page.content();

    // ดึงเลขล่าสุด
    const match = html.match(/<td align="center">(\\d+)<\\/td>/);

    if (match) {
      const id = match[1];

      if (id !== lastId) {
        lastId = id;

        await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: CHAT_ID,
            text: `📢 มีหนังสือเข้าใหม่\nเลขที่: ${id}`
          })
        });
      }
    }

    await browser.close();

  } catch (err) {
    console.log(err);
  }
}

// 🔁 เช็คทุก 5 นาที
setInterval(check, 5 * 60 * 1000);
