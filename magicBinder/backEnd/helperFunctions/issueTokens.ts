import { createAccessToken, createRefreshToken, hashToken } from "../utils/tokens";
import type { IUser } from "../models/User";
import type { HydratedDocument } from "mongoose";


export const issueTokens = (user: HydratedDocument<IUser>) => {
  const refreshToken = createRefreshToken();
  
  const hashedRefreshToken = hashToken(refreshToken.token);
  
  const accessToken = createAccessToken(user._id.toString());

  user.refreshToken = hashedRefreshToken;
  user.refreshTokenExpiresAt = refreshToken.expiresAt;
  
  return {
    refreshToken: refreshToken.token,
    accessToken: accessToken,
  };
  
  

}