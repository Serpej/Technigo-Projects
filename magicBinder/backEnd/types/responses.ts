export type SignUpResponse = {
  success: boolean,
  message: string,
  name: string,
  email: string,
  id: object,
  accessToken: string,
  refreshToken: string,
}

export type LoginResponse = {
  success: boolean,
  message: string,
  name: string,
  email: string,
  id: object,
  accessToken: string,
  refreshToken: string,
}

export type GetUserResponse = {
  success: boolean,
  name: string,
  email: string,
  id: object,
  accessToken: string,
}

export type PostCardResponse = {
  success: boolean,
  message: string,
  name: string,
  id: string,
  _id: string
}
