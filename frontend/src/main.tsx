import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { ApolloProvider } from "@apollo/client/react"
import App from "@/App"
import { apolloClient } from "@/lib/graphql/apollo"
import "@/index.css"
import { AuthBootstrap } from "@/components/AuthBootstrap"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ApolloProvider client={apolloClient}>
      <BrowserRouter>
        <AuthBootstrap />
        <App />
      </BrowserRouter>
    </ApolloProvider>
  </StrictMode>
)
