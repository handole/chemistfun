"""AI Generator Service: Melakukan panggilan HTTP async ke Google Gemini API."""
import asyncio
import json
import logging
import re
from typing import Any, Dict, List, Optional

import httpx

from app.core.config import (
    GEMINI_API_KEY,
    GEMINI_FALLBACK_MODEL,
    GEMINI_MODEL,
)
from app.services.prompt_engine import PromptEngine

logger = logging.getLogger(__name__)
_RETRYABLE_STATUS_CODES = {429, 500, 502, 503, 504}


class _RetryableGeminiError(RuntimeError):
    """Error sementara dari Gemini API yang layak dicoba ulang atau di-fallback."""


class AIGenerator:
    @staticmethod
    def _clean_json_text(text: str) -> str:
        """Membersihkan markdown backtick ```json ... ``` dari respons LLM jika ada."""
        text = text.strip()
        match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text)
        if match:
            return match.group(1).strip()
        return text

    @staticmethod
    def _normalize_model_name(model_name: str) -> str:
        return model_name.strip().replace("gemini/", "").replace("models/", "")

    @staticmethod
    def _extract_gemini_text(data: Dict[str, Any]) -> str:
        try:
            parts = data["candidates"][0]["content"]["parts"]
            text_parts = [
                p["text"]
                for p in parts
                if isinstance(p, dict) and "text" in p and not p.get("thought")
            ]
            if text_parts:
                return "\n".join(text_parts)
            return parts[0]["text"]
        except (KeyError, IndexError, TypeError) as err:
            raise RuntimeError(f"Gagal mem-parsing format respons Gemini: {str(err)}") from err

    @classmethod
    async def _request_gemini_once(
        cls,
        client: httpx.AsyncClient,
        model_name: str,
        payload: Dict[str, Any],
    ) -> str:
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{model_name}:generateContent?key={GEMINI_API_KEY}"
        )
        try:
            response = await client.post(url, json=payload)
        except httpx.RequestError as err:
            raise _RetryableGeminiError(f"Koneksi ke Gemini API gagal ({model_name}): {err}") from err

        if response.status_code != 200:
            message = f"Gemini API Error [{response.status_code}] ({model_name}): {response.text}"
            if response.status_code in _RETRYABLE_STATUS_CODES:
                raise _RetryableGeminiError(message)
            raise RuntimeError(message)

        return cls._extract_gemini_text(response.json())

    @classmethod
    async def _call_gemini(
        cls,
        system_instruction: str,
        user_prompt: str,
        response_mime_type: Optional[str] = None,
    ) -> str:
        """Panggilan async ke REST API Google Gemini dengan retry & fallback model otomatis."""
        if not GEMINI_API_KEY:
            raise ValueError(
                "GEMINI_API_KEY belum dikonfigurasi pada file environment (.env)."
            )
        if not GEMINI_MODEL:
            raise ValueError(
                "GEMINI_MODEL belum dikonfigurasi pada file environment (.env)."
            )

        primary_model = cls._normalize_model_name(GEMINI_MODEL)
        models_to_try: List[str] = [primary_model]
        if GEMINI_FALLBACK_MODEL:
            fallback_model = cls._normalize_model_name(GEMINI_FALLBACK_MODEL)
            if fallback_model and fallback_model != primary_model:
                models_to_try.append(fallback_model)

        gen_config: Dict[str, Any] = {
            "temperature": 0.4,
        }
        if response_mime_type:
            gen_config["responseMimeType"] = response_mime_type

        payload = {
            "contents": [
                {
                    "role": "user",
                    "parts": [{"text": f"{system_instruction}\n\n{user_prompt}"}],
                }
            ],
            "generationConfig": gen_config,
        }

        last_error: Optional[Exception] = None
        async with httpx.AsyncClient(timeout=25.0) as client:
            for model_idx, model_name in enumerate(models_to_try):
                max_attempts = 2 if model_idx == 0 else 1
                for attempt in range(1, max_attempts + 1):
                    try:
                        return await cls._request_gemini_once(client, model_name, payload)
                    except _RetryableGeminiError as err:
                        last_error = err
                        logger.warning(
                            "Gemini attempt %d/%d failed for %s: %s",
                            attempt,
                            max_attempts,
                            model_name,
                            err,
                        )
                        if attempt < max_attempts:
                            await asyncio.sleep(1.0)

        raise last_error or RuntimeError("Gagal memanggil Gemini API.")

    @classmethod
    async def generate_json(cls, system_instruction: str, user_prompt: str) -> Dict[str, Any]:
        """Panggil Gemini API dan pastikan return valid dictionary JSON."""
        raw_text = await cls._call_gemini(
            system_instruction, user_prompt, response_mime_type="application/json"
        )

        cleaned = cls._clean_json_text(raw_text)
        try:
            return json.loads(cleaned)
        except json.JSONDecodeError as e:
            raise RuntimeError(f"AI mengembalikan respons yang bukan JSON valid: {cleaned}") from e

    @classmethod
    async def generate_material(
        cls,
        topic: str,
        module_title: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Menghasilkan artikel materi kimia terstruktur via AI."""
        prompt_data = PromptEngine.build_material_generation_prompt(
            topic=topic,
            module_title=module_title,
        )
        return await cls.generate_json(
            system_instruction=prompt_data["system_instruction"],
            user_prompt=prompt_data["user_prompt"],
        )

    @classmethod
    async def generate_virtual_lab(
        cls,
        teacher_prompt: str,
        material_title: Optional[str] = None,
        material_content: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Menghasilkan konfigurasi lab virtual kimia berbasis prompt guru."""
        prompt_data = PromptEngine.build_lab_generation_prompt(
            teacher_prompt=teacher_prompt,
            material_title=material_title,
            material_content=material_content,
        )
        return await cls.generate_json(
            system_instruction=prompt_data["system_instruction"],
            user_prompt=prompt_data["user_prompt"],
        )

    @classmethod
    async def ask_chembot(cls, question: str) -> str:
        """Menjawab pertanyaan siswa melalui Kimi AI Tutor via Google Gemini API."""
        prompt_data = PromptEngine.build_tutor_prompt(question)
        return await cls._call_gemini(
            prompt_data["system_instruction"], prompt_data["user_prompt"]
        )
