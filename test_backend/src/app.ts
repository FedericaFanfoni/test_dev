import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { corsConfig } from "./lib/cors";
import router from "./routes";

const app = express();

app.use(cors(corsConfig()));
app.use(express.json());
app.use(cookieParser());
app.use("/api", router);

export default app;