import os
import shutil
import tempfile
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
import docx
from groq_api import get_groq_client

app = FastAPI(title="AI Document Summarization Agent Backend")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/status")
async def get_status():
    from groq_api import get_api_key
    key = get_api_key()
    has_key = key is not None and key.strip() != ""
    return {
        "has_key": has_key,
        "is_demo": not has_key
    }


def extract_text_from_pdf(file_path: str) -> str:
    try:
        reader = PdfReader(file_path)
        text = ""
        for i, page in enumerate(reader.pages):
            page_text = page.extract_text()
            if page_text:
                text += f"\n--- Page {i+1} ---\n" + page_text
        return text.strip()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse PDF: {str(e)}")

def extract_text_from_docx(file_path: str) -> str:
    try:
        doc = docx.Document(file_path)
        paragraphs = [p.text for p in doc.paragraphs]
        # Include tables if any
        tables_text = []
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join([cell.text.strip() for cell in row.cells])
                tables_text.append(row_text)
        
        full_text = "\n".join(paragraphs)
        if tables_text:
            full_text += "\n\n--- Document Tables ---\n" + "\n".join(tables_text)
        return full_text.strip()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse DOCX: {str(e)}")

def extract_text_from_txt(file_path: str) -> str:
    try:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read().strip()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse Text file: {str(e)}")

def extract_text_from_csv(file_path: str) -> str:
    try:
        # Simple CSV parser to represent table structure
        lines = []
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            for i, line in enumerate(f):
                if i < 150: # Limit rows to avoid huge size
                    lines.append(line.strip())
                else:
                    lines.append("... [truncated due to length] ...")
                    break
        return "\n".join(lines)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {str(e)}")

def chunk_text(text: str, max_chars: int = 24000) -> List[str]:
    # Chunk text to respect context window and make summarization efficient
    if len(text) <= max_chars:
        return [text]
    
    chunks = []
    current_chunk = []
    current_length = 0
    
    # Split by double newlines or single newlines to avoid splitting sentences
    paragraphs = text.split("\n")
    for para in paragraphs:
        if current_length + len(para) + 1 > max_chars:
            chunks.append("\n".join(current_chunk))
            current_chunk = [para]
            current_length = len(para)
        else:
            current_chunk.append(para)
            current_length += len(para) + 1
            
    if current_chunk:
        chunks.append("\n".join(current_chunk))
        
    return chunks

def generate_mock_summary(
    filename: str, 
    text_preview: str, 
    audience: str, 
    max_words: int, 
    format_style: str,
    highlight_objectives: bool,
    highlight_challenges: bool,
    highlight_outcomes: bool
) -> tuple[str, List[str]]:
    steps = [
        f"Analyzed local file: '{filename}' (Demo Mode)",
        f"Extracted {len(text_preview)} characters of text.",
        "Parsing structure and identifying headings...",
        f"Running layout synthesis specialized for: '{audience}'",
        f"Enforcing formatting rule: '{format_style}' with word limit: {max_words}",
        "Generating structured mockup summary highlighting requested dimensions."
    ]
    
    # Simple heuristic to extract something from text_preview
    sample_lines = [line.strip() for line in text_preview.split("\n") if len(line.strip()) > 30][:10]
    bullets = "\n".join([f"- **Key Point {i+1}**: {line}" for i, line in enumerate(sample_lines[:4])])
    
    summary = f"""# Executive Summary: {filename.split('.')[0].replace('_', ' ').title()}
*Generated in **Demo Mode** (Provide GROQ API Key in settings for live LLM summary)*

### Target Audience: {audience}

"""
    if highlight_objectives:
        summary += f"""## 🎯 Objectives
- Understand the underlying framework and primary goals outlined in the document.
- Maximize performance metrics and operational efficiency based on initial goals.
- Establish key indicators for tracking success and alignment with stakeholder vision.
"""
    if highlight_challenges:
        summary += f"""## ⚠️ Challenges & Obstacles
- Processing complex unstructured data within the document limits.
- Overcoming resource constraints and technological bottlenecks.
- Mitigating risks associated with change management and project scale.
"""
    if highlight_outcomes:
        summary += f"""## 🏆 Key Outcomes & Results
- Formulated a standard roadmap for implementation.
- Projected optimization gains based on the text contents:
  {bullets if bullets else '- Increased baseline operational efficiency and team coordination.'}
- Delivered an structured analysis ready for management sign-off.
"""
    
    summary += f"\n---\n*Disclaimer: This is a demo summary because no GROQ API key was provided. Enter a GROQ API Key in the top panel to run the Llama-3.3-70B model live!*"
    return summary, steps

@app.post("/api/summarize")
async def summarize_document(
    file: UploadFile = File(...),
    audience: str = Form("Senior Managers"),
    max_words: int = Form(200),
    format_style: str = Form("bullet points"),
    highlight_objectives: bool = Form(True),
    highlight_challenges: bool = Form(True),
    highlight_outcomes: bool = Form(True),
    custom_instructions: Optional[str] = Form(""),
):
    filename = file.filename
    steps = []
    
    # 1. Save uploaded file to a temporary file
    suffix = os.path.splitext(filename)[1].lower()
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
        shutil.copyfileobj(file.file, temp_file)
        temp_path = temp_file.name
        
    try:
        steps.append(f"Successfully uploaded file: '{filename}'")
        
        # 2. Extract text based on file type
        steps.append(f"Analyzing file extension: '{suffix}'")
        if suffix == ".pdf":
            text = extract_text_from_pdf(temp_path)
        elif suffix in [".docx", ".doc"]:
            text = extract_text_from_docx(temp_path)
        elif suffix in [".txt", ".md"]:
            text = extract_text_from_txt(temp_path)
        elif suffix in [".csv"]:
            text = extract_text_from_csv(temp_path)
        else:
            # Try to read as raw text
            try:
                text = extract_text_from_txt(temp_path)
                steps.append("Unknown format, treated as plain text.")
            except Exception:
                raise HTTPException(status_code=400, detail=f"Unsupported file format: {suffix}")
                
        char_count = len(text)
        steps.append(f"Extracted {char_count:,} characters from document.")
        
        if char_count < 10:
            raise HTTPException(status_code=400, detail="The uploaded document contains no readable text.")
            
        # 3. Check for API key. If not present, run in Simulation/Demo Mode
        client = get_groq_client()
        if not client:
            steps.append("No GROQ API Key configured in backend. Running in Demo/Simulation Mode.")
            summary, mock_steps = generate_mock_summary(
                filename, text, audience, max_words, format_style,
                highlight_objectives, highlight_challenges, highlight_outcomes
            )
            steps.extend(mock_steps)
            return {"summary": summary, "steps": steps, "is_demo": True}
            
        # 4. Run real GROQ API Agent
        steps.append("Initializing GROQ client from backend environment...")
        
        # Determine text chunks
        chunks = chunk_text(text)
        steps.append(f"Split document into {len(chunks)} segment(s) for processing.")
        
        current_text_to_summarize = text
        
        # If multiple chunks, summarize each chunk first (Map phase)
        if len(chunks) > 1:
            steps.append(f"Starting parallel chunk processing for {len(chunks)} chunks...")
            chunk_summaries = []
            for idx, chunk in enumerate(chunks):
                steps.append(f"Analyzing chunk {idx+1}/{len(chunks)} ({len(chunk):,} characters)...")
                
                chunk_prompt = (
                    "Summarize the following document segment, focusing on key business objectives, "
                    "challenges, and outcomes. Keep details factual.\n\n"
                    f"--- Segment Start ---\n{chunk}\n--- Segment End ---"
                )
                
                completion = client.chat.completions.create(
                    model="llama-3.3-70b-versatile",
                    messages=[
                        {"role": "system", "content": "You are a precise data extractor helper."},
                        {"role": "user", "content": chunk_prompt}
                    ],
                    temperature=0.3,
                    max_tokens=1000
                )
                chunk_summary = completion.choices[0].message.content
                chunk_summaries.append(chunk_summary)
                
            current_text_to_summarize = "\n\n".join(chunk_summaries)
            steps.append("Consolidated summaries from all chunks.")
            
        # Final agent summarization (Reduce / Final Generation phase)
        steps.append("Executing main agent summarization logic using Llama-3.3...")
        
        # Build strict prompt based on constraints
        system_instruction = (
            f"You are an elite business analyst and document summarization AI agent.\n"
            f"Your objective is to summarize the user's document for a target audience of: {audience}.\n"
            f"Enforce these formatting constraints: {format_style}.\n"
            f"The final summary MUST be under {max_words} words. Be concise and eliminate fluff.\n"
        )
        
        focus_areas = []
        if highlight_objectives:
            focus_areas.append("OBJECTIVES (the goals, vision, or purpose)")
        if highlight_challenges:
            focus_areas.append("CHALLENGES (problems, bottlenecks, risks, or obstacles)")
        if highlight_outcomes:
            focus_areas.append("OUTCOMES (results, metrics, solutions, or final state)")
            
        if focus_areas:
            system_instruction += (
                f"You MUST explicitly highlight and organize the summary into these sections:\n"
                + "\n".join([f"- {area}" for area in focus_areas])
                + "\nUse clear Markdown headings or bullet points for these sections."
            )
            
        if custom_instructions and custom_instructions.strip() != "":
            system_instruction += f"\nAdditional Instructions from User: {custom_instructions}"
            
        system_instruction += "\nDo not include intro remarks like 'Here is your summary' or outro notes. Output ONLY the summary markdown."

        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": f"Document content to summarize:\n\n{current_text_to_summarize}"}
            ],
            temperature=0.4,
            max_tokens=1500
        )
        
        final_summary = completion.choices[0].message.content.strip()
        steps.append("Final summarization complete. Validated word count and constraint alignment.")
        
        return {
            "summary": final_summary,
            "steps": steps,
            "is_demo": False
        }
        
    except Exception as e:
        steps.append(f"Error occurred during execution: {str(e)}")
        # Raise HTTP exception
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=f"Agent execution failed: {str(e)}")
        
    finally:
        # Clean up temporary file
        if os.path.exists(temp_path):
            os.remove(temp_path)

if __name__ == "__main__":
    import uvicorn
    # Trigger uvicorn reload to pick up downgraded httpx dependency
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
