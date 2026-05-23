# Financy Backend

The Financy Backend is a high-performance GraphQL API built to power the Financy management system. It handles data persistence, business logic, and secure authentication.

## Tech Stack

- **Runtime:** Node.js
- **API:** GraphQL (Apollo Server + TypeGraphQL)
- **ORM:** Prisma
- **Database:** SQLite
- **Auth:** JWT (Access & Refresh Token Rotation)
- **Language:** TypeScript

## Setup Instructions

1.  **Install Dependencies:**
    ```bash
    pnpm install
    ```

2.  **Environment Variables:**
    Create a `.env` file based on `.env.example`:
    ```env
    DATABASE_URL="file:./dev.db"
    JWT_SECRET="your-secret"
    JWT_REFRESH_SECRET="your-refresh-secret"
    ```

3.  **Database Migration:**
    ```bash
    pnpm prisma migrate dev
    ```

4.  **Seed Data:**
    Populate the database with test users (`johndoe@test.com`, `janedoe@test.com`) and sample transactions:
    ```bash
    pnpm prisma db seed
    ```

5.  **Run in Development:**
    ```bash
    pnpm dev
    ```
    The server will be available at `http://localhost:4000/graphql`.

## API Structure

- **`AuthResolver`**: Handles registration, login, logout, and token refresh.
- **`CategoryResolver`**: Manages user-defined categories.
- **`TransactionResolver`**: Handles transaction logic with filtering and pagination.
- **`UserResolver`**: Manages user profile updates.

## Testing

The project includes unit and integration tests using Vitest:
```bash
pnpm test
```
