export const USER_SEX_VALUES = ['male', 'female', 'other'] as const
export type UserSex = (typeof USER_SEX_VALUES)[number]

export interface UserLogin {
  username: string
  password: string
}

export interface UserLoginResponse {
  access_token: string
  token_type: string
  expires_in: number
}

export interface UserSignUp extends UserLogin {
  name: string
  height: number | null
  weight: number | null
  sex: UserSex | null
  age: number | null
}

export interface User extends Omit<UserSignUp, 'password'> {
  id: number
  can_login: boolean
  is_active: boolean
  is_staff: boolean
}

export interface UserUpdate extends Partial<Omit<User, 'id' | 'can_login'>> {}
