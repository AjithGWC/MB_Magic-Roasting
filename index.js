const { chromium } = require("playwright");
const fs = require("fs");

const users = JSON.parse(fs.readFileSync("users.json"));
const results = [];

function formatDuration(ms) {
  return `${ms}ms`;
}

async function runTest(user) {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  let status = "Success";
  let errorMessage = "";
  const actionLogs = [];

  try {
    const startTime = Date.now();
    await page.setViewportSize({ width: 1600, height: 900 });
    actionLogs.push(`Set viewport to 1600x900 (${formatDuration(Date.now() - startTime)})`);

    let stepStart;

    // Step 1: Go to login page
    stepStart = Date.now();
    await page.goto("https://marrybrown.domo.com/auth/index?redirectUrl=%2F", { waitUntil: "networkidle" });
    actionLogs.push(`Navigated to login page (${formatDuration(Date.now() - stepStart)})`);

    // Step 2: Enter credentials
    stepStart = Date.now();
    await page.getByRole("textbox", { name: "Email" }).fill(user.email);
    actionLogs.push(`Filled email: ${user.email} (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await page.getByRole("textbox", { name: "Password" }).fill(user.password);
    actionLogs.push(`Filled password (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await page.getByRole("button", { name: "Sign In" }).click();
    actionLogs.push(`Clicked Sign In (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await page.waitForTimeout(10000);
    actionLogs.push(`Waited 10s after sign in (${formatDuration(Date.now() - stepStart)})`);

    // stepStart = Date.now();
    // await page.goto("https://marrybrown.domo.com/app-studio/1898840849/pages/296158079");
    // actionLogs.push(`🚀 Navigated to App Studio page (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await page.waitForTimeout(10000);
    actionLogs.push(`Waited 10s after page load (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await page.getByRole("button", { name: "e-Scheduling" }).click();
    actionLogs.push(`Clicked 'e-Scheduling' (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await page.waitForTimeout(10000);
    actionLogs.push(`Waited 10s after clicking e-Scheduling (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    const iframe = await page.locator('iframe[title="Marrybrown App"]').contentFrame();
    actionLogs.push(`Located iframe (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await iframe.locator(".css-hlgwow").click();
    actionLogs.push(`Clicked selector dropdown (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await iframe.locator("#react-select-2-input").fill(user.outlet);
    actionLogs.push(`Typed 'park' in dropdown (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await iframe.getByRole("option", { name: user.outlet }).click();
    actionLogs.push(`Selected '${user.outlet}' (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await page.waitForTimeout(3000);
    actionLogs.push(`Waited 3s after selection (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await page.locator('iframe[title="Marrybrown App"]').contentFrame().getByRole('button', { name: 'Magic Rostering' }).click();
    actionLogs.push(`Clicked 'Magic Rostering' (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await page.locator('iframe[title="Marrybrown App"]').contentFrame().getByRole('button', { name: 'Confirm' }).click();
    actionLogs.push(`Clicked 'Confirm' (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await page.waitForTimeout(5000);
    actionLogs.push(`Waited 5s after selection (${formatDuration(Date.now() - stepStart)})`);

    stepStart = Date.now();
    await page.locator('iframe[title="Marrybrown App"]').contentFrame().getByRole('button', { name: 'Cancel' }).click();
    actionLogs.push(`Clicked 'Cancel' (${formatDuration(Date.now() - stepStart)})`);
    
  } catch (err) {
    status = "Error";
    errorMessage = err.message;
    actionLogs.push(`❌ Error: ${err.message}`);
  } finally {
    results.push({
      email: user.email,
      status,
      errorMessage,
      actions: actionLogs.join(" | "),
    });

    // Optionally close the browser
    // await browser.close();
  }
}

(async () => {
  const limitedUsers = users.slice(0, 100);

  await Promise.all(limitedUsers.map((user) => runTest(user)));

  // Save final CSV report
  const csv = [
    "Email,Status,ErrorMessage,Actions",
    ...results.map((r) =>
      `"${r.email}","${r.status}","${r.errorMessage.replace(/"/g, "'")}","${r.actions.replace(/"/g, "'")}"`
    ),
  ].join("\n");

  fs.writeFileSync("logs.csv", csv, "utf-8");
  console.log("✅ Test complete. Report saved to logs.csv");
})();