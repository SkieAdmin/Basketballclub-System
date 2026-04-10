# LSXB - Gaming Hub

This project consists of a React frontend and a Django backend.

## Project Structure
- `/frontend`: React + Vite + Tailwind CSS + Shadcn UI
- `/backend`: Django + Django REST Framework

## Getting Started

### Frontend
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

### Backend
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Activate the virtual environment:
   - Windows: `.\venv\Scripts\activate`
   - Linux/Mac: `source venv/bin/activate`
3. Run migrations:
   ```bash
   python manage.py migrate
   ```
4. Start the Django server:
   ```bash
   python manage.py runserver
   ```

## Key Features
- **Modern Landing Page**: High-performance landing page built with React and Framer Motion.
- **Premium Aesthetics**: Dark theme with purple/neon accents, custom glassmorphism, and smooth transitions.
- **Responsive Design**: Fully optimized for mobile, tablet, and desktop.
- **Scalable Architecture**: Separate frontend and backend for better maintainability.
