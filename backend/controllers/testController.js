import { generateMonthlyRent } from "../services/rentGeneratorService.js";
import { runOverdueChecker } from "../services/overdueService.js";

export const runRentGenerator = async (req, res) => {
  await generateMonthlyRent();

  res.json({
    success: true,
    message: "Rent Generator Executed Successfully",
  });
};

export const runOverdue = async (req, res) => {
  await runOverdueChecker();

  res.json({
    success: true,
    message: "Overdue Checker Executed Successfully",
  });
};
