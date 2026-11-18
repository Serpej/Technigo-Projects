import {Schema, model} from "mongoose"

export type IUser = {
  name: string,
  email: string,
  password: string,
  refreshToken?:string,
  refreshTokenExpiresAt?: Date,
};

const userSchema = new Schema<IUser> ({
  name: {
    type: String,
    unique: true,
    minLength: 2 
  },
  email: {
    type: String,
    unique: true
  },
  password: {
    type: String,
    required: true,
    minLength: 5
  },
  refreshToken: {
    type: String,
    select: false,
  },
  refreshTokenExpiresAt: {
    type: Date,
    select: false,
  }
});

export const User = model<IUser>("User", userSchema)