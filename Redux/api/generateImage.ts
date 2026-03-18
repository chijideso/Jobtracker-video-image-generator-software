import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type ImageModel   = "openai" | "pollinations";
export type ImageSize    = "1024x1024" | "1792x1024" | "1024x1792";
export type ImageQuality = "standard" | "hd";
export type ImageStyle   = "vivid" | "natural";

export interface GenerateImageRequest {
  prompt:   string;
  model?:   ImageModel;
  size?:    ImageSize;
  quality?: ImageQuality;
  style?:   ImageStyle;
}

export interface GenerateImageResponse {
  url:             string;
  revised_prompt?: string; // DALL-E 3 returns an improved version of your prompt
  model:           string;
}

export const generateApi = createApi({
  reducerPath: "generateApi",
  baseQuery:   fetchBaseQuery({ baseUrl: "/api" }),
  endpoints:   (builder) => ({
    generateImage: builder.mutation<GenerateImageResponse, GenerateImageRequest>({
      query: (body) => ({
        url:    "/generate/image",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const { useGenerateImageMutation } = generateApi;