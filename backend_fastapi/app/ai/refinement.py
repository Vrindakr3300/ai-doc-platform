import httpx

from ..config import get_settings

settings = get_settings()


async def _refine_with_openai(original_text: str, refinement_prompt: str) -> str:
    if not settings.openai_api_key:
        raise RuntimeError("OPENAI_API_KEY not set")
    system_prompt = "You are an expert editor that follows user refinement guidance precisely."
    user_prompt = (
        f"Original Text:\n{original_text}\n\nInstruction: {refinement_prompt}\n"
        "Return edited text only."
    )
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {settings.openai_api_key}",
    }
    payload = {
        "model": settings.ai_model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }
    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            "https://api.openai.com/v1/chat/completions", headers=headers, json=payload
        )
        response.raise_for_status()
        data = response.json()
    return data["choices"][0]["message"]["content"].strip()


async def _refine_with_gemini(original_text: str, refinement_prompt: str) -> str:
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY not set")
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": f"Edit the following text.\n\nText:\n{original_text}\n\nInstruction: {refinement_prompt}"
                    }
                ]
            }
        ]
    }
    params = {"key": settings.gemini_api_key}
    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent"
    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(url, params=params, json=payload)
        response.raise_for_status()
        data = response.json()
    return data["candidates"][0]["content"]["parts"][0]["text"].strip()


async def refine_content(original_text: str, refinement_prompt: str) -> str:
    provider = settings.ai_provider.lower()
    if provider == "gemini":
        return await _refine_with_gemini(original_text, refinement_prompt)
    return await _refine_with_openai(original_text, refinement_prompt)


