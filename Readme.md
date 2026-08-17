# Project Management Backend

A REST API for managing projects, tasks, and team members — built while learning backend fundamentals the hard way.

No tutorial copy-paste. Just reading documentation, breaking things, debugging, and fixing them.

This project started as a way to understand how authentication, file uploads, email verification, database operations, and backend architecture actually work under the hood.

---

##  Features

- User authentication using JWT
  - Access tokens
  - Refresh tokens
  - Refresh token rotation
- Email verification during signup
- Email delivery using Gmail SMTP
- Project creation and management
- Project member management with roles
- Task and subtask management
- File and image uploads
- User avatar uploads
- Project file uploads
- Cloudinary integration for file storage
- Multer in-memory file handling
- Health check endpoint
- Centralized API error handling
- API response helpers
- Protected routes using authentication middleware

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| MongoDB | Database |
| Mongoose | MongoDB ODM |
| JWT | Authentication |
| Multer | File upload handling |
| Cloudinary | File/image storage |
| Nodemailer | Email sending |
| Gmail SMTP | Email delivery |
| Render | Deployment |

---

##  Project Structure

```text
src/
├── controllers/
│   ├── auth.controller.js
│   ├── project.controller.js
│   └── task.controller.js
│
├── models/
│   ├── project.model.js
│   ├── task.model.js
│   ├── subtask.model.js
│   └── member.model.js
│
├── routes/
│   ├── user.routes.js
│   ├── project.routes.js
│   └── task.routes.js
│
├── middleware/
│   ├── auth.middleware.js
│   └── multer.middleware.js
│
├── utils/
│   ├── cloudinary.js
│   ├── ApiError.js
│   └── ApiResponse.js
│
└── index.js
