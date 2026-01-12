import dotenv from "dotenv";
dotenv.config({ path: ".env" });
import app from "./app";
import { connectDB } from "./lib/prisma";

connectDB();

app.listen(process.env.PORT, () => {
  console.log("http://localhost:" + process.env.PORT);
});



