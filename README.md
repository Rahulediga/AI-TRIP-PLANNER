# 🌍 AI Trip Planner

Welcome to the **AI Trip Planner**! This is a smart web application that helps you plan your perfect trip in seconds. Just tell us where you want to go, how long you're staying, and your budget, and our AI will generate a complete, personalized daily itinerary for you.

## ✨ What Does It Do?

- **🤖 AI-Generated Itineraries:** Creates day-by-day travel plans including activities, hotels, and food recommendations using advanced AI (Groq's Llama 4 Scout model).
- **💰 Smart Budgeting:** Estimates the cost for your entire trip and breaks down daily expenses so you know exactly what to expect.
- **🔐 User Accounts:** Create a free account to securely save all your travel plans to the cloud.
- **💾 Export & Share:** Download your beautifully formatted itineraries as PDF files, or email them directly to yourself or a friend straight from the app!
- **🏆 Loyalty Program:** Earn points every time you plan a trip and level up your traveler tier.

## 🛠️ Built With

This project is built using modern, fast, and secure web technologies:
- **Frontend:** React, TypeScript, Vite, Tailwind CSS (for beautiful styling)
- **Backend:** Node.js, Express (handles emails and PDF creation)
- **Database & Login:** Supabase (secure user accounts and cloud storage)
- **AI Brain:** Groq API 

---

## 🚀 How to Run the Project Locally

Want to run this app on your own computer? Follow these beginner-friendly steps!

### 1. Prerequisites
Make sure you have installed:
- [Node.js](https://nodejs.org/) (Version 18 or higher is recommended)

### 2. Get Your API Keys
You will need a few free API keys to make the app work:
- **Groq API Key:** This powers the AI. Get it for free from the [Groq Console](https://console.groq.com/).
- **Supabase Keys:** This powers the database and login. Create a free project at [Supabase](https://supabase.com/).

### 3. Setup the Secret Keys (Environment Variables)

In the main project folder, create a new file named `.env.local` and add these lines (replace with your actual keys):
```env
VITE_GROQ_API_KEY=your_groq_api_key_here
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

Next, open the `server/` folder, create a new file named `.env`, and add:
```env
GROQ_API_KEY=your_groq_api_key_here
```

*(Note: The email server inside `server.js` currently uses a hardcoded Gmail app password for sending emails. If you want to use your own email, update the `nodemailer` settings in `server/server.js`).*

### 4. Install Dependencies

Open your computer's Terminal (or Command Prompt), navigate to the main project folder, and install the required packages:
```bash
npm install
```

Then, go into the `server` folder and do the same:
```bash
cd server
npm install
```

### 5. Start the Application!

To run the full app, you need to start **both** the backend and the frontend. Open two separate terminal windows.

**Terminal 1: Start the Backend (Email & PDF Server)**
```bash
cd server
node server.js
```
*(You should see a message saying the server is running on port 3001 and the SMTP is ready).*

**Terminal 2: Start the Frontend App**
Open a new terminal in the main project folder and run:
```bash
npm run dev
```
*(This will give you a local link, like `http://localhost:5174`. Click it or copy it into your browser to start planning trips!)*

---

## 🤝 Contributing
Feel free to fork this project, submit pull requests, or send suggestions to make the AI Trip Planner even better! Happy travels! ✈️