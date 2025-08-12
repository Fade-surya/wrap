# Study BFF - Your Cute Study Companion

A comprehensive study companion web application designed for students who appreciate aesthetic and self-care focused tools.

## Features

- 🍅 **Pomodoro Timer** - Focus sessions with customizable break times
- ✅ **Task Management** - Create, organize, and track your to-dos
- 📝 **Note Taking** - Quick notes and study materials
- 💭 **Mood Tracking** - Monitor your emotional wellbeing
- 💧 **Hydration Reminders** - Stay healthy while studying
- 🎵 **Ambient Sounds** - Rain, forest, and ocean sounds for focus
- 🤖 **AI Assistant** - Daily greetings and personalized support
- 📊 **Analytics** - Track your study progress and habits

## Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Build Tool**: Vite
- **Deployment**: Vercel

## Getting Started

1. Clone this repository
2. Install dependencies: `npm install`
3. Set up your environment variables (see `.env.example`)
4. Run development server: `npm run dev`
5. Build for production: `npm run build`

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:

- `DATABASE_URL` - Your PostgreSQL connection string
- `SESSION_SECRET` - A secure random string for sessions
- `OPENAI_API_KEY` - For AI assistant features (optional)

## Deployment

This project is configured for easy deployment on Vercel with the included `vercel.json` configuration.

---

Made with ❤️ for productive and happy studying!
