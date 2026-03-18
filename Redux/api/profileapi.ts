import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface UserProfile {
  id:        string;
  name:      string;
  email:     string;
  image:     string | null;
  bio:       string;
  location:  string;
  createdAt: string | null;
}

export interface UpdateProfilePayload {
  name?:     string;
  bio?:      string;
  location?: string;
}

export const profileApi = createApi({
  reducerPath: "profileApi",
  baseQuery:   fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes:    ["Profile"],
  endpoints:   (builder) => ({

    // GET /api/profile
    getProfile: builder.query<UserProfile, void>({
      query:        () => "/profile",
      providesTags: ["Profile"],
    }),

    // PATCH /api/profile
    updateProfile: builder.mutation<UserProfile, UpdateProfilePayload>({
      query: (body) => ({
        url:    "/profile",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Profile"], // auto-refetches getProfile after update
    }),

  }),
});

export const { useGetProfileQuery, useUpdateProfileMutation } = profileApi;