import { useEffect } from "react"
import { useMutation } from "@apollo/client/react"
import { REFRESH_MUTATION } from "@/lib/graphql/queries"
import { useAuthStore } from "@/stores/auth"

import { apolloClient } from "@/lib/graphql/apollo"

export function AuthBootstrap() {
  const { token, refreshToken, setTokens, logout } = useAuthStore()
  const [refresh] = useMutation(REFRESH_MUTATION)

  useEffect(() => {
    const run = async () => {
      if (!token && refreshToken) {
        try {
          const result = await refresh({
            variables: { data: { refreshToken } },
          })
          if (result.data?.refreshToken) {
            setTokens(result.data.refreshToken)
          }
        } catch {
          await apolloClient.clearStore()
          logout()
        }
      }
    }
    run()
  }, [token, refreshToken, refresh, setTokens, logout])

  return null
}
