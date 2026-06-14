/* --- run-performance-test.js --- */
const puppeteer = require("puppeteer");
const fs = require("fs");

// --- Configuration ---
const csvPath = "./performance_results.csv";
const appUrl = "http://localhost:3000"; // Make sure your React app is running here
const numRuns = 20; // Number of times to run the test for data
// ---------------------

async function runTest() {
  if (!fs.existsSync(csvPath)) {
    fs.writeFileSync(csvPath, "run,device,fcp,lcp,cls,loadTime\n");
  }

  const browser = await puppeteer.launch();
  const devices = ["Desktop", "iPhone 12"]; // Add puppeteer.devices["iPhone 12"] for full emulation

  for (const deviceName of devices) {
    console.log(`Testing on device: ${deviceName}`);
    
    for (let i = 1; i <= numRuns; i++) {
      console.log(`  Starting run ${i}/${numRuns}...`);
      
      const page = await browser.newPage();
      
      if (deviceName === "Desktop") {
        await page.setViewport({ width: 1920, height: 1080 });
      } else {
        await page.emulate(puppeteer.devices[deviceName]);
      }

      const startTime = Date.now();
      await page.goto(appUrl, { waitUntil: "networkidle2" });
      const loadTime = Date.now() - startTime;

      // Get LCP, FCP, CLS
      const metrics = await page.evaluate(() => {
        return new Promise(resolve => {
          const vitals = { fcp: 0, lcp: 0, cls: 0 };
          
          new PerformanceObserver((list) => {
            list.getEntries().forEach(entry => {
              if (entry.entryType === 'largest-contentful-paint') {
                vitals.lcp = entry.startTime;
              }
              if (entry.entryType === 'paint' && entry.name === 'first-contentful-paint') {
                vitals.fcp = entry.startTime;
              }
              if (entry.entryType === 'layout-shift' && !entry.hadRecentInput) {
                vitals.cls += entry.value;
              }
            });
            // Resolve after a short delay to ensure all metrics are captured
            setTimeout(() => resolve(vitals), 500);
          }).observe({ entryTypes: ['largest-contentful-paint', 'paint', 'layout-shift'] });
        });
      });

      const csvLine = `${i},${deviceName},${metrics.fcp},${metrics.lcp},${metrics.cls},${loadTime}\n`;
      fs.appendFileSync(csvPath, csvLine);
      
      await page.close();
    }
  }

  await browser.close();
  console.log(`✅ Done! Results saved to ${csvPath}`);
}

runTest();