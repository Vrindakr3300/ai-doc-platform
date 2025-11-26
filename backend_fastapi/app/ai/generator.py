import httpx

from ..config import get_settings

settings = get_settings()


async def _generate_with_openai(topic: str, section_title: str) -> str:
    if not settings.openai_api_key:
        raise RuntimeError("OPENAI_API_KEY not set")
    system_prompt = (
        "You are an expert business analyst that writes structured, data-rich content."
    )
    user_prompt = f"Topic: {topic}\nSection: {section_title}\nProduce 2 paragraphs of insightful content."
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


async def _generate_with_gemini(topic: str, section_title: str) -> str:
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY not set")
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": f"Generate a detailed section for '{section_title}' discussing '{topic}'."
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


async def generate_section_content(topic: str, section_title: str) -> str:
    provider = settings.ai_provider.lower()
    if provider == "gemini":
        return await _generate_with_gemini(topic, section_title)
    return await _generate_with_openai(topic, section_title)

