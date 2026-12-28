# CodeDuckie

A full-stack tutorial learning platform inspired by TutorialsPoint, featuring dynamic tutorial rendering, live code preview, light/dark themes, and JWT-based authentication.

## Tech Stack
- **Frontend:** HTML, CSS, Vanilla JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Auth & Security:** JWT (`jsonwebtoken`), `bcryptjs`, CORS, request logging, centralized error handling

## Project Structure
```text
codeduckie/
├── client/
│   ├── css/style.css
│   ├── js/app.js
│   └── index.html
├── server/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── seed.js
│   └── server.js
└── README.md