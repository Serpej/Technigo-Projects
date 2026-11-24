import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { userRouter } from "./routes/userRoutes";
import { cardRouter } from "./routes/cardRoutes";
import { binderRouter } from "./routes/binderRoutes";

export const app = express();

const frontendUrl = process.env.FRONTEND_URL;

if (!frontendUrl) {
  throw new Error("FRONTEND_URL is not set");
}

app.use(cors({
    origin: frontendUrl,
    credentials: true,
  }));
app.use(express.json());
app.use(cookieParser());
app.use("/users", userRouter);
app.use("/cards", cardRouter);
app.use("/binders", binderRouter);

app.get("/", (req, res) => {
  res.status(200).json({"message": "Root Path"});
});


