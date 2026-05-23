# Financy - Financial Management System

Financy is a comprehensive financial management application designed to help users track their income, expenses, and categories with ease. The project features a robust GraphQL backend and a modern React frontend aligned with professional design standards.

## Project Structure

This is a monorepo-style project divided into two main applications:

- **`./backend`**: Node.js GraphQL API using Apollo Server, TypeGraphQL, and Prisma with SQLite.
- **`./frontend`**: React application built with Vite, Apollo Client, Tailwind CSS, and Lucide Icons.

## Prerequisites

Before running the applications, ensure you have the following installed:

- **Node.js** (v20 or higher recommended)
- **pnpm** (recommended) or **npm**
- **SQLite** (included via Prisma)

## Getting Started

### 1. Backend Setup

Navigate to the backend folder and follow the instructions in [backend/README.md](./backend/README.md).

```bash
cd backend
pnpm install
pnpm prisma migrate dev
pnpm prisma db seed
pnpm dev
```

### 2. Frontend Setup

Navigate to the frontend folder and follow the instructions in [frontend/README.md](./frontend/README.md).

```bash
cd frontend
pnpm install
pnpm dev
```

## Key Features

- **Authentication:** JWT-based login and registration with automatic refresh token rotation.
- **Dashboard:** Overview of total balance, monthly income, and monthly expenses.
- **Transactions:** Full management (Create, Read, Update, Delete) with server-side pagination and advanced filtering.
- **Categories:** Customizable categories with icons and colors that propagate through the entire UI.
- **Profile:** User profile management with dynamic initials and name editing.

## License

This project is part of the POS Tech Developer 360 curriculum.
