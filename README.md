# PrepAI: AI-Powered Interview Preparation Platform

PrepAI is a modern full-stack MERN (MongoDB, Express, React, Node) application that uses OpenAI's GPT models to conduct customized, realistic mock technical and behavioral interviews. It features instant AI-driven answer evaluation, rating scores, identified strengths, knowledge gap profiling, and improvement advice, along with a user performance analytics dashboard.

---

## Key Features

1. **Secure Authentication**: Register and login securely using password encryption (`bcryptjs`) and stateless token authorization (`JWT`).
2. **Dynamic AI Question Generation**: Dynamically fetch custom interview questions tailored to specific categories (e.g., MERN Stack, React, Node.js, DSA, Operating Systems, DBMS, and HR behavioral) and difficulty levels (Beginner, Intermediate, Advanced) using OpenAI Chat Completions.
3. **Structured Interactive Exam Module**: Navigate questions one-by-one with text inputs, an active progress bar, and a session timer.
4. **Comprehensive AI Evaluation**: Score calculations out of 100 with qualitative evaluations of strengths, weaknesses, suggested improvements, and question-level point grades.
5. **Interactive Analytics Dashboard**: Monitor score progression over time, review performance across categories with charts powered by `Recharts`, and access previous session results.
6. **Graceful Fallbacks**: The platform features full mock data generation and grading offline if an OpenAI API key is not supplied.

---

## Tech Stack

### Frontend
- **React + Vite**: Fast HMR and lightweight compilation.
- **Tailwind CSS**: Modern utility styling for responsive interfaces.
- **React Router DOM**: Client-side routing.
- **Axios**: Promised-based HTTP requests with header interceptors.
- **Recharts**: Responsive data visualization charts.
- **Lucide React**: Clean SVG icons.
- **Context API**: Authentication state management and Toast notifications context.

### Backend
- **Node.js & Express.js**: Scalable API server.
- **MongoDB & Mongoose**: Document database and object modeling.
- **bcryptjs**: Password encryption algorithms.
- **jsonwebtoken**: Stateless authentication tokens.
- **OpenAI Node SDK**: Communication with OpenAI Chat Completions API.

---

## Folder Structure

```text
PrepAI/
├── backend/
│   ├── config/              # MongoDB connection
│   ├── controllers/         # Express controllers (auth, interview)
│   ├── middleware/          # JWT authorization guards
│   ├── models/              # Mongoose schemas (User, Interview)
│   ├── routes/              # API endpoints router definitions
│   ├── .env.example         # Server environment template
│   └── server.js            # Entry point
│
└── frontend/
    ├── src/
    │   ├── components/      # Navbar, Sidebar, ProtectedRoute, Loader, Toast
    │   ├── context/         # Auth and Toast notifications context
    │   ├── layouts/         # Dashboard layout shell
    │   ├── pages/           # Landing, Login, Signup, Dashboard, Setup, Active Exam, Results
    │   ├── services/        # Axios base configurations & routes requests wrapper
    │   ├── App.jsx          # Router and context bindings
    │   ├── index.css        # Global CSS, Google fonts and Tailwind styles
    │   └── main.jsx         # React application bootstrap
    ├── tailwind.config.js   # Tailwind rules
    ├── vite.config.js       # Vite client server port configs
    ├── index.html           # Document shell and metadata header
    └── .env.example         # Frontend environment template
```

---

## Getting Started

### Prerequisites
- Node.js (v18.0.0 or higher)
- npm (v9.0.0 or higher)
- MongoDB (Local instance or MongoDB Atlas Connection String)
- OpenAI API Key

### Backend Setup
1. Navigate into the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file from the template:
   ```bash
   cp .env.example .env
   ```
4. Fill in the `.env` parameters:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/interview_prep
   JWT_SECRET=your_jwt_secret_key
   OPENAI_API_KEY=your_openai_api_key
   OPENAI_MODEL=gpt-4o-mini
   FRONTEND_URL=http://localhost:3000
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate into the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Create a `.env` file from the template:
   ```bash
   cp .env.example .env
   ```
4. Configure the environment variables in `.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
5. Start the Vite client dev server (running on port 3000):
   ```bash
   npm run dev
   ```

---

## API Endpoints

### Authentication APIs
- **POST `/api/auth/register`**: Create a new account.
  - *Input*: `{ name, email, password, confirmPassword }`
  - *Output*: `{ success: true, data: { _id, name, email, token } }`
- **POST `/api/auth/login`**: Authenticate credentials and return a token.
  - *Input*: `{ email, password }`
  - *Output*: `{ success: true, data: { _id, name, email, token } }`
- **GET `/api/auth/me`**: Get current profile (requires JWT header).
  - *Headers*: `Authorization: Bearer <token>`
  - *Output*: `{ success: true, data: { _id, name, email, createdAt } }`

### Interview APIs
- **POST `/api/interview/generate`**: Generate a set of questions (requires JWT header).
  - *Input*: `{ category, difficulty, questionCount }`
  - *Output*: `{ success: true, data: { _id, userId, category, difficulty, questions } }`
- **POST `/api/interview/evaluate`**: Grade answers and update results (requires JWT header).
  - *Input*: `{ interviewId, answers: ["Answer 1", "Answer 2", ...] }`
  - *Output*: Detailed Interview record containing score, feedback, strengths, weaknesses, improvements, and question-level evaluation array.
- **GET `/api/interview/history`**: Get previous completed sessions (requires JWT header).
  - *Output*: List of completed assessments with score telemetry sorted by newest.
- **GET `/api/interview/:id`**: Get single session details (requires JWT header).

---

## Deployment Instructions

### Backend (Render Deployment)
1. Commit all files and push to a remote repository (GitHub).
2. Log in to **Render** and create a new **Web Service**.
3. Link your repository.
4. Configure configurations:
   - **Environment**: `Node`
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
5. Under Environment variables, add:
   - `MONGO_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET` (Secure random hash string)
   - `OPENAI_API_KEY` (Official OpenAI token key)
   - `OPENAI_MODEL` (`gpt-4o-mini`)
   - `FRONTEND_URL` (URL of your deployed React client)
6. Click **Deploy Web Service**.

### Frontend (Vercel Deployment)
1. Link your remote repository to **Vercel**.
2. Set configuration properties:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Framework Preset**: `Vite`
3. Under Environment variables, configure:
   - `VITE_API_URL` (URL of the deployed Render backend web service with `/api` suffix)
4. Click **Deploy**.

---

## Future Improvements
- **Speech-to-Text Inputs**: Record speech answers directly using browser microphone interfaces.
- **Leaderboards & Peer Compare**: Compare average category performance with other developers in the system.
- **PDF Report Exports**: Download complete, formatted evaluation sheets.
