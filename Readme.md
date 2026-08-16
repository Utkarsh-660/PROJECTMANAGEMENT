Project Management Backend

A REST API for managing projects, tasks, and team members — built while learning backend fundamentals the hard way (no tutorial copy-paste, just reading docs, breaking things, and fixing them).

This started as a way to actually understand how auth, file uploads, and email flows work under the hood, instead of just watching someone else build it.

What it does
User authentication with JWT (access + refresh tokens)
Email verification on signup, sent via Gmail SMTP
Create and manage projects, with member roles
Create, assign, and track tasks and subtasks within a project
File/image uploads (avatars, project files) handled through Cloudinary
A health check endpoint to confirm the server and DB are actually alive
Tech stack
Runtime: Node.js + Express
Database: MongoDB (Mongoose)
Auth: JWT (access & refresh token pattern)
File storage: Cloudinary, using in-memory multer storage (no temp files written to disk — keeps it portable across hosting environments)
Email: Nodemailer with Gmail SMTP
Deployment: Render
Project structure
src/
├── controllers/     # Route logic (auth, project, task)
├── models/          # Mongoose schemas (project, task, subtask, member)
├── routes/          # Express routers
├── middleware/       # multer, auth checks, etc.
├── utils/            # Cloudinary config, ApiError/ApiResponse helpers
└── index.js          # Entry point
Getting started locally
Clone the repo
bash
   git clone https://github.com/Utkarsh-660/PROJECTMANAGEMENT.git
   cd PROJECTMANAGEMENT
Install dependencies
bash
   npm install
Set up your environment variables — copy .env.example to .env and fill in your own values:
bash
   cp .env.example .env
Run the dev server
bash
   npm run dev

Server will start on whatever PORT you set (defaults to 8000).

Environment variables

You'll need a .env file with the following (see .env.example for the full list):

Variable	What it's for
PORT	Local dev port
MONGODB_URI	MongoDB connection string (Atlas recommended)
CORS_ORIGIN	Allowed frontend origin
ACCESS_TOKEN_SECRET / ACCESS_TOKEN_EXPIRY	JWT access token config
REFRESH_TOKEN_SECRET / REFRESH_TOKEN_EXPIRY	JWT refresh token config
CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET	File upload storage
SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS	Email verification (Gmail App Password required, not your regular password)
API overview

Base path: /api/v1

Route	Description
GET /healthcheck	Confirms the server (and DB, if wired in) is up
/users	Register, login, logout, refresh token, email verification
/projects	Create/read/update/delete projects, manage members
/tasks	Create/read/update/delete tasks and subtasks within a project

(Exact endpoints and request bodies are documented in the route files — Postman collection coming soon.)

Deployment

Deployed on Render as a Node web service.

Build command: npm install
Start command: npm start
Environment variables set directly in the Render dashboard (not committed — see .env.example)
A note on how this was built

This project was built deliberately slowly — reading source/docs first, writing notes by hand, then implementing without copying code directly. A few real bugs fixed along the way that taught more than the initial build did:

Route mount mismatches breaking email verification
Field name mismatches between schema and controller
ApiError argument order bugs
Choosing multer.memoryStorage() over disk storage for Cloudinary uploads, for production portability
