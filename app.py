
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from google import genai
import os

load_dotenv()

app = Flask(__name__)

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API key not found in .env file")

client = genai.Client(api_key=api_key)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/upload-audio", methods=["POST"])
def upload_audio():
    if "audio" not in request.files:
        return jsonify({"message": "No audio received"}), 400

    audio = request.files["audio"]
    audio.save(os.path.join("uploads", "recording.webm"))

    return jsonify({"message": "Audio uploaded successfully!"})

@app.route("/ask-ai", methods=["POST"])
def ask_ai():
    data = request.get_json()
    message = data.get("message", "")
    language = data.get("language", "English")

    if not message.strip():
        return jsonify({"error": "Message is empty"}), 400

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=f"Reply in {language}. User says: {message}"
        )

        return jsonify({"reply": response.text})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True)
