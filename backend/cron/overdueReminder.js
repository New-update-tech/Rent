import cron from "node-cron";
import { runOverdueChecker } from "../services/overdueService.js";
import { checkCommercialOverduePayments } from "../services/commercialReminderService.js";

cron.schedule("0 1 * * *", async () => {
  try {
    console.log("🔔 Starting daily overdue check...");

    await runOverdueChecker();
    console.log("✅ Residential overdue check completed.");

    await checkCommercialOverduePayments();
    console.log("✅ Commercial overdue check completed.");

    console.log("🎉 Daily overdue check finished.");
  } catch (error) {
    console.error("❌ Cron Job Error:", error);
  }
});
