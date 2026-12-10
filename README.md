# StayFinder - Travel Booking Platform

StayFinder is a travel booking website where users can find places to stay, view property details and book their stays. Users can also check their bookings and write reviews after completing their stay.

I built this project as part of my Sapphire IQ Internship to learn how a full-stack web application works.

## Live Demo

- **Frontend:** https://travel-booking-platform-ashen.vercel.app
- **Backend API:** https://travel-booking-platform-aiyk.onrender.com

## Features

- User registration and login
- Browse available properties
- Search listings by city and number of guests
- View property details and location on a map
- Book a property by selecting check-in and check-out dates
- Check property availability before booking
- Prevent overlapping bookings
- View and cancel bookings
- Give ratings and reviews after completing a stay
- Host dashboard to manage listings
- Responsive design for mobile and desktop

## Technologies Used

**Frontend**
- React.js
- CSS
- Vite
- React Leaflet

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

**Deployment**
- Vercel (Frontend)
- Render (Backend)
- MongoDB Atlas (Database)

## Getting Started

To run this project on your computer, follow these steps.

### 1. Clone the repository

```bash
git clone https://github.com/rabit001/travel-booking-platform.git
```

### 2. Open the project folder

```bash
cd travel-booking-platform
```

### 3. Setup the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and add:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

### 4. Setup the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will run on the local URL shown in your terminal, usually:

`http://localhost:5173`

## Project Structure

```text
travel-booking-platform/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── ...
│   └── package.json
│
└── README.md
```

## What I Learned

While working on this project, I learned how to:

- Connect React with a Node.js backend.
- Create APIs using Express.
- Store and manage data using MongoDB.
- Implement login and authentication using JWT.
- Handle booking dates and availability.
- Work with reviews and ratings.
- Connect maps with property locations.
- Deploy a full-stack application.

## Author

**Rabit Mansuri**

GitHub: https://github.com/rabit001

---

This project was developed as part of my Sapphire IQ Internship.
