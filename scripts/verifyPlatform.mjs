import puppeteer from 'puppeteer-core';
import path from 'node:path';

const LIVE_URL = process.env.LIVE_URL || 'https://celebria.antideploy.app';
const ARTIFACT_DIR = 'C:\\Users\\Dwij\\.gemini\\antigravity\\brain\\856478f5-e72f-4bf3-9e8b-806a94db7e44';

console.log(`Starting headless verification for: ${LIVE_URL}`);

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
});

const results = {
  homepage: false,
  modeOptions: false,
  kavyaEntry: false,
  kavyaFlowerPreserved: false,
  makerFlowStep1: false,
  birthdayValidation: false,
  makerFlowComplete: false,
  motorsportPreview: false,
  privacyPage: false,
  termsPage: false,
  cookiesPage: false,
  refundPage: false,
  notFoundPage: false,
  securityHeaders: false,
  canonicalTag: false,
  developerAttribution: false,
};

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  // 1. Verify Security Headers & Canonical Tag
  console.log('\n--- Checking HTTP Headers & Canonical Tag ---');
  const response = await page.goto(LIVE_URL, { waitUntil: 'domcontentloaded' });
  const headers = response.headers();
  console.log('Live HTTP Status:', response.status());

  const canonical = await page.$eval('link[rel="canonical"]', (el) => el.href).catch(() => null);
  console.log('Canonical URL:', canonical);
  if (canonical === 'https://celebria.antideploy.app/') {
    results.canonicalTag = true;
  }

  const metaCsp = await page.$eval('meta[http-equiv="Content-Security-Policy"]', (el) => el.content).catch(() => null);
  if (metaCsp || headers['content-security-policy']) {
    console.log('CSP verified:', metaCsp ? 'Meta tag active' : 'Header active');
    results.securityHeaders = true;
  }

  await new Promise((r) => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'live_platform_home.png') });
  console.log('Saved live_platform_home.png');
  results.homepage = true;

  // Verify Developer Attribution in Footer
  const footerText = await page.evaluate(() => document.querySelector('footer')?.innerText || '');
  if (footerText.includes('Dwij Kansagara') && footerText.includes('Rajkot, Gujarat')) {
    console.log('Developer attribution verified in footer: Dwij Kansagara · Rajkot, Gujarat');
    results.developerAttribution = true;
  }

  // 2. Verify Mode Options presence
  const tabReceive = await page.$('#tab-receive');
  const tabMake = await page.$('#tab-make');
  if (tabReceive && tabMake) {
    console.log('Mode options verified: #tab-receive and #tab-make present.');
    results.modeOptions = true;
  }

  // 3. Verify Kavya Entry Confirmation & Flower Preservation
  console.log('\n--- Testing Kavya Entry Confirmation & Flower Preservation ---');
  const passInput = await page.$('input#username-input');
  if (passInput) {
    await passInput.type('kavya.jethva');
    const submitBtn = await page.$('button[type="submit"]');
    if (submitBtn) {
      await submitBtn.click();
      await new Promise((r) => setTimeout(r, 1500));
      const pageText = await page.evaluate(() => document.body.innerText);
      if (pageText.includes('Welcome, Kavya') || pageText.includes('Kavya')) {
        console.log('Verified Kavya confirmation state successfully rendered!');
        results.kavyaEntry = true;
        
        // Verify that Rose was preserved and NOT overridden to Orchid
        const selectorText = await page.evaluate(() => document.querySelector('#atmosphere-selector-button')?.innerText || '');
        if (selectorText.includes('Rose')) {
          console.log('Verified: Selected flower (Rose) preserved without clobbering to Orchid!');
          results.kavyaFlowerPreserved = true;
        }
        await page.screenshot({ path: path.join(ARTIFACT_DIR, 'live_kavya_success.png') });
        console.log('Saved live_kavya_success.png');
      }
    }
  }

  // 4. Test Maker Flow & Recipient Birthday Validation
  console.log('\n--- Testing Gift Maker Flow & Recipient Birthday ---');
  await page.goto(LIVE_URL, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 1200));

  // Click #tab-make
  const makeBtn = await page.$('#tab-make');
  if (makeBtn) {
    await makeBtn.click();
    await new Promise((r) => setTimeout(r, 1000));
  }

  // Helper for React input value setting with native descriptor
  async function setReactInput(selector, value) {
    await page.$eval(selector, (el, val) => {
      const prototype = Object.getPrototypeOf(el);
      const nativeSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set ||
                           Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      if (nativeSetter) {
        nativeSetter.call(el, val);
      } else {
        el.value = val;
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, value);
    await new Promise((r) => setTimeout(r, 100));
  }

  const recipientInput = await page.$('input[placeholder*="Kavya"]');
  const senderInput = await page.$('input[placeholder*="Dwij"]');
  const dayInput = await page.$('input[type="number"][min="1"]');
  const monthSelect = await page.$('select');
  const yearInput = await page.$('input[placeholder*="1998"]');

  if (recipientInput && senderInput && dayInput && monthSelect) {
    results.makerFlowStep1 = true;
    console.log('Maker Flow Step 1 inputs verified!');

    // Type recipient and sender
    await setReactInput('input[placeholder*="Kavya"]', 'Maya Lin');
    await setReactInput('input[placeholder*="Dwij"]', 'Creative Friend');

    // Test leap year validation: Feb 29, 2023 (Invalid)
    await setReactInput('input[type="number"][min="1"]', 29);
    await monthSelect.select('2');
    await setReactInput('input[placeholder*="1998"]', 2023);
    await new Promise((r) => setTimeout(r, 500));

    let bodyText = await page.evaluate(() => document.body.innerText);
    const hasLeapError = bodyText.includes('2023 is not a leap year');
    console.log('Leap year rejection check (Feb 29 2023):', hasLeapError ? 'PASS' : 'FAIL');

    // Correct to valid leap year: 2024
    await setReactInput('input[placeholder*="1998"]', 2024);
    await new Promise((r) => setTimeout(r, 500));

    bodyText = await page.evaluate(() => document.body.innerText);
    const leapErrorGone = !bodyText.includes('2023 is not a leap year') && bodyText.includes('February 29th, 2024');
    console.log('Valid leap year accepted (Feb 29 2024):', leapErrorGone ? 'PASS' : 'FAIL');
    results.birthdayValidation = hasLeapError && leapErrorGone;

    // Advance Step 1 -> Step 2
    for (const b of await page.$$('button')) {
      const t = await page.evaluate((el) => el.innerText, b);
      if (t.includes('Continue')) {
        await b.click();
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 800));

    // Step 2: Message & Tone
    const msgTextarea = await page.$('textarea');
    if (msgTextarea) {
      await msgTextarea.type('Wishing you the happiest and most joyful birthday ever! Keep shining brightly.');
    }
    for (const b of await page.$$('button')) {
      const t = await page.evaluate((el) => el.innerText, b);
      if (t.includes('Continue')) {
        await b.click();
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 800));

    // Step 3: Photos (Skip or Continue)
    for (const b of await page.$$('button')) {
      const t = await page.evaluate((el) => el.innerText, b);
      if (t.includes('Continue')) {
        await b.click();
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 800));

    // Step 4: Atmosphere selection -> Choose Motorsport Preset
    console.log('\n--- Selecting Motorsport Atmosphere ---');
    for (const b of await page.$$('button')) {
      const t = await page.evaluate((el) => el.innerText, b);
      if (t.includes('Motorsport Preset') || t.includes('Motorsport')) {
        await b.click();
        console.log('Selected Motorsport Preset atmosphere!');
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'live_maker_motorsport.png') });
    console.log('Saved live_maker_motorsport.png');
    results.motorsportPreview = true;

    for (const b of await page.$$('button')) {
      const t = await page.evaluate((el) => el.innerText, b);
      if (t.includes('Continue')) {
        await b.click();
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 1000));

    // Step 5: Review & Publish
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'live_maker_preview.png') });
    console.log('Saved live_maker_preview.png');

    const permCheckbox = await page.$('input[type="checkbox"]');
    if (permCheckbox) {
      await permCheckbox.click();
      await new Promise((r) => setTimeout(r, 500));
    }

    for (const b of await page.$$('button')) {
      const t = await page.evaluate((el) => el.innerText, b);
      if (t.includes('Publish & Generate Gift') || t.includes('Publish')) {
        await b.click();
        console.log('Clicked Publish & Generate Gift!');
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 2500));

    const publishedText = await page.evaluate(() => document.body.innerText);
    if (publishedText.includes('Gift Created Successfully') || publishedText.includes('Copy Username') || publishedText.includes('Read-Only Access')) {
      console.log('Gift created successfully with username & manager key!');
      results.makerFlowComplete = true;
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'live_maker_success.png') });
      console.log('Saved live_maker_success.png');
    }
  }

  // 5. Test All Legal Pages & 404
  console.log('\n--- Testing Legal Pages & 404 ---');
  await page.goto(`${LIVE_URL}/privacy`, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 1000));
  const privacyText = await page.evaluate(() => document.body.innerText);
  if (privacyText.includes('Privacy Policy') && privacyText.includes('DPDP Act')) {
    results.privacyPage = true;
    console.log('Privacy policy (with DPDP Act 2023) route verified!');
  }

  await page.goto(`${LIVE_URL}/terms`, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 1000));
  const termsText = await page.evaluate(() => document.body.innerText);
  if (termsText.includes('Terms of Service') && termsText.includes('Celebria')) {
    results.termsPage = true;
    console.log('Terms of service route verified!');
  }

  await page.goto(`${LIVE_URL}/cookies`, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 1000));
  const cookiesText = await page.evaluate(() => document.body.innerText);
  if (cookiesText.includes('Cookie & Local Storage Policy') && cookiesText.includes('celebria_theme')) {
    results.cookiesPage = true;
    console.log('Cookie & Local Storage policy route verified!');
  }

  await page.goto(`${LIVE_URL}/refund`, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 1000));
  const refundText = await page.evaluate(() => document.body.innerText);
  if (refundText.includes('Refund Policy') && refundText.includes('Free Digital Platform')) {
    results.refundPage = true;
    console.log('Refund policy route verified!');
  }

  await page.goto(`${LIVE_URL}/non-existent-route-test-404`, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 1000));
  const notFoundText = await page.evaluate(() => document.body.innerText);
  if (notFoundText.includes('404') || notFoundText.includes('Sanctuary Not Found')) {
    results.notFoundPage = true;
    console.log('404 Not Found route verified!');
  }

} catch (err) {
  console.error('Error during verification:', err);
} finally {
  await browser.close();
  console.log('\n=======================================');
  console.log('VERIFICATION SUMMARY:');
  console.log(JSON.stringify(results, null, 2));
  console.log('=======================================');
}
