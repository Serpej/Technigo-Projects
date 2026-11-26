import { User } from "../models/User";
import type { SignUpResponse, LoginResponse, RefreshResponse } from "../types/responses";
import express, { Request, Response } from "express";
import bcrypt from "bcrypt";
import { authenticateUser } from "../middleware/authenticateUser";
import { requestUnauthorized, serverError, badRequest} from "../utils/responses";
import { issueTokens } from "../helperFunctions/issueTokens";
import { createAccessToken, createRefreshToken, hashToken } from "../utils/tokens";
import { 
  getRefreshTokenCookie, 
  setRefreshTokenCookie,
  clearRefreshTokenCookie
} from "../utils/cookies";

export const userRouter = express.Router();

userRouter
  .post("/", async (req: Request, res: Response<SignUpResponse>) => {
    try {
      const { name, email, password } = req.body;

      if(name.length < 2) {
        badRequest(res,"Name is too short. Minimum 2 characters");
        return;
      }

      if(await User.findOne({ name })) {
        badRequest(res, "An account with that information already exists.");
        return;
      }

      if(await User.findOne({ email })) {
        badRequest(res, "An account with that information already exists.");
        return;
      }

      const emailRegex = /^[a-z0-9+.-]+@[a-z0-9.]+\.[a-z]+$/i;
      if(!emailRegex.test(email)){
        badRequest(res, "An account with that information already exists.");
        return;
      }

      if(password.length < 5) {
        badRequest(res,"Password is too short. Minimum 5 characters");
        return;
      }

      const salt = await bcrypt.genSalt();
      const user = new User({
        name: name, 
        email: email, 
        password: await bcrypt.hash(password, salt),
      });

      const userTokens = issueTokens(user);

      await user.save();

      setRefreshTokenCookie(res, userTokens.refreshToken);

      res.status(201).json({
        success: true,
        message: "User created",
        name: name,
        email: email,
        id: user._id,
        accessToken: userTokens.accessToken,
      });
      
    } catch (error) {
      serverError(res, "Could not create user.", error);
    }
  })
  .post("/login", async (req: Request, res: Response<LoginResponse>) => {
    const { email, password } = req.body

    try {
      const user = await User.findOne({ email });

      if(!user) {
      requestUnauthorized(res, "Invalid credentials.");
        return
      }

      const passwordMatch = await bcrypt.compare(password, user.password);

      if(!passwordMatch) {
        requestUnauthorized(res, "Invalid credentials.");
        return
      }
      
      const userTokens = issueTokens(user);

      await user.save();

      setRefreshTokenCookie(res, userTokens.refreshToken);

      res.status(200).json({
        success: true,
        message: "User logged in",
        name: user.name,
        email: user.email,
        id: user._id,
        accessToken: userTokens.accessToken,
      });

    } catch (error) {
      serverError(res, "Server error.", error)
    }
  })
  .post("/refresh", async (req:Request, res:Response<RefreshResponse>) => {

    try {

      const oldRefreshToken  = getRefreshTokenCookie(req);

      if (typeof oldRefreshToken !== "string" || oldRefreshToken.length === 0) {
        clearRefreshTokenCookie(res);
        requestUnauthorized(res, "Invalid refresh token.");
        return;
      }

      const now = new Date();
      const hashedOldToken = hashToken(oldRefreshToken);

      const newRefreshToken = createRefreshToken();

      const hashedNewRefreshToken = hashToken(newRefreshToken.token);
      
      const user = await User.findOneAndUpdate(
        { 
          refreshToken: hashedOldToken, 
          refreshTokenExpiresAt: { $gt: now },
        },
        {
          $set: {
            refreshToken: hashedNewRefreshToken,
            refreshTokenExpiresAt: newRefreshToken.expiresAt,
          },
        }
      );

      if(!user) {
        clearRefreshTokenCookie(res);
        requestUnauthorized(res, "Invalid refresh token.");
        return;
      }

      const accessToken = createAccessToken(user._id.toString());

      setRefreshTokenCookie(res, newRefreshToken.token);

      res.status(200).json({
          success: true,
          message: "Tokens refreshed.",
          name: user.name,
          email: user.email,
          id: user._id,
          accessToken: accessToken,
      });

    } catch (error) {
      serverError(res, "Server error.", error);
    }

  })
  .post("/logout", async (req:Request, res:Response) => {

    clearRefreshTokenCookie(res);

    try {

      const refreshToken  = getRefreshTokenCookie(req);

      if (typeof refreshToken !== "string" || refreshToken.length === 0) {
        return res.sendStatus(204);
      }

      const hashedToken = hashToken(refreshToken);
      
      await User.updateOne(
          { refreshToken: hashedToken }, 
          { $unset: { refreshToken: "", refreshTokenExpiresAt: "" } }
      );

      return res.sendStatus(204);

    } catch (error) {
      serverError(res, "Server error.", error);
    }
  })
  .patch("/:id", authenticateUser)
  .patch("/:id", async (req:Request, res:Response) => {

    if (!req.user) {
      requestUnauthorized(res, "Update failed.");
      return
    }

    try {
      const oldPassword = req.body.oldPassword;
      const newPassword = req.body.newPassword;

      if(!await bcrypt.compare(oldPassword, req.user.password)) {
        requestUnauthorized(res, "Update failed.");
        return
      }

      const hashedNewPassword = await bcrypt.hash(newPassword, 10);

      await User.findByIdAndUpdate(req.user._id, { 
        $set: {password: hashedNewPassword },
        $unset: { refreshToken: "", refreshTokenExpiresAt: "" },
      });
      
      res.status(200).json({
        message: "Password updated successfully."
      })

    } catch (error) {
      serverError(res, "Server error.", error);
    }

    
  })
  .get("/:userName", authenticateUser)
  .get("/:userName", async (req: Request, res: Response) => {
    
    if (!req.user) {

      requestUnauthorized(res, "Update failed.");

      return
    };

    try {

      const userName = req.params.userName;

      if(typeof userName !== "string") {
        return badRequest(res, "Search failed.");
      };      

      const foundUsers = await User.find({ name: userName }).lean();

      if(foundUsers.length === 0) {
        res.status(200).json({
          found: false,
          message: "No matching users found."
        })
        return
      };

      const filteredFoundUsers = foundUsers.map((user) => {
        const { password, refreshToken, refreshTokenExpiresAt, email, __v, ...safeUser } = user;
        return safeUser
      }); 

      res.status(200).json({
        found: true,
        message: `${foundUsers.length} users found.`,
        users: filteredFoundUsers
      });

    } catch (error) {
      serverError(res, "Server error.", error);
    }

  });


