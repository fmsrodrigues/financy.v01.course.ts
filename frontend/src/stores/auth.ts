import { create } from "zustand"

type User = {
  id: string
  name: string
  email: string
}

type AuthState = {
  token?: string
  refreshToken?: string
  user?: User
  isAuthenticated: boolean
  setAuth: (payload: { token: string; refreshToken: string; user: User }) => void
  setTokens: (payload: { token: string; refreshToken: string }) => void
  logout: () => void
}

const STORAGE_KEY = "financy:auth"

const loadAuth = () => {
  if (typeof window === "undefined") return undefined
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return undefined
  try {
    return JSON.parse(raw) as { token: string; refreshToken: string; user: User }
  } catch {
    return undefined
  }
}

export const useAuthStore = create<AuthState>((set, get) => {
  const cached = loadAuth()

  return {
    token: cached?.token,
    refreshToken: cached?.refreshToken,
    user: cached?.user,
    isAuthenticated: Boolean(cached?.refreshToken), // Authenticated if refresh token exists
    setAuth: ({ token, refreshToken, user }) => {
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, refreshToken, user }))
      }
      set({ token, refreshToken, user, isAuthenticated: true })
    },
    setTokens: ({ token, refreshToken }) => {
      const user = get().user // Use current state instead of reading from disk
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, refreshToken, user }))
      }
      set({ token, refreshToken, user, isAuthenticated: Boolean(refreshToken) })
    },
    logout: () => {
      if (typeof window !== "undefined") {
        localStorage.removeItem(STORAGE_KEY)
      }
      set({ token: undefined, refreshToken: undefined, user: undefined, isAuthenticated: false })
    },
  }
})
