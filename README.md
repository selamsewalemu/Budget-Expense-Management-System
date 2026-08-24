# Budget Expense Management System

A full-stack budget and expense management application built with React + Vite on the frontend and Express + MongoDB on the backend.

## Features

- User registration and login
- Expense tracking
- Income tracking
- Budget planning by category
- Dashboard with summary metrics
- Monthly reporting and insights
- Responsive layout for desktop and mobile

## Tech Stack

- Frontend: React, Vite, React Router
- Backend: Node.js, Express
- Database: MongoDB
- Containerization: Docker Compose

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB instance or Docker

### 1. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Start MongoDB

Using Docker Compose:

```bash
docker compose up -d mongo
```

### 3. Run backend

```bash
cd backend
npm run dev
```

### 4. Run frontend

```bash
cd frontend
npm run dev
```

The frontend will run on http://localhost:5173 and the backend on http://localhost:5000.

## Project Structure

```text
Budget-Expense-Management-System/
├── backend/
├── frontend/
├── docker-compose.yml
├── README.md
└── .gitignore
```

## Environment Variables

Create your own `.env` in both backend and frontend as needed. Example backend values:

```env
PORT=5000
JWT_SECRET=supersecretjwtkey
MONGODB_URI=mongodb://localhost:27017/budget-system
NODE_ENV=development
```

Frontend example:

```env
VITE_API_URL=http://localhost:5000/api
```
# Budget-Expense-Management-System
