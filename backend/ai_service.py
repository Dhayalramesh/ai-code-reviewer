import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    print("WARNING: GEMINI_API_KEY not found in .env file!")

genai.configure(api_key=GEMINI_API_KEY)

WORKING_MODELS = [
    'models/gemini-1.5-flash-001',
    'models/gemini-2.0-flash-lite',
    'models/gemini-pro',
    'models/gemini-flash-latest',
]

model = None
for model_name in WORKING_MODELS:
    try:
        test_model = genai.GenerativeModel(model_name)
        # Quick test to verify model works
        test_model.generate_content("test")
        model = test_model
        print(f"✅ Using model: {model_name}")
        break
    except Exception as e:
        print(f"❌ Model {model_name} failed: {e}")
        continue
if model is None:
    print("❌ No working model found! Using default.")
    model = genai.GenerativeModel('models/gemini-pro')
    
def analyze_code(code: str, language: str) -> dict:
    if not GEMINI_API_KEY:
        return {
            "summary": "API Key Missing. Please add GEMINI_API_KEY to .env file",
            "suggestions": ["Set up your API key in backend/.env"],
            "bugs": [],
            "security_issues": [],
            "improvements": ["Add GEMINI_API_KEY=your-key-here to .env file"]
        }
    
    if not code or not code.strip():
        return {
            "summary": "No code provided. Please paste some code to analyze.",
            "suggestions": ["Paste your code in the text area above"],
            "bugs": [],
            "security_issues": [],
            "improvements": []
        }
    
    prompt = f"""
    You are a senior code reviewer. Analyze this {language} code and provide feedback.

    Code: {code}

    Respond with this JSON format:
    {{
        "summary": "Brief overview of the code",
        "suggestions": ["Suggestion 1", "Suggestion 2"],
        "bugs": ["Bug 1", "Bug 2"],
        "security_issues": ["Security issue 1"],
        "improvements": ["Improvement 1", "Improvement 2"]
    }}
    Only respond with valid JSON. No other text.
    """
    
    try:
        response = model.generate_content(prompt)
        raw_text = response.text.strip()
        
        if raw_text.startswith("```json"):
            raw_text = raw_text[7:]
        if raw_text.startswith("```"):
            raw_text = raw_text[3:]
        if raw_text.endswith("```"):
            raw_text = raw_text[:-3]
        raw_text = raw_text.strip()
        
        result = json.loads(raw_text)
        
        required = ["summary", "suggestions", "bugs", "security_issues", "improvements"]
        for key in required:
            if key not in result:
                result[key] = [] if key != "summary" else ""
            if key != "summary" and not isinstance(result[key], list):
                result[key] = []
                
        return result
        
    except Exception as e:
        return {
            "summary": f"Error: {str(e)}",
            "suggestions": ["Check your API key and internet connection"],
            "bugs": [],
            "security_issues": [],
            "improvements": ["Try again"]
        }