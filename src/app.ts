import express from "express";
import cors from "cors";
import { success } from "./utils/ApiResponse";
import { errorHandler } from "./middlewares/errorHandler";
import { notFound } from "./middlewares/notFound";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  success(res, { status: "ok" }, "Server is healthy");
});

// all your future feature routes go here, e.g.:
// app.use("/api/auth", authRoutes);

app.use(notFound);       // must come AFTER all real routes
app.use(errorHandler);   // must come LAST of all

export default app;