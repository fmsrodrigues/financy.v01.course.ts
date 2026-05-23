import { ApolloClient, InMemoryCache, createHttpLink, from, Observable } from "@apollo/client"
import { onError } from "@apollo/client/link/error"
import { useAuthStore } from "@/stores/auth"
import { setContext } from "@apollo/client/link/context"

const httpLink = createHttpLink({
  uri: import.meta.env.VITE_BACKEND_URL,
})

const authLink = setContext((_, { headers }) => {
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
  pendingRequests.map((callback) => callback(token))
  pendingRequests = []
}

const errorLink = onError(({ graphQLErrors, networkError, operation, forward }) => {
  if (graphQLErrors) {
    for (const error of graphQLErrors) {
      if (error.message === "User not authenticated" || error.message === "Invalid token" || error.message === "TOKEN_EXPIRED") {
        const { refreshToken, logout, setTokens } = useAuthStore.getState()

        if (!refreshToken) {
          apolloClient.clearStore().catch(console.error)
          logout()
          return
        }

        if (!isRefreshing) {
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
            .then((res) => res.json())
            .then((result) => {
              const data = result.data?.refreshToken
              if (data) {
                setTokens(data)
                resolvePendingRequests(data.token)
              } else {
                apolloClient.clearStore().catch(console.error)
                logout()
                resolvePendingRequests(null)
              }
            })
            .catch(() => {
              apolloClient.clearStore().catch(console.error)
              logout()
              resolvePendingRequests(null)
            })
            .finally(() => {
              isRefreshing = false
            })
        }

        return new Observable((observer) => {
          pendingRequests.push((token: string | null) => {
            if (token) {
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
