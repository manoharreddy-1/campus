# CampusNexus

**CampusNexus** is a modern, full-stack college event and club management system designed to help students discover campus events, join academic and cultural clubs, register for hackathons/workshops, and view club announcements and achievements.

## Tech Stack

### Backend
* **Java 21**
* **Spring Boot 3**
* **Spring Data MongoDB**
* **Spring Security** (Simple Authentication & Session-based authorization)
* **MongoDB Atlas**
* **Maven**
* **Lombok**

### Frontend
* **React.js** (Vite)
* **TypeScript**
* **Tailwind CSS**
* **Axios**
* **React Router DOM**
* **Lucide React** (Icons)

---

## Features

1. **User Authentication**: Simple signup & signin for both `STUDENT` and `ADMIN` roles.
2. **Clubs & Wings**: Discover campus organizations like **MLSC**, **GFG**, and **Google Club**, explore specialized divisions (wings), and join or leave them.
3. **Event Management**: Browse upcoming events (hackathons, workshops, bootcamps), register for them, and keep track of deadlines.
4. **Announcements Board**: Read latest updates, likes, and comments on club posts.
5. **Achievements Wall**: A gamified leaderboard celebrating student victories (hackathons, placements, certifications) with dynamically calculated scores based on participation.
6. **Admin Panel**: Dedicated portal for administrators to create clubs, schedule events, post announcements, and add achievements.

---

## Running the Application

### 1. Database Setup
Make sure you have a MongoDB Atlas connection string and configure your credentials in `backend/src/main/resources/application.properties`.

### 2. Run the Backend
Navigate to the `backend` directory and run:
```bash
mvn spring-boot:run
```
The server will start on [http://localhost:8081](http://localhost:8081).

### 3. Run the Frontend
Navigate to the `frontend` directory and run:
```bash
npm install
npm run dev
```
The application will be available at [http://localhost:5173](http://localhost:5173).
