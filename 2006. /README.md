# Smart Energy Chatbot

A smart chatbot application that helps users manage their energy consumption and provides energy-saving tips. The chatbot uses Google's Gemini AI for intelligent responses and includes features for energy usage tracking and alerts.

## Features

- 🤖 AI-powered energy advice using Google's Gemini AI
- 💡 Predefined energy-saving tips
- 📊 Energy usage tracking
- 🔔 Energy consumption alerts
- 📱 Modern React frontend
- 🔒 Secure backend with Express.js

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Google Gemini API key

## Setup

1. Clone the repository:
```bash
git clone <your-repo-url>
cd smart-energy-chatbot
```

2. Install dependencies:
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

3. Configure environment variables:

Backend (.env):
```
PORT=5001
FRONTEND_URL=http://localhost:3000
GEMINI_API_KEY=your-gemini-api-key-here
```

Frontend (.env):
```
NEXT_PUBLIC_BACKEND_URL=http://localhost:5001
```

4. Start the development servers:

Backend:
```bash
cd backend
npm run dev
```

Frontend:
```bash
cd frontend
npm run dev
```

## Available Commands

- `/ask <question>` - Ask energy-related questions
- `/suggest` - Get energy-saving tips
- `/my energy` - View current energy usage
- `/set alert <value>` - Set energy consumption alert
- `/report` - Get monthly energy report

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
