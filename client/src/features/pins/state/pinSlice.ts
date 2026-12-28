import { createSlice } from "@reduxjs/toolkit";
import {
  fetchFeed,
  fetchPin,
  fetchSimilar,
  searchPins,
  createPin,
  deletePin,
  type Pin,
} from "./pinAction";

interface PinState {
  feed: Pin[];
  nextCursor: string | null;
  feedDone: boolean;
  feedLoading: boolean;
  feedError: string | null;
  current: Pin | null;
  similar: Pin[];
  results: Pin[];
  pinLoading: boolean;
  searchLoading: boolean;
  saving: boolean;
  error: string | null; // pin detail, search and upload
  // ids of the latest requests, to ignore stale responses
  activePinId: string;
  pinRequest: string;
  searchRequest: string;
}

const initialState: PinState = {
  feed: [],
  nextCursor: null,
  feedDone: false,
  feedLoading: false,
  feedError: null,
  current: null,
  similar: [],
  results: [],
  pinLoading: false,
  searchLoading: false,
  saving: false,
  error: null,
  activePinId: "",
  pinRequest: "",
  searchRequest: "",
};

const pinSlice = createSlice({
  name: "pins",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeed.pending, (state) => {
        state.feedLoading = true;
        state.feedError = null;
      })
      .addCase(fetchFeed.fulfilled, (state, { payload }) => {
        const seen = new Set(state.feed.map((p) => p._id));
        state.feed.push(...payload.pins.filter((p) => !seen.has(p._id)));
        const stalled =
          payload.nextCursor !== null && payload.nextCursor === state.nextCursor;
        state.nextCursor = payload.nextCursor;
        state.feedDone = payload.nextCursor === null || stalled;
        state.feedLoading = false;
      })
      .addCase(fetchFeed.rejected, (state, { error }) => {
        state.feedLoading = false;
        state.feedError = error.message ?? "Could not load pins";
      })

      .addCase(fetchPin.pending, (state, { meta }) => {
        state.activePinId = meta.arg;
        state.pinRequest = meta.requestId;
        state.current = null;
        state.similar = [];
        state.pinLoading = true;
        state.error = null;
      })
      .addCase(fetchPin.fulfilled, (state, { payload, meta }) => {
        if (meta.requestId !== state.pinRequest) return;
        state.current = payload;
        state.pinLoading = false;
      })
      .addCase(fetchPin.rejected, (state, { error, meta }) => {
        if (meta.requestId !== state.pinRequest) return;
        state.pinLoading = false;
        state.error = error.message ?? "Pin not found";
      })
      .addCase(fetchSimilar.fulfilled, (state, { payload, meta }) => {
        if (meta.arg !== state.activePinId) return;
        state.similar = payload;
      })

      .addCase(searchPins.pending, (state, { meta }) => {
        state.searchRequest = meta.requestId;
        state.results = [];
        state.searchLoading = true;
        state.error = null;
      })
      .addCase(searchPins.fulfilled, (state, { payload, meta }) => {
        if (meta.requestId !== state.searchRequest) return;
        state.results = payload;
        state.searchLoading = false;
      })
      .addCase(searchPins.rejected, (state, { error, meta }) => {
        if (meta.requestId !== state.searchRequest) return;
        state.searchLoading = false;
        state.error = error.message ?? "Search failed";
      })

      .addCase(createPin.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createPin.fulfilled, (state, { payload }) => {
        if (!state.feed.some((p) => p._id === payload._id)) {
          state.feed.unshift(payload);
        }
        state.saving = false;
      })
      .addCase(createPin.rejected, (state, { error }) => {
        state.saving = false;
        state.error = error.message ?? "Upload failed";
      })

      .addCase(deletePin.fulfilled, (state, { payload }) => {
        const keep = (p: Pin) => p._id !== payload;
        state.feed = state.feed.filter(keep);
        state.results = state.results.filter(keep);
        state.similar = state.similar.filter(keep);
        if (state.current?._id === payload) state.current = null;
      });
  },
});

export default pinSlice.reducer;
