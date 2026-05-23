import { ApolloClient, InMemoryCache, createHttpLink, from, Observable } from "@apollo/client"
import { onError } from "@apollo/client/link/error"
import { useAuthStore } from "@/stores/auth"
import { setContext } from "@apollo/client/link/context"

const httpLink = createHttpLink({
  uri: import.meta.env.VITE_BACKEND_URL,
})

const authLink = setContext((_, { headers }) => {
  if (headers?.authorization) {
    return { headers }
  }

  const { token } = useAuthStore.getState()
  return {
    headers: {
      ...headers,
      authorization: token ? "Bearer " + token : "",
    },
  }
})

let isRefreshing = false
let pendingRequests: any[] = []

const resolvePendingRequests = (token: string | null) => {
  pendingRequests.forEach((callback) => callback(token))
  pendingRequests = []
}

const errorLink = onError(({ graphQLErrors, networkError, operation, forward }: any) => {
  if (graphQLErrors) {
    for (const error of graphQLErrors) {
      console.log("[Apollo Error]", { message: error.message, operation: operation.operationName })

      if (error.message === "User not authenticated" || error.message === "Invalid token" || error.message === "TOKEN_EXPIRED") {
        const { refreshToken, logout, setTokens } = useAuthStore.getState()

        if (!refreshToken) {
          console.warn("[Auth] No refresh token available, logging out")
          apolloClient.clearStore().catch(console.error)
          logout()
          return
        }

        if (!isRefreshing) {
          console.log("[Auth] Initiating silent token refresh...")
          isRefreshing = true

          fetch(import.meta.env.VITE_BACKEND_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              query: `
                mutation RefreshToken($data: RefreshTokenInput!) {
                  refreshToken(data: $data) {
                    token
                    refreshToken
                  }
                }
              `,
              variables: { data: { refreshToken } },
            }),
          })
            .then(async (res) => {
              if (!res.ok) {
                const text = await res.text()
                throw new Error("Refresh network request failed: " + res.status + " " + text)
              }
              return res.json()
            })
            .then((result) => {
              const data = result.data?.refreshToken
              if (data) {
                console.log("[Auth] Refresh successful, updating tokens")
                setTokens(data)
                resolvePendingRequests(data.token)
              } else {
                console.error("[Auth] Refresh failed: GraphQL error", result.errors)
                apolloClient.clearStore().catch(console.error)
                logout()
                resolvePendingRequests(null)
              }
            })
            .catch((err) => {
              console.error("[Auth] Refresh fatal error:", err)
              apolloClient.clearStore().catch(console.error)
              logout()
              resolvePendingRequests(null)
            })
            .finally(() => {
              isRefreshing = false
            })
        }

        console.log("[Auth] Queuing request for retry:", operation.operationName)
        return new Observable((observer) => {
          pendingRequests.push((token: string | null) => {
            if (token) {
              console.log("[Auth] Retrying queued request:", operation.operationName)
              operation.setContext(({ headers = {} }: any) => ({
                headers: {
                  ...headers,
                  authorization: "Bearer " + token,
                },
              }))
              forward(operation).subscribe(observer)
            } else {
              observer.error(error)
            }
          })
        })
      }
    }
  }

  if (networkError) {
    console.error("[Network error]", {
      operation: operation.operationName,
      error: networkError,
    })
  }
})

export const apolloClient = new ApolloClient({
  link: from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
})
