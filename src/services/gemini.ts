import {
  PlantAnalysis,
  CropRecommendation,
  FertilizerRecommendation,
} from "../types";

async function apiRequest<T>(endpoint: string, body: unknown): Promise<T> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error || `AI request failed with status ${response.status}`
    );
  }

  return data as T;
}

export async function analyzePlantDisease(
  base64Image: string,
  mimeType: string
): Promise<PlantAnalysis> {
  return apiRequest<PlantAnalysis>("/api/ai/analyze-plant", {
    base64Image,
    mimeType,
  });
}

export async function getCropRecommendation(
  soilType: string,
  climate: string,
  location?: string
): Promise<CropRecommendation> {
  return apiRequest<CropRecommendation>("/api/ai/crop-recommendation", {
    soilType,
    climate,
    location,
  });
}

export async function getFertilizerRecommendation(
  crop: string,
  growthStage: string,
  soilCondition: string
): Promise<FertilizerRecommendation> {
  return apiRequest<FertilizerRecommendation>(
    "/api/ai/fertilizer-recommendation",
    {
      crop,
      growthStage,
      soilCondition,
    }
  );
}

export async function chatWithBhoomi(
  message: string,
  history: any[],
  imageData?: { base64: string; mimeType: string }
): Promise<string> {
  const result = await apiRequest<{ text: string }>("/api/ai/chat", {
    message,
    history,
    imageData,
  });

  return result.text;
}
