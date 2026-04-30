# Reading Habit

Reading Habit is a full-stack web application for managing personal reading activities. It helps users organize books, track reading progress, save notes and quotes, record reading sessions, and view reading analytics.



## Features

- User registration and login with JWT authentication
- Personal dashboard with reading statistics
- Add, edit, delete, search, and filter books
- Track current page, total pages, status, and reading progress
- Save notes, quotes, summaries, and ideas for books
- Log reading sessions with pages read and time spent
- View reports and analytics using charts
- Manage user profile and password
- Upload book PDFs and covers
- Responsive frontend design

## Tech Stack

- Frontend: React, React Router, Axios, Recharts, CSS
- Backend: Node.js, Express.js, Sequelize
- Database: MySQL
- Authentication: JSON Web Token (JWT)
- File Uploads: Multer

## Project Structure

```text
PBRm-system/
+-- backend/          # Express API, routes, controllers, models
+-- database/         # MySQL schema
+-- frontend/         # React application
+-- scripts/          # Development startup scripts
+-- uploads/          # Uploaded PDFs and files
+-- package.json      # Root scripts
+-- README.md
```

## Getting Started

### Prerequisites

- Node.js
- MySQL
- npm

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd PBRm-system
```

### 2. Install Dependencies

```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

### 3. Configure the Database

Create a MySQL database:

```sql
CREATE DATABASE personal_book_reading;
```

Create `backend/.env` and add your database settings:

```env
PORT=5001
DB_HOST=localhost
DB_PORT=3306
DB_NAME=personal_book_reading
DB_USER=root
DB_PASS=your_mysql_password
JWT_SECRET=change_this_secret_key
NODE_ENV=development
```

Optional frontend environment file, `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5001/api
```

### 4. Run the App

From the project root:

```bash
npm start
```

Or run each part separately:

```bash
npm run backend
npm run frontend
```

Frontend runs on:

```text
http://localhost:3000
```

Backend API runs on:

```text
http://localhost:5001
```

Health check:

```text
http://localhost:5001/api/health
```

## Build

```bash
npm run build
```

## Main API Routes

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/books
POST   /api/books
GET    /api/books/:id
PUT    /api/books/:id
DELETE /api/books/:id
PATCH  /api/books/:id/progress

GET    /api/notes
POST   /api/notes
PUT    /api/notes/:id
DELETE /api/notes/:id

GET    /api/sessions
POST   /api/sessions
PUT    /api/sessions/:id
DELETE /api/sessions/:id

GET    /api/users/profile
PUT    /api/users/profile
PUT    /api/users/password
```

## Author

Built by Asiya Ibrahim Ismail, student at Jazeera University.

## License

This project is for educational purposes.
