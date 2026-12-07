import axios from 'axios'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, TOKEN_KEY } from '../../api/axios'
import type {
  User,
  UserLogin,
  UserLoginResponse,
  UserSignUp,
  UserUpdate,
} from '../../types/User'
import { UserContext } from './UserContext'

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const navigate = useNavigate()

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(TOKEN_KEY)
    navigate('/')
  }, [setUser, navigate])

  const getMe = useCallback(async () => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      logout()
      return
    }

    try {
      setLoading(true)
      const { data } = await api.get<User>('/user/me')
      setUser(data)
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        logout()
      } else {
        console.log('Failed to get current user:', error)
      }
    } finally {
      setLoading(false)
    }
  }, [logout, setLoading, setUser])

  const login = async (userLogin: UserLogin) => {
    setLoading(true)
    try {
      const { data } = await api.post<UserLoginResponse>(
        '/auth/token',
        new URLSearchParams({
          username: userLogin.username,
          password: userLogin.password,
        })
      )
      localStorage.setItem(TOKEN_KEY, data.access_token)
      await getMe()
    } catch (e) {
      console.log('Error logging in:', e)
    } finally {
      setLoading(false)
    }
  }

  const signup = async (userSignUp: UserSignUp) => {
    setLoading(true)
    try {
      const { data: signup_data } = await api.post<User>('auth/register', {
        username: userSignUp.username,
        name: userSignUp.name,
        password: userSignUp.password,
      })
      await login({
        username: signup_data.username,
        password: userSignUp.password,
      })
      const user_data = await updateMe({
        name: userSignUp.name,
        height: userSignUp.height,
        weight: userSignUp.weight,
        age: userSignUp.age,
        sex: userSignUp.sex,
      })
      setUser(user_data)
    } finally {
      setLoading(false)
    }
  }

  const updateMe = async (updateUser: UserUpdate): Promise<User> => {
    const { data } = await api.patch<User>('user/me', updateUser)
    console.log(data)
    setUser(data)
    return data
  }

  useEffect(() => {
    void (async () => {
      try {
        if (localStorage.getItem(TOKEN_KEY)) {
          await getMe()
        }
      } catch (error) {
        console.error('Failed to restore session:', error)
      } finally {
        setLoading(false)
      }
    })()
  }, [getMe])

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        getMe,
        login,
        signup,
        updateMe: updateMe,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}
