# Task Planet Pro – Mini Social Post Application

A full-stack social post application built with the MERN stack where users can create accounts, post text or images, view a public feed, and interact through likes and comments.

**Live Demo:** _[Add deployment links after hosting]_

---

## 🚀 Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React.js (Vite) + Material UI (MUI) |
| Backend    | Node.js + Express.js                |
| Database   | MongoDB (Mongoose ODM)              |
| Auth       | JWT (JSON Web Tokens) + bcryptjs    |
| Styling    | Material UI + Custom CSS            |

---

## ✨ Features

- **User Authentication** — Signup & login with JWT-based session management
- **Create Posts** — Share text, images, or both (at least one required)
- **Public Feed** — Reverse-chronological feed with infinite scroll pagination
- **Like Posts** — Toggle like/unlike with real-time count and username tracking
- **Comment on Posts** — Add comments with inline expansion and instant UI updates
- **Responsive Design** — Optimized for desktop, tablet, and mobile
- **Modern Dark UI** — Premium glassmorphism design with smooth animations

---

## 📁 Project Structure

```
Task Planet Pro/
├── backend/
│   ├── config/db.js           # MongoDB connection
│   ├── middleware/auth.js     # JWT authentication middleware
│   ├── models/
│   │   ├── User.js            # User schema
│   │   └── Post.js            # Post schema (embedded likes & comments)
│   ├── routes/
│   │   ├── auth.js            # Signup, Login, Get Profile
│   │   └── posts.js           # CRUD, Like, Comment
│   ├── server.js              # Express entry point
│   └── .env                   # Environment variables
├── frontend/
│   ├── src/
│   │   ├── api/axios.js       # Axios instance with JWT interceptor
│   │   ├── components/        # Navbar, PostCard, CreatePostDialog
│   │   ├── context/           # AuthContext (global auth state)
│   │   ├── pages/             # AuthPage, FeedPage
│   │   ├── App.jsx            # Root with routing & theme
│   │   └── main.jsx           # React entry point
│   └── index.html
└── README.md
```

---

## 🛠️ Local Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### Backend

```bash
cd backend
npm install
# Edit .env with your MongoDB URI
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and the backend API at `http://localhost:5000`.

---

## 🗃️ Database Collections

### Users
| Field     | Type   | Description           |
|-----------|--------|-----------------------|
| name      | String | Display name          |
| email     | String | Unique email address  |
| password  | String | Bcrypt hashed         |

### Posts
| Field    | Type         | Description                    |
|----------|--------------|--------------------------------|
| author   | ObjectId     | Reference to User              |
| text     | String       | Post text (optional)           |
| image    | String       | Base64 encoded image (optional)|
| likes    | Array        | [{user, username}]             |
| comments | Array        | [{user, username, text, date}] |

---

## 📡 API Endpoints

| Method | Endpoint               | Auth | Description           |
|--------|------------------------|------|-----------------------|
| POST   | `/api/auth/signup`     | No   | Register new user     |
| POST   | `/api/auth/login`      | No   | Login & get JWT       |
| GET    | `/api/auth/me`         | Yes  | Get current user      |
| GET    | `/api/posts`           | Yes  | Get paginated feed    |
| POST   | `/api/posts`           | Yes  | Create a new post     |
| PUT    | `/api/posts/:id/like`  | Yes  | Toggle like           |
| POST   | `/api/posts/:id/comment` | Yes | Add a comment       |

---

## 🌐 Deployment

### Frontend (Vercel/Netlify)
1. Connect your GitHub repo
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add env variable: `VITE_API_URL=https://your-backend.onrender.com/api`

### Backend (Render)
1. Connect your GitHub repo
2. Set build command: `npm install`
3. Set start command: `node server.js`
4. Add env variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`

### Database (MongoDB Atlas)
1. Create a free cluster
2. Get your connection string
3. Add it as `MONGODB_URI` in your backend env

---

## 📝 License

MIT
