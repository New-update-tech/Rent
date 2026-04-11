import app from "./app.js";
import dotenv from "dotenv";
dotenv.config({ path: "backend/config/config.env" });
const port = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "My rent app is running",
  });
});
app.listen(port, () => {
  console.log(`Hi! server running on http://localhost:${port}`);
});
