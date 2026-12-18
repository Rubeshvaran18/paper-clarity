import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:4173";
const mobile = process.env.MOBILE_TEST === "1";

const options = new chrome.Options().addArguments("--headless=new", "--disable-gpu", "--no-sandbox");
if (mobile) {
  options.setMobileEmulation({
    deviceMetrics: { width: 390, height: 844, pixelRatio: 3 },
  });
}

const driver = await new Builder()
  .forBrowser("chrome")
  .setChromeOptions(options)
  .build();

try {
  await driver.get(`${baseUrl}/login`);
  await driver.wait(until.elementLocated(By.css("body")), 15000);

  const body = await driver.findElement(By.css("body")).getText();
  if (!body.trim()) throw new Error("Login page rendered no visible content");

  if (mobile) {
    const width = await driver.executeScript("return window.innerWidth");
    if (width > 430) throw new Error(`Mobile viewport was not applied: ${width}px`);
  }
} finally {
  await driver.quit();
}
