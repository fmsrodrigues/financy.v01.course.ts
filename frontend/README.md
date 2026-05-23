# Financy Frontend

The Financy Frontend is a modern React application providing a clean, intuitive, and responsive interface for personal financial management.

## Tech Stack

- **Framework:** React + Vite
- **Data Fetching:** Apollo Client (GraphQL)
- **Styling:** Tailwind CSS + shadcn/ui
- **Icons:** Lucide Icons
- **State Management:** Zustand
- **Forms:** React Hook Form + Zod
- **Routing:** React Router

## Setup Instructions

1.  **Install Dependencies:**
    ```bash
    pnpm install
    ```

2.  **Environment Variables:**
    Create a `.env` file based on `.env.example`:
    ```env
    VITE_BACKEND_URL="http://localhost:4000/graphql"
    ```

3.  **Run in Development:**
    ```bash
    pnpm dev
    ```
    The application will be available at `http://localhost:5173`.

## Key Features & UI Logic

- **Smart Pagination:** The transactions table uses a sliding window pagination (showing max 5 buttons) for large datasets.
- **Silent Refresh:** The application implements a sophisticated Apollo Link that catches `TOKEN_EXPIRED` errors, automatically refreshes the session, and retries the failed request.
- **Consistent Visuals:** Categories icons and colors are propagated throughout the app, including the Dashboard sidebar and Transaction lists.
- **Data Synchronization:** Uses a `cache-and-network` policy and strategic `refetchQueries` to ensure the UI is always up-to-date after any modification.

## Available Scripts

- **`pnpm build`**: Builds the production-ready application.
- **`pnpm lint`**: Runs ESLint to check for code quality issues.
- **`pnpm preview`**: Serves the production build locally.
