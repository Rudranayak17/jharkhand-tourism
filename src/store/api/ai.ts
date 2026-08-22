import { apiSlice } from "../initalState";

export type AiChatTrip = {
  id: string;
  reason: string;
  title: string;
  state: string;
  price: number;
  category: string;
};

export type AiFilters = {
  category?: string | null;
  destination?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  amenities?: string[];
  search?: string | null;
  date?: string | null;
};

export type AiChatResponse = {
  success: boolean;
  reply: string;
  suggestions: string[];
  trips: AiChatTrip[];
  navigate: string | null;
  filters: AiFilters;
  model?: string;
};

export type AiRecommendTrip = AiChatTrip & { score?: number };

export type AiRecommendResponse = {
  success: boolean;
  headline: string;
  trips: AiRecommendTrip[];
};

export type AiParseFiltersResponse = {
  success: boolean;
  filters: AiFilters;
  summary: string;
};

const aiApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    aiChat: builder.mutation<
      AiChatResponse,
      {
        message: string;
        history?: { role: "user" | "assistant"; content: string }[];
        page?: string;
        tripId?: string;
      }
    >({
      query: (body) => ({
        url: "/api/v1/ai/chat",
        method: "POST",
        body,
      }),
    }),
    aiRecommend: builder.mutation<
      AiRecommendResponse,
      {
        vibe?: string;
        destination?: string;
        budget?: string;
        partySize?: string;
        tripId?: string;
        notes?: string;
        count?: number;
      }
    >({
      query: (body) => ({
        url: "/api/v1/ai/recommend",
        method: "POST",
        body,
      }),
    }),
    aiParseFilters: builder.mutation<AiParseFiltersResponse, { query: string }>({
      query: (body) => ({
        url: "/api/v1/ai/parse-filters",
        method: "POST",
        body,
      }),
    }),
  }),
  overrideExisting: true,
});

export const {
  useAiChatMutation,
  useAiRecommendMutation,
  useAiParseFiltersMutation,
} = aiApi;
