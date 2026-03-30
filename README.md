# ArogyaAI

ArogyaAI implements a hybrid healthcare screening architecture combining rule-based triage, secure backend APIs, and AI-assisted reasoning to provide structured clinical decision support.

## Overview

ArogyaAI is a multimodal healthcare screening assistant that helps users perform early disease risk screening using:
- Medical image upload (X-ray / skin image / lab report)
- Symptom text input
- Optional prescription upload

The system performs preprocessing before calling an LLM and returns a structured clinical decision-support summary along with a downloadable doctor-ready PDF report.

**This system is strictly a decision-support assistant, NOT a medical diagnosis tool.**

## Architecture

```
Client (React)
→ Express Backend API
→ MongoDB
→ AI Service Layer
→ Response Processing
→ Store Report
→ Return Response
```

## Tech Stack

### Backend
- **Node.js** + **Express**
- **MongoDB** with **Mongoose** ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **multer** for file uploads
- **OpenRouter API** (mistralai/mistral-7b-instruct)

### Frontend
- **React** with **TypeScript**
- **Tailwind CSS** for styling
- **Axios** for HTTP requests
- **React Router** for navigation
- **jsPDF** for PDF generation

## Features

### Authentication System
- User registration and login with JWT
- Protected routes
- Password hashing with bcrypt

### Analysis Pipeline
1. Input validation
2. Local triage engine for emergency detection
3. File processing (image + prescription)
4. Structured metadata building
5. AI service call
6. JSON parsing and validation
7. Report storage in MongoDB
8. Response delivery

### Triage Engine
- Rule-based emergency keyword detection
- Patterns for chest pain, breathing difficulty, seizures, etc.
- Overrides risk level to "Emergency" when detected

### AI Integration
- OpenRouter API integration
- Structured JSON response parsing
- Conservative analysis prompts

### Report Management
- Create, read, delete reports
- Dashboard with statistics
- History view with pagination

### PDF Generation
- Downloadable PDF reports
- Includes predicted condition, risk level, reasoning
- Professional formatting for doctors

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud)
- OpenRouter API key (free tier available)

### Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Update `.env` with your values:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/arogyai
JWT_SECRET=your_secure_jwt_secret
OPENROUTER_API_KEY=your_openrouter_api_key
NODE_ENV=development
```

5. Start the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open browser: `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Analysis
- `POST /api/analyze` - Analyze symptoms (protected)
- `GET /api/analyze/history` - Get analysis history (protected)

### Reports
- `GET /api/reports` - Get all user reports (protected)
- `GET /api/reports/:id` - Get specific report (protected)
- `DELETE /api/reports/:id` - Delete report (protected)
- `GET /api/reports/stats` - Get statistics (protected)

## Project Structure

```
ArogyaAI/
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── analyzeController.js
│   │   └── reportController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── upload.js
│   ├── models/
│   │   ├── User.js
│   │   └── Report.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── analyze.js
│   │   └── reports.js
│   ├── services/
│   │   └── aiService.js
│   ├── utils/
│   │   └── triage.js
│   ├── uploads/
│   ├── index.js
│   ├── package.json
│   └── .env
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── NewAnalysis.tsx
│   │   │   ├── Result.tsx
│   │   │   └── History.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── public/
│   ├── vite.config.ts
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## Security Features

- JWT authentication with secure token handling
- Password hashing with bcrypt
- Input validation and sanitization
- File upload restrictions (type, size)
- CORS configuration
- Environment variables for sensitive data
- No API keys exposed in frontend

## Error Handling

- Comprehensive error messages
- Retry options for AI failures
- Input validation feedback
- Network error handling
- File upload error handling

## Disclaimer

ArogyaAI is a decision-support tool only. It does NOT provide medical diagnosis. Always consult with a qualified healthcare professional for medical advice.

## License

MIT License
