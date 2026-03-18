import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type VideoModel   = "sora-2" | "sora-2-pro";
export type VideoSeconds = "4" | "8" | "12";
export type VideoSize    = "720x1280" | "1280x720" | "1024x1792" | "1792x1024";

export interface StartVideoRequest {
  prompt:   string;
  model?:   VideoModel;
  seconds?: VideoSeconds;
  size?:    VideoSize;
}

export interface VideoJobResponse {
  jobId:    string;
  status:   "queued" | "in_progress" | "completed" | "failed";
  progress: number;
  error?:   string | null;
}

export const generateVideoApi = createApi({
  reducerPath: "generateVideoApi",
  baseQuery:   fetchBaseQuery({ baseUrl: "/api/generate" }),
  endpoints:   (builder) => ({
    startVideo: builder.mutation<VideoJobResponse, StartVideoRequest>({
      query: (body) => ({ url: "/video", method: "POST", body }),
    }),
    pollVideo: builder.query<VideoJobResponse, string>({
      query: (jobId) => `/video?jobId=${jobId}`,
    }),
  }),
});

export const { useStartVideoMutation, usePollVideoQuery } = generateVideoApi;
