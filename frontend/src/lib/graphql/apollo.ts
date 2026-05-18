import { ApolloClient, InMemoryCache, createHttpLink, from } from "@apollo/client"
import { onError } from "@apollo/client/link/error"
import { useAuthStore } from "@/stores/auth"
import { setContext } from "@apollo/client/link/context"

const httpLink = createHttpLink({
  uri: import.meta.env.VITE_BACKEND_URL,
})

const authLink = setContext((_, { headers }) => {
  const raw = localStorage.getItem("financy:auth")
  const token = raw ? JSON.parse(raw).token : undefined
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  }
})

const errorLink = onError(({ graphQLErrors, networkError, operation }) => {
  if (graphQLErrors) {
    graphQLErrors.forEach((error) => {
      console.error("[GraphQL error]", {
        message: error.message,
        locations: error.locations,
        path: error.path,
        operation: operation.operationName,
      })
      if (error.message === "User not authenticated" || error.message === "Invalid token") {
        useAuthStore.getState().logout()
      }
    })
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
