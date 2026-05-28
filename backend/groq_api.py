import os
from typing import Optional
from groq import Groq
from dotenv import load_dotenv

# Load environment variables from .env file if present
load_dotenv()

def get_api_key() -> Optional[str]:
    """Retrieves the GROQ API key from the environment."""
    return os.environ.get("GROQ_API_KEY")

def get_groq_client() -> Optional[Groq]:
    """
    Returns an initialized Groq client instance if the API key is configured.
    Otherwise, returns None.
    """
    api_key = get_api_key()
    if not api_key or api_key.strip() == "":
        return None
    return Groq(api_key=api_key.strip())
