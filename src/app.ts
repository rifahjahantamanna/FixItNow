import express from "express";
import cors from "cors";
import { success } from "./utils/ApiResponse";
import { errorHandler } from "./middlewares/errorHandler";
import { notFound } from "./middlewares/notFound";
import authRoutes from "./modules/auth/auth.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  success(res, { status: "ok" }, "Server is healthy");
});

app.use("/api/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;