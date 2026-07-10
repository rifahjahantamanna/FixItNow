import express from "express";
import cors from "cors";
import { success } from "./utils/ApiResponse";
import { errorHandler } from "./middlewares/errorHandler";
import { notFound } from "./middlewares/notFound";
import authRoutes from "./modules/auth/auth.routes";
import serviceRoutes from "./modules/service/service.routes";
import bookingRoutes from "./modules/booking/booking.routes";
import technicianRoutes from "./modules/technician/technician.routes";
import paymentRoutes from "./modules/payment/payment.routes";
import reviewRoutes from "./modules/review/review.routes";
import adminRoutes from "./modules/admin/admin.routes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) => {
  success(res, { status: "ok" }, "Server is healthy");
});

app.use("/api/auth", authRoutes);
app.use("/api", serviceRoutes); // exposes /api/services, /api/technicians, /api/categories
app.use("/api/bookings", bookingRoutes);
app.use("/api/technician", technicianRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);


app.use(notFound);
app.use(errorHandler);

export default app;