import cookieParser from "cookie-parser";
import cors from "cors";
import express, { Application, Request, Response } from "express";
import expressSession from "express-session";
import morgan from "morgan";
import passport from "passport";
import "./../app/config/passport";
import config from "./config";
import globalErrorHandler from "./middlewares/globalErrorHandler";
import notFound from "./middlewares/notFound";
import router from "./routes";

import mongoose from "mongoose";

const app: Application = express();

const ALLOWED_ORIGINS = new Set([
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002",
  "http://localhost:3003",
  "http://localhost:3004",
  "https://milko-home-lime.vercel.app",
  "https://milkoecomtwo.vercel.app",
  "https://rong-maya-admin.vercel.app",
  "https://milkomart.com",
  "https://www.milkomart.com",
  "https://backend.milkomart.com",
  "https://admin.milkomart.com",
  "https://www.admin.milkomart.com",
  "https://milko2-admin.vercel.app",
  "https://milko-admin-panel-blond.vercel.app",
  "https://milko-home-one.vercel.app",
  "https://xpoimpo-website.vercel.app",
  "https://xpoimpo-admin.vercel.app",
  "https://xpoimpo.com",
  "https://www.xpoimpo.com",
]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        ALLOWED_ORIGINS.has(origin) ||
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin) ||
        /^https:\/\/([a-z0-9-]+\.)?xpoimpo\.com$/i.test(origin) ||
        /^http:\/\/localhost:\d+$/i.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
// Serverless DB Connection Middleware
let cachedDbConnection: mongoose.Connection | null = null;
app.use(async (req, res, next) => {
  if (process.env.VERCEL) {
    if (mongoose.connection.readyState === 1) {
      return next();
    }
    try {
      await mongoose.connect(config.database_url as string);
      console.log("MongoDB connected in middleware");
    } catch (err) {
      console.error("MongoDB Connection Error:", err);
    }
  }
  next();
});
app.use((req: Request, res: Response, next) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
});

app.use(
  expressSession({
    secret: config.EXPRESS_SESSION as string,
    resave: false,
    saveUninitialized: false,
  })
);
app.use(passport.initialize());
app.use(passport.session());

//parsers
app.use(express.json());
app.use(cookieParser());
app.set("trust proxy", 1);
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));


//app routes
app.use("/api/v1", router);

//root route
app.get("/", (req: Request, res: Response) => {
  res.send("MegaMart server boosted on....🔥🔥🚀");
});

// //global error handler
app.use(globalErrorHandler);

// //not found route
app.use(notFound);

export default app;