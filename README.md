# CodeSphere – Learning Management System

A full-stack **Learning Management System (LMS)** inspired by platforms like LeetCode, built with the **MERN Stack**, **Judge0 API**, and **Redis**. CodeSphere provides an interactive coding environment where users can solve coding problems, run code in multiple languages, submit solutions, and receive detailed execution verdicts.

---

## 🚀 Features

### 👨‍💻 Online Coding Environment

* Monaco Editor integration for a smooth coding experience
* Syntax highlighting and IntelliSense support
* Multi-language code execution
* Custom input/output testing support

### ⚡ Real-Time Code Execution

* Integrated with Judge0 API
* Secure code execution sandbox
* Displays execution metrics like:

  * Accepted (AC)
  * Wrong Answer (WA)
  * Time Limit Exceeded (TLE)
  * Runtime Error (RE)

### 🔐 Authentication & Security

* JWT-based authentication
* Redis-based session validation
* Rate limiting for API protection
* Secure REST APIs

### 📚 Problem Management

* Admin dashboard to:

  * Create coding problems
  * Update problem statements
  * Add constraints and test cases
  * Manage submissions

### 🤖 AI Coding Assistant

* AI-powered assistant similar to LeetAI
* Context-aware coding help
* Users can ask doubts related to the currently opened problem
* LLM-powered contextual understanding

### 📊 Submission System

* Stores submission history
* Displays verdicts and outputs
* Tracks user performance

---

# 🛠️ Tech Stack

## Frontend

* React.js
* Tailwind CSS
* Monaco Editor
* Redux Toolkit / Zustand

## Backend

* Node.js
* Express.js

## Database

* MongoDB

## Other Technologies

* Judge0 API
* Redis
* JWT Authentication
* REST APIs

---

# 🧠 System Workflow

```text
User writes code
       ↓
Code sent to backend
       ↓
Judge0 executes code
       ↓
Backend evaluates output
       ↓
Verdict generated
       ↓
Result stored in database
       ↓
Output displayed to user
```

---

# 📂 Project Structure

```bash
CodeSphere-Learning-Management-System/
│
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── Middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── index.js
│   │
│   ├── .env
│   ├── package.json
│   └── package-lock.json
│
├── Frontend/
│   ├── public/
│   ├── asset/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── utils/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── authSlice.js
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .env
│   ├── package.json
│   └── package-lock.json
│
└── .gitignore
```

---

# ⚙️ Installation & Setup

## 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/CodeSphere-Learning-Management-System.git
cd CodeSphere-Learning-Management-System
```

---

## 2️⃣ Install Dependencies

### Frontend

```bash
cd frontend
npm install
```

### Backend

```bash
cd backend
npm install
```

---

# 🔑 Environment Variables

Create a `.env` file inside the backend directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection
JWT_SECRET=your_secret_key
REDIS_URL=your_redis_url
JUDGE0_API_KEY=your_judge0_api_key
```

---

# ▶️ Run the Project

## Start Backend

```bash
cd backend
npm run dev
```

## Start Frontend

```bash
cd frontend
npm run dev
```

---

# 🌟 Future Improvements

* Contest system
* Leaderboards
* Real-time collaborative coding
* Video lectures integration
* Discussion forums
* Dark/Light theme toggle
* Docker deployment

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create a new branch
3. Commit your changes
4. Push the branch
5. Open a Pull Request

---

# 📄 License

This project is licensed under the MIT License.

---

# 👨‍💻 Developer

**Vishwesh Upadhyay**

* GitHub: [https://github.com/your-github](https://github.com/your-github)
* LinkedIn: [https://linkedin.com/in/vishweshupadhyay](https://linkedin.com/in/vishweshupadhyay)

---

# ⭐ Support

If you liked this project, consider giving it a ⭐ on GitHub.
