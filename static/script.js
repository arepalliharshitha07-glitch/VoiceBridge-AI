
const startBtn = document.getElementById("start-btn");
const statusText = document.querySelector(".status");
const transcript = document.getElementById("transcript");
const aiResponse = document.getElementById("ai-response");
const languageSelect = document.getElementById("language");

const sendBtn = document.getElementById("send-btn");
const messageInput = document.getElementById("user-message");
const speakBtn = document.getElementById("speak-btn");

const orb = document.querySelector(".orb");
const orbRings = document.querySelectorAll(".orb-ring");

let recognition;
let isListening = false;
let activeChatId = null;

// Voice animation
function setListeningAnimation(active) {
    orb?.classList.toggle("listening", active);

    orbRings.forEach(ring => {
        ring.classList.toggle("listening", active);
    });
}

// Language mapping
function getLanguageName() {
    const languages = {
        "te-IN": "Telugu",
        "en-IN": "English",
        "hi-IN": "Hindi"
    };

    return languages[languageSelect.value] || "English";
}

// Active chat highlight
function highlightActiveChat(id) {
    document.querySelectorAll(".history-item").forEach(item => {
        item.classList.remove("active");
    });

    const activeItem = document.querySelector(
        `.history-item[data-chat-id="${id}"]`
    );

    if (activeItem) {
        activeItem.classList.add("active");
    }
}

// Send message to Gemini AI
async function askAI(message) {
    if (!message.trim()) {
        statusText.textContent = "Please enter a message.";
        return;
    }

    statusText.textContent = "AI is thinking...";

    try {
        const response = await fetch("/ask-ai", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message,
                language: getLanguageName(),
                chat_id: activeChatId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "AI request failed");
        }

        activeChatId = data.chat_id;
        aiResponse.textContent = data.reply;

        statusText.textContent = "AI response received!";

        await loadChatHistory();
        highlightActiveChat(activeChatId);

    } catch (error) {
        console.error(error);
        statusText.textContent = "Error: " + error.message;
    }
}

// Text chat button
sendBtn.addEventListener("click", () => {
    const message = messageInput.value.trim();

    if (!message) return;

    transcript.textContent = message;
    messageInput.value = "";

    askAI(message);
});

// Enter key support
messageInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendBtn.click();
    }
});

// Speech recognition
const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
        isListening = true;

        setListeningAnimation(true);

        statusText.textContent = "Listening... 🎤";
        startBtn.textContent = "Stop Listening";
    };

    recognition.onresult = event => {
        let finalText = "";
        let temporaryText = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
                finalText += event.results[i][0].transcript;
            } else {
                temporaryText += event.results[i][0].transcript;
            }
        }

        transcript.textContent = finalText || temporaryText;

        if (finalText.trim()) {
            askAI(finalText);
        }
    };

    recognition.onerror = event => {
        statusText.textContent = "Speech error: " + event.error;
    };

    recognition.onend = () => {
        isListening = false;

        setListeningAnimation(false);

        startBtn.textContent = "🎤 Start Speaking";
    };

} else {
    statusText.textContent =
        "Speech recognition is not supported in this browser.";
}

// Start and stop voice recognition
startBtn.addEventListener("click", () => {
    if (!recognition) {
        statusText.textContent =
            "Please use Chrome for speech recognition.";
        return;
    }

    if (isListening) {
        recognition.stop();
    } else {
        recognition.lang = languageSelect.value;

        try {
            recognition.start();
        } catch (error) {
            statusText.textContent = error.message;
        }
    }
});

// Speak AI response
speakBtn.addEventListener("click", () => {
    const text = aiResponse.textContent;

    if (!text || text === "Waiting for your message...") {
        statusText.textContent = "No AI response to speak.";
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = languageSelect.value;
    speech.rate = 1;

    speech.onstart = () => {
        statusText.textContent = "Speaking AI response... 🔊";
    };

    speech.onend = () => {
        statusText.textContent = "Ready to listen";
    };

    window.speechSynthesis.speak(speech);
});

// Load previous chats
async function loadChatHistory() {
    try {
        const response = await fetch("/chat-history");

        if (!response.ok) return;

        const chats = await response.json();

        const list = document.getElementById("history-list");
        list.innerHTML = "";

        chats.forEach(chat => {
            const item = document.createElement("div");

            item.className = "history-item";
            item.dataset.chatId = chat.id;

            const title = document.createElement("span");
            title.textContent = chat.title;

            const openButton = document.createElement("button");
            openButton.textContent = "Open";
            openButton.onclick = () => openChat(chat.id);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = () => deleteChat(chat.id);

            item.append(title, openButton, deleteButton);
            list.appendChild(item);

            if (Number(chat.id) === Number(activeChatId)) {
                item.classList.add("active");
            }
        });

        if (chats.length === 0) {
            list.textContent = "No previous chats yet.";
        }

    } catch (error) {
        console.error("History error:", error);
    }
}

// Open previous chat
async function openChat(id) {
    try {
        const response = await fetch(`/chat/${id}`);

        if (!response.ok) return;

        const data = await response.json();

        activeChatId = id;
        highlightActiveChat(id);

        const panel = document.getElementById("previous-messages");
        const list = document.getElementById("messages-list");

        panel.hidden = false;
        list.innerHTML = "";

        data.messages.forEach(message => {
            const p = document.createElement("p");

            p.textContent =
                (message.role === "user" ? "You: " : "AI: ")
                + message.content;

            list.appendChild(p);
        });

        statusText.textContent = "Previous chat opened.";

    } catch (error) {
        console.error(error);
    }
}

// New chat
async function newChat() {
    try {
        const response = await fetch("/new-chat", {
            method: "POST"
        });

        if (!response.ok) return;

        const data = await response.json();

        activeChatId = data.chat_id;

        document.getElementById("previous-messages").hidden = true;
        document.getElementById("messages-list").innerHTML = "";

        transcript.textContent = "Your words will appear here...";
        aiResponse.textContent = "Waiting for your message...";

        statusText.textContent = "New chat started.";

        await loadChatHistory();
        highlightActiveChat(activeChatId);

    } catch (error) {
        console.error(error);
    }
}

// Delete chat
async function deleteChat(id) {
    try {
        const response = await fetch(`/delete-chat/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) return;

        if (Number(activeChatId) === Number(id)) {
            activeChatId = null;

            document.getElementById("previous-messages").hidden = true;
            document.getElementById("messages-list").innerHTML = "";

            transcript.textContent = "Your words will appear here...";
            aiResponse.textContent = "Waiting for your message...";
        }

        await loadChatHistory();

    } catch (error) {
        console.error(error);
    }
}

// New chat button
document.getElementById("new-chat-btn")
    .addEventListener("click", newChat);

// Initial history loading
loadChatHistory();
