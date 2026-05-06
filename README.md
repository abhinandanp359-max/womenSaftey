# 🛡️ SafeGuard — Women Safety Companion

A full-stack Women Safety web application with SOS alerts, live GPS tracking, emergency contacts, and safe route planning.

---

## 🚀 Quick Setup

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) (local) **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

---

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Configure Backend `.env`

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/womensafety
JWT_SECRET=change_this_to_a_long_random_string
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
CLIENT_URL=http://localhost:5173
```

> **Gmail App Password**: Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), enable 2FA, then create an App Password for "Mail".

> **MongoDB Atlas**: Replace `MONGO_URI` with your Atlas connection string.

### 3. Start the Backend

```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB connected
🚀 Server running on port 5000
```

---

### 4. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 5. Start the Frontend

```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 📁 Folder Structure

```
womensafety/
├── backend/
│   ├── middleware/
│   │   └── auth.js          # JWT verification
│   ├── models/
│   │   ├── User.js          # User + emergency contacts schema
│   │   └── Location.js      # Live location records
│   ├── routes/
│   │   ├── auth.js          # POST /api/auth/register|login, GET /api/auth/me
│   │   ├── contacts.js      # CRUD /api/contacts
│   │   ├── location.js      # POST /api/location/update, GET /api/location/live/:userId
│   │   └── sos.js           # POST /api/sos/trigger
│   ├── server.js            # Express + Socket.io + MongoDB entry
│   └── .env                 # Environment variables
│
└── frontend/
    ├── src/
    │   ├── api/             # Axios API modules
    │   ├── components/      # Reusable UI components
    │   ├── context/         # Auth + Socket.io contexts
    │   ├── pages/           # Full page components
    │   ├── App.jsx          # Routes
    │   ├── main.jsx         # Entry point
    │   └── index.css        # Global styles + Tailwind
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── .env                 # VITE_API_URL, VITE_SOCKET_URL
```

---

## 🔌 API Routes

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | ❌ | Create account |
| POST | `/api/auth/login` | ❌ | Login, returns JWT |
| GET | `/api/auth/me` | ✅ | Get current user profile |
| GET | `/api/contacts` | ✅ | List emergency contacts |
| POST | `/api/contacts` | ✅ | Add emergency contact |
| PUT | `/api/contacts/:id` | ✅ | Update contact |
| DELETE | `/api/contacts/:id` | ✅ | Delete contact |
| POST | `/api/location/update` | ✅ | Save current GPS coords |
| GET | `/api/location/live/:userId` | ❌ | Get latest location (for share link) |
| POST | `/api/sos/trigger` | ✅ | Trigger SOS alert |

---

## ✨ Features

| Feature | Details |
|---------|---------|
| 🔐 Auth | JWT login/register with bcrypt |
| 🚨 SOS Button | Double-tap confirmation + alarm sound + email alerts |
| 📍 Live Tracking | GPS every 7s via Geolocation API + Socket.io |
| 🔗 Share Link | `/track/:userId` — public shareable real-time view |
| 👥 Contacts | CRUD with max 5 contacts, inline edit/delete |
| 🗺️ Safe Route | Nominatim geocoding (free) + Leaflet map + safety tips |
| 📞 Fake Call | Animated incoming call modal with ringtone |
| 🌙 Dark Mode | Persisted in localStorage |
| 📱 Responsive | Mobile-first design |

---

## ⚙️ Socket.io Events

| Event | Direction | Payload |
|-------|-----------|---------|
| `join-room` | Client → Server | `userId` |
| `send-location` | Client → Server | `{ userId, lat, lng }` |
| `receive-location` | Server → Client | `{ lat, lng, timestamp }` |

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS v3, Leaflet.js, Socket.io-client
- **Backend**: Node.js, Express, Socket.io, MongoDB, Mongoose, JWT, bcrypt, Nodemailer
- **Maps**: OpenStreetMap + Leaflet (free, no API key needed)
- **Geocoding**: Nominatim (free, no API key needed)
