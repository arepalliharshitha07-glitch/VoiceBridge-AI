

# 🎙️ VoiceBridge AI

### Your Voice. Your Language. Your AI Assistant.

VoiceBridge AI is a multilingual, voice-first AI assistant designed to make communication with artificial intelligence simple and accessible.

Users can interact with the assistant using voice or text and receive AI-powered responses in their preferred language.

---

## ✨ Features

- 🎤 **Voice Input:** Speak directly to the AI assistant.
- 🌐 **Multilingual Support:** Telugu, English, and Hindi.
- 🤖 **AI-Powered Responses:** Get intelligent responses using Google's Gemini API.
- 🔊 **Text-to-Speech:** Listen to AI-generated responses.
- 💬 **Chat History:** Save and revisit previous conversations.
- 🆕 **New Conversations:** Start separate chat sessions.
- 🗑️ **Delete Chats:** Manage previous conversations.
- 🔐 **User Authentication:** Secure signup and login.
- 🎨 **Modern UI:** Premium dark-themed interface with animated voice visualizations.
- 🐳 **Docker Support:** Run the application inside a Docker container.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web framework |
| HTML5 | Structure |
| CSS3 | Styling and animations |
| JavaScript | Frontend interactions |
| SQLite | Database |
| Google Gemini API | AI responses |
| Web Speech API | Voice recognition and speech |
| Docker | Containerization |
| Git & GitHub | Version control |

---

## 📂 Project Structure

```text
VoiceBridge-AI/
│
├── app.py
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
├── .gitignore
│
├── templates/
│   ├── index.html
│   ├── login.html
│   └── signup.html
│
├── static/
│   ├── style.css
│   └── script.js
│
├── screenshots/
│   ├── login.png
│   ├── dashboard.png
│   ├── chat-response.png
│   └── voice-assistant.png
│
└── README.md
```

---

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/arepalliharshitha07-glitch/VoiceBridge-AI.git
```

### 2. Navigate to the Project

```bash
cd VoiceBridge-AI
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

### 4. Activate Virtual Environment

**Windows PowerShell:**

```powershell
.\venv\Scripts\Activate.ps1
```

### 5. Install Dependencies

```bash
python -m pip install -r requirements.txt
```

### 6. Configure Environment Variables

Create a `.env` file in the root directory.

Add the following variables:

```env
GEMINI_API_KEY=your_gemini_api_key
FLASK_SECRET_KEY=your_secret_key
```

Replace the placeholder values with your own secret keys.

**Important:** Never upload your `.env` file or API keys to GitHub.

### 7. Run the Application

```bash
python app.py
```

Open your browser:

```text
http://127.0.0.1:5000
```

---

## 🐳 Docker Setup

Make sure Docker Desktop is running.

### Build and Start

```bash
docker compose up -d --build
```

### Check Container Status

```bash
docker compose ps
```

### View Logs

```bash
docker compose logs -f
```

### Stop Containers

```bash
docker compose down
```

Open:

```text
http://localhost:5000
```

Make sure your environment variables are configured correctly before starting the container.

---

## 🚀 How It Works

1. Create an account or log in.
2. Select your preferred language.
3. Enter a message or use the microphone.
4. Voice input is converted into text.
5. The message is processed using the Gemini API.
6. The AI response is displayed.
7. Listen to the response using text-to-speech.
8. Access previous conversations through chat history.

---

## 📸 Project Screenshots

### 1. Login Page

![Login Page](screenshots/login.png)

### 2. Main Dashboard

![Dashboard](screenshots/dashboard.png)

### 3. AI Chat Response

![Chat Response](screenshots/chat-response.png)

### 4. Voice Assistant

![Voice Assistant](screenshots/voice-assistant.png)

---

## 🔮 Future Enhancements

- More Indian language support.
- Improved speech recognition.
- Real-time voice conversations.
- Mobile-friendly application.
- Improved AI personalization.
- Cloud deployment.

---

## 👩‍💻 Developer

**Harshitha Arepalli**

B.Tech – Computer Science and Data Science

GitHub: [@arepalliharshitha07-glitch](https://github.com/arepalliharshitha07-glitch)

---

## ⭐ Support

If you find this project interesting, consider giving it a ⭐ on GitHub!

**VoiceBridge AI – Breaking Language Barriers with AI.**

