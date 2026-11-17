import { NextFunction, Request, Response } from "express";
import { User } from "../models/User";
import { verifyAccessToken  } from "../utils/tokens";

const BEARER_PREFIX = "Bearer ";

const sendUnauthorized = (res: Response): void => {
  res.status(401).json({
    loggedOut: true,
    message: "Logged Out"
  });
};


export const authenticateUser = async (
  req: Request, 
  res: Response, 
  next: NextFunction
) => {

  const authHeader = req.get("Authorization");

  if (!authHeader?.startsWith(BEARER_PREFIX)) {
    sendUnauthorized(res);
    return;
  }

  const token = authHeader.slice(BEARER_PREFIX.length);

  let userId: string;

  try {
    userId = verifyAccessToken(token);
  } catch {
    sendUnauthorized(res);
    return;
  }

  const user = await User.findById(userId);

  if (!user) {
    sendUnauthorized(res);
    return;
  }

  req.user = user;
  next();
}