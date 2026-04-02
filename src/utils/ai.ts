import { AiSuggestionResult, RawAiSceneResponse } from "../types";
import {
  buildSceneFromAiResponse,
  normalizeColors,
  normalizeInterval,
} from "./scene";

const DEFAULT_MODEL = "mistralai/Mistral-7B-Instruct-v0.3";

const fallbackSuggestion = (taskType: string): RawAiSceneResponse => {
  const lowered = taskType.toLowerCase();

  if (/(code|debug|ship|backend|frontend|deep)/.test(lowered)) {
    return {
      interval_minutes: 50,
      sounds: [
        { id: "rain", volume: 0.58 },
        { id: "white_noise", volume: 0.36 },
        { id: "lofi", volume: 0.18 },
      ],
      gradient_colors: ["#0f172a", "#1e293b", "#334155"],
      overlay_type: "particles",
    };
  }

  if (/(read|study|research|learn)/.test(lowered)) {
    return {
      interval_minutes: 25,
      sounds: [
        { id: "forest", volume: 0.36 },
        { id: "fire", volume: 0.22 },
        { id: "wind", volume: 0.15 },
      ],
      gradient_colors: ["#111827", "#1f2937", "#374151"],
      overlay_type: "grain",
    };
  }

  if (/(write|draft|essay|journal|content)/.test(lowered)) {
    return {
      interval_minutes: 50,
      sounds: [
        { id: "cafe", volume: 0.42 },
        { id: "lofi", volume: 0.33 },
        { id: "fire", volume: 0.2 },
      ],
      gradient_colors: ["#312e81", "#4338ca", "#0f766e"],
      overlay_type: "clouds",
    };
  }

  return {
    interval_minutes: 50,
    sounds: [
      { id: "rain", volume: 0.42 },
      { id: "wind", volume: 0.18 },
    ],
    gradient_colors: ["#0f172a", "#1e293b", "#475569"],
    overlay_type: "particles",
  };
};

const extractJson = (content: string) => {
  const fencedMatch = content.match(/```json\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1];
  }

  const firstBrace = content.indexOf("{");
  const lastBrace = content.lastIndexOf("}");

  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return content.slice(firstBrace, lastBrace + 1);
  }

  return content;
};

const normalizeAiPayload = (payload: Partial<RawAiSceneResponse>): RawAiSceneResponse => ({
  interval_minutes: normalizeInterval(payload.interval_minutes ?? 50),
  sounds: Array.isArray(payload.sounds) ? payload.sounds : [],
  gradient_colors: normalizeColors(payload.gradient_colors) as RawAiSceneResponse["gradient_colors"],
  overlay_type:
    payload.overlay_type === "particles" ||
    payload.overlay_type === "clouds" ||
    payload.overlay_type === "grain" ||
    payload.overlay_type === "none"
      ? payload.overlay_type
      : "particles",
});

export const requestAiSceneSuggestion = async (
  taskType: string,
): Promise<AiSuggestionResult> => {
  const token = import.meta.env.VITE_HF_API_TOKEN;
  const model = import.meta.env.VITE_HF_MODEL ?? DEFAULT_MODEL;

  if (!token) {
    return {
      scene: buildSceneFromAiResponse(fallbackSuggestion(taskType), taskType),
      notice: "Using the local scene heuristic. Add VITE_HF_API_TOKEN to enable Hugging Face suggestions.",
    };
  }

  const prompt = [
    "System: you are a focus environment assistant. return only valid json.",
    `User: suggest a focus scene for "${taskType}". include: interval_minutes, sounds (array with volumes), gradient_colors (3 hex), overlay_type.`,
  ].join("\n");

  try {
    const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 220,
          return_full_text: false,
          temperature: 0.35,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Hugging Face request failed with ${response.status}`);
    }

    const payload = await response.json();
    const rawText = Array.isArray(payload)
      ? payload[0]?.generated_text ?? ""
      : payload.generated_text ?? "";
    const parsed = JSON.parse(extractJson(rawText)) as Partial<RawAiSceneResponse>;

    return {
      scene: buildSceneFromAiResponse(normalizeAiPayload(parsed), taskType),
    };
  } catch (error) {
    return {
      scene: buildSceneFromAiResponse(fallbackSuggestion(taskType), taskType),
      notice:
        error instanceof Error
          ? `${error.message}. Showing a local fallback scene instead.`
          : "Falling back to a local focus scene suggestion.",
    };
  }
};
