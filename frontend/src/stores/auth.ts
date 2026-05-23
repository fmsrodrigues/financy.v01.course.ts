import { create } from "zustand"
import { persist } from "zustand/middleware"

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

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: undefined,
      refreshToken: undefined,
      user: undefined,
      isAuthenticated: false,
      setAuth: ({ token, refreshToken, user }) => {
        set({ token, refreshToken, user, isAuthenticated: true })
      },
      setTokens: ({ token, refreshToken }) => {
        set({ token, refreshToken, isAuthenticated: Boolean(refreshToken) })
      },
      logout: () => {
        set({ token: undefined, refreshToken: undefined, user: undefined, isAuthenticated: false })
      },
    }),
    {
      name: STORAGE_KEY,
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Sync isAuthenticated with refreshToken presence
          state.isAuthenticated = Boolean(state.refreshToken)
        }
      },
    }
  )
)

