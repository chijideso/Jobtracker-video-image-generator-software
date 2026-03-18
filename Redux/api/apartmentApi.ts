import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface ApartmentLocation {
  address: string;
  city:    string;
  state:   string;
  country: string;
}

export interface ApartmentContact {
  name:      string;
  phone:     string;
  email:     string;
  whatsapp?: string;
}

export interface Apartment {
  id:          string;
  userId:      string;
  title:       string;
  description: string;
  price:       number;
  priceType:   "monthly" | "yearly" | "nightly";
  location:    ApartmentLocation;
  images:      string[];
  type:        "apartment" | "house" | "studio" | "duplex" | "room";
  bedrooms:    number;
  bathrooms:   number;
  amenities:   string[];
  contact:     ApartmentContact;
  isAvailable: boolean;
  isFeatured:  boolean;
  createdAt:   string;
}

export interface ApartmentFilters {
  city?:     string;
  type?:     string;
  minPrice?: string;
  maxPrice?: string;
  page?:     number;
}

export interface ApartmentsResponse {
  apartments: Apartment[];
  total:      number;
  page:       number;
  totalPages: number;
}

export type CreateApartmentPayload = Omit<Apartment,
  "id" | "userId" | "isFeatured" | "createdAt"
>;

// ── API slice ─────────────────────────────────────────────────────────────────
export const apartmentApi = createApi({
  reducerPath: "apartmentApi",
  baseQuery:   fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes:    ["Apartment", "MyApartments"],
  endpoints:   (builder) => ({

    // Public listings
    getApartments: builder.query<ApartmentsResponse, ApartmentFilters>({
      query: (filters = {}) => ({
        url:    "/apartments",
        params: filters,
      }),
      providesTags: ["Apartment"],
    }),

    // Single listing
    getApartment: builder.query<Apartment, string>({
      query: (id) => `/apartments/${id}`,
      providesTags: (_, __, id) => [{ type: "Apartment", id }],
    }),

    // Landlord's own listings
    getMyApartments: builder.query<Apartment[], void>({
      query:        () => "/apartments/mine",
      providesTags: ["MyApartments"],
    }),

    // Create
    createApartment: builder.mutation<Apartment, CreateApartmentPayload>({
      query: (body) => ({ url: "/apartments", method: "POST", body }),
      invalidatesTags: ["Apartment", "MyApartments"],
    }),

    // Update
    updateApartment: builder.mutation<Apartment, { id: string } & Partial<Apartment>>({
      query: ({ id, ...body }) => ({ url: `/apartments/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Apartment", "MyApartments"],
    }),

    // Delete
    deleteApartment: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({ url: `/apartments/${id}`, method: "DELETE" }),
      invalidatesTags: ["Apartment", "MyApartments"],
    }),

  }),
});

export const {
  useGetApartmentsQuery,
  useGetApartmentQuery,
  useGetMyApartmentsQuery,
  useCreateApartmentMutation,
  useUpdateApartmentMutation,
  useDeleteApartmentMutation,
} = apartmentApi;