const puppeteer = require('puppeteer');
const fs = require('fs');
const { execSync } = require('child_process'); // مكتبة لتنفيذ أوامر النظام تلقائياً 💻

// دالة برمجية تقوم بعمل الـ Push إلى جيتهاب تلقائياً
function pushToGitHub() {
  try {
    console.log('⏳ جاري رفع الملف تلقائياً إلى GitHub...');
    execSync('git add matches.json');
    execSync('git commit -m "تحديث تلقائي للمباريات"');
    execSync('git push origin main'); // تأكد إذا كان فرعك الرئيسي اسمه main أو master
    console.log('🚀 تم تحديث ملف matches.json على GitHub بنجاح!');
  } catch (error) {
    console.error('❌ فشل الرفع إلى GitHub:', error.message);
  }
}

(async () => {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  try {
    await page.goto('https://www.yalla-shoot.world/matches-today/', { waitUntil: 'networkidle2' });
    await page.waitForSelector('.AY_Match');

    const matchesData = await page.$$eval('.AY_Match', containers => {
      return containers.map(div => {
        return {
          'team1': div.querySelector('.TM1 .TM_Name')?.textContent.trim(),
          'team2': div.querySelector('.TM2 .TM_Name')?.textContent.trim(),
          'time': div.querySelector('.MT_Time')?.textContent.trim(),
          'status': div.querySelector('.MT_Stat')?.textContent.trim(),
          'tournament': div.querySelector('.TourName')?.textContent.trim()
        };
      });
    });

    // 1. حفظ الملف محلياً
    fs.writeFileSync('matches.json', JSON.stringify(matchesData, null, 2), 'utf-8');
    console.table(matchesData);

    // 2. استدعاء دالة الرفع التلقائي أونلاين 🌐
    pushToGitHub();

  } catch (error) {
    console.error('❌ حدث خطأ:', error.message);
  } finally {
    await browser.close();
  }
})();