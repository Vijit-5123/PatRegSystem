import os
import shutil
from fastapi import FastAPI, File, UploadFile
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from ocr_service import extract_text
from llm_service import extract_lab_values
from regex_extractor import extract_with_regex

# 🔹 NEW IMPORT (Phase 2)
from chat_service import ChatService

# 🔹 NEW IMPORT (Streaming)
from stream_service import stream_response


app = FastAPI()

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# 🔹 Initialize Chat Service
chat_service = ChatService()


# ==========================================================
# ✅ EXISTING ENDPOINT (UNCHANGED - Phase 1)
# ==========================================================
@app.post("/extract-lab-data")
async def extract_lab_data(file: UploadFile = File(...)):

    file_location = os.path.join(UPLOAD_FOLDER, file.filename)

    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Step 1 — OCR
    text = extract_text(file_location)

    print("\n--- OCR TEXT PREVIEW ---")
    print(text[:500])

    # Step 2 — Regex extraction
    regex_values = extract_with_regex(text)

    print("\n--- REGEX RESULTS ---")
    print(regex_values)

    # Step 3 — LLM fallback if any value missing
    if None in regex_values.values():

        print("\n--- RUNNING LLM FALLBACK ---")

        llm_values = extract_lab_values(text)

        print("\n--- LLM RESULTS ---")
        print(llm_values)

        for key in regex_values:
            if regex_values[key] is None and key in llm_values:
                regex_values[key] = llm_values.get(key)

    lab_values = regex_values

    print("\n--- FINAL LAB VALUES ---")
    print(lab_values)

    return {
        "lab_values": lab_values,
        "ocr_preview": text[:500]
    }


# ==========================================================
# 🚀 NEW MODELS (Swagger Support)
# ==========================================================
class ChatRequest(BaseModel):
    query: str


class ChatResponse(BaseModel):
    response: str


# ==========================================================
# 🚀 EXISTING ENDPOINT (UNCHANGED - Swagger Compatible)
# ==========================================================
@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    try:
        user_query = request.query

        if not user_query:
            return {"response": "Query is required"}

        print("\n--- CHAT QUERY ---")
        print(user_query)

        response = chat_service.process_query(user_query)

        print("\n--- CHAT RESPONSE ---")
        print(response)

        return {
            "response": response
        }

    except Exception as e:
        print("Chat endpoint error:", e)
        return {"response": f"Error: {str(e)}"}


# ==========================================================
# 🚀 NEW STREAMING ENDPOINT (ADDITIVE - NO BREAKING CHANGES)
# ==========================================================
@app.post("/chat/stream")
async def chat_stream_endpoint(request: ChatRequest):
    """
    NEW: Streaming chat endpoint that returns responses gradually
    
    IMPORTANT:
    - Does NOT modify existing /chat endpoint
    - Reuses existing ChatService logic
    - Returns streaming response for real-time UI updates
    """
    try:
        user_query = request.query

        if not user_query:
            # Return error as stream
            async def error_stream():
                yield "Error: Query is required"
            return StreamingResponse(error_stream(), media_type="text/plain")

        print("\n--- STREAMING CHAT QUERY ---")
        print(user_query)

        # IMPORTANT: Reuse existing ChatService logic (NO DUPLICATION)
        full_response = chat_service.process_query(user_query)

        print("\n--- STREAMING CHAT RESPONSE ---")
        print(full_response)

        # Stream the response word by word
        return StreamingResponse(
            stream_response(full_response),
            media_type="text/plain",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no"  # Disable nginx buffering
            }
        )

    except Exception as e:
        print("Streaming chat endpoint error:", e)
        
        # Return error as stream
        async def error_stream():
            yield f"Error: {str(e)}"
        
        return StreamingResponse(error_stream(), media_type="text/plain")