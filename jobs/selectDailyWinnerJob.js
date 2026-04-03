const cron = require("node-cron");
const { getTomorrowDateOnly } = require("../utils/date");
const { activateWinnerForDate } = require("../services/winnerService");

const startWinnerSelectionJob = () => {
  cron.schedule("0 0 * * *", async () => {
    try {
      console.log("[CRON] Running winner selection job...");

      const tomorrow = getTomorrowDateOnly();
      const result = await activateWinnerForDate(tomorrow);

      console.log("[CRON] Winner selection result:", result);
    } catch (error) {
      console.error("[CRON] Winner selection failed:", error.message);
    }
  });
};

module.exports = startWinnerSelectionJob;