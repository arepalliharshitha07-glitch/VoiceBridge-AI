
const startBtn = document.getElementById("start-btn");
const statusText = document.querySelector(".status");
const transcript = document.getElementById("transcript");
const aiResponse = document.getElementById("ai-response");
const languageSelect = document.getElementById("language");

const sendBtn = document.getElementById("send-btn");
const messageInput = document.getElementById("user-message");
const speakBtn = document.getElementById("speak-btn");

let recognition;
let isListening = false;

// Language mapping
function getLanguageName() {
    const languages = {
        "te-IN": "Telugu",
        "en-IN": "English",
        "hi-IN": "Hindi"
    };

    return languages[languageSelect.value] || "English";
}

// Send text to Gemini AI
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
                language: getLanguageName()
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "AI request failed");
        }

        aiResponse.textContent = data.reply;
        statusText.textContent = "AI response received!";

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
    askAI(message);

    messageInput.value = "";
});

// Enter key support
messageInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        sendBtn.click();
    }

});

// Speech recognition support
const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {

    recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
        isListening = true;
        statusText.textContent = "Listening... 🎤";
        startBtn.textContent = "Stop Listening";
    };

    recognition.onresult = (event) => {

        let finalText = "";
        let temporaryText = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {

            if (event.results[i].isFinal) {
                finalText += event.results[i][0].transcript;
            } else {
                temporaryText += event.results[i][0].transcript;
            }

        }

        transcript.textContent =
            finalText || temporaryText;

        if (finalText.trim()) {
            askAI(finalText);
        }

    };

    recognition.onerror = (event) => {
        statusText.textContent =
            "Speech error: " + event.error;
    };

    recognition.onend = () => {
        isListening = false;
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

// AI response voice output
speakBtn.addEventListener("click", () => {

    const text = aiResponse.textContent;

    if (
        !text ||
        text === "Waiting for your message..."
    ) {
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
