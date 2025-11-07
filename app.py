# app.py
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import pyodbc
import whisper
import tempfile
import os
import ffmpeg
import re
import dateparser
import chardet
from difflib import get_close_matches
import torch
import requests

app = Flask(__name__)
CORS(app)

# MS SQL connection
conn_str = (
    "DRIVER={ODBC Driver 17 for SQL Server};"
    "SERVER=your_server_name;"
    "DATABASE=your_database_name;"
    "UID=your_username;"
    "PWD=your_password"
)
conn = pyodbc.connect(conn_str)
cursor = conn.cursor()

# Whisper model
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"[INFO] Using device: {device}")
model = whisper.load_model("medium").to(device)
if device == "cuda":
    model = model.half()

# Load Namibian places
PLACES_TXT = os.path.join(os.path.dirname(__file__), 'static/namibia_places.txt')
with open(PLACES_TXT, 'rb') as f:
    rawdata = f.read()
    result = chardet.detect(rawdata)
    encoding = result['encoding'] or 'utf-8'
with open(PLACES_TXT, encoding=encoding) as f:
    NAMIBIAN_PLACES = [line.strip() for line in f if line.strip()]
print(f"[INFO] Loaded {len(NAMIBIAN_PLACES)} places using encoding: {encoding}")

@app.route("/")
def index():
    return render_template("index.html")

def correct_place_name(transcribed_place):
    matches = get_close_matches(transcribed_place, NAMIBIAN_PLACES, n=1, cutoff=0.6)
    return matches[0] if matches else transcribed_place

def extract_form_data(transcript_text):
    data = {
        "name": None,
        "place_of_birth": None,
        "date_of_birth": None,
        "gender": None,
        "service_needed": None,
    }
    text = transcript_text.lower().strip()

    name_match = re.search(r"(my name is|name is)\s+([a-z\s]+?)(,|\.|$)", text)
    if name_match:
        data["name"] = name_match.group(2).title().strip()

    pob_match = re.search(r"(place of birth is|place of beth is)\s+([a-z\s]+?)(,|\.|$)", text)
    if pob_match:
        place = pob_match.group(2).title().strip()
        data["place_of_birth"] = correct_place_name(place)

    dob_match = re.search(r"(date of birth is|data breadth is)\s+(.+?)(,|\.|$)", text)
    if dob_match:
        dob_raw = dob_match.group(2).strip()
        parsed_date = dateparser.parse(dob_raw)
        if parsed_date:
            data["date_of_birth"] = parsed_date.strftime("%d/%m/%Y")

    gender_match = re.search(r"gender is\s+(male|female|other)", text)
    if gender_match:
        data["gender"] = gender_match.group(1).capitalize()

    service_match = re.search(r"(service needed is|service is)\s+(new id|renewal|replacement|old id)", text)
    if service_match:
        data["service_needed"] = service_match.group(2).title()

    return data

def convert_webm_to_wav(input_path):
    output_path = input_path.replace(".webm", ".wav")
    try:
        ffmpeg.input(input_path).output(output_path).run(quiet=True, overwrite_output=True)
        return output_path
    except Exception as e:
        print(f"[ERROR] FFmpeg conversion failed: {str(e)}")
        return None

@app.route("/transcribe", methods=["POST"])
def transcribe():
    if "audio" not in request.files:
        return jsonify({"error": "No audio uploaded"}), 400

    audio = request.files["audio"]
    with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as tmp:
        audio_path = tmp.name
        audio.save(audio_path)

    try:
        wav_path = convert_webm_to_wav(audio_path)
        os.remove(audio_path)
        if not wav_path:
            return jsonify({"error": "Audio conversion failed"}), 500

        result = model.transcribe(wav_path, language="en", fp16=(device == "cuda"))
        transcript_text = result["text"]
        extracted_fields = extract_form_data(transcript_text)
        os.remove(wav_path)
        return jsonify({"transcript": transcript_text, "fields": extracted_fields})
    except Exception as e:
        print(f"[ERROR] Transcription failed: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route("/api/save-birth-record", methods=["POST"])
def save_birth_record():
    try:
        data = request.json
        query = """
            INSERT INTO BirthRecords (FullName, PlaceOfBirth, DateOfBirth, Gender, ServiceNeeded)
            VALUES (?, ?, ?, ?, ?)
        """
        cursor.execute(query, (
            data['fullName'],
            data['placeOfBirth'],
            data['dateOfBirth'],
            data['gender'],
            data.get('serviceNeeded')
        ))
        conn.commit()
        return jsonify({'success': True, 'message': 'Record saved'})
    except Exception as e:
        conn.rollback()
        print(f"[ERROR] Database error: {str(e)}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route("/api/validate-birth", methods=["POST"])
def validate_birth():
    try:
        data = request.json
        query = """
            SELECT COUNT(*) FROM BirthRecords
            WHERE FullName = ? AND PlaceOfBirth = ? AND DateOfBirth = ?
        """
        cursor.execute(query, (data['fullName'], data['placeOfBirth'], data['dateOfBirth']))
        count = cursor.fetchone()[0]
        if count > 0:
            return jsonify({'success': True, 'isValid': True, 'message': 'Birth record found in database'})

        api_response = requests.post('https://api.example.com/verify-birth', json=data)
        if api_response.status_code == 200 and api_response.json().get('isValid'):
            return jsonify({'success': True, 'isValid': True, 'message': 'Validated by external API'})
        return jsonify({'success': False, 'isValid': False, 'message': 'Validation failed'}), 400
    except Exception as e:
        print(f"[ERROR] Validation error: {str(e)}")
        return jsonify({'success': False, 'message': str(e)}), 500

if __name__ == "__main__":
    os.makedirs('uploads', exist_ok=True)
    app.run(debug=True)