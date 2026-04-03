require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const startWinnerSelectionJob = require("./jobs/selectDailyWinnerJob");

const PORT = process.env.PORT || 3000;

(async () => {
  await connectDB();

  startWinnerSelectionJob();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
})();