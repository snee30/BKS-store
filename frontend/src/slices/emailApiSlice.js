// src/slices/emailApiSlice.js
import { apiSlice } from "./apiSlice";

export const emailApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    sendPurchaseCampaign: builder.mutation({
      query: () => ({
        url: "/api/v1/send-purchase-campaign", // your backend route
        method: "POST",
      }),
    }),
  }),
});

export const { useSendPurchaseCampaignMutation } = emailApiSlice;
