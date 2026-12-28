import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "@/app/store";
import { pinsApi, type FeedPage } from "../api/pins.api";

export type { Pin } from "../api/pins.api"; // so pinSlice.ts needs no change

export const fetchFeed = createAsyncThunk<FeedPage, void, { state: RootState }>(
  "pins/feed",
  (_, { getState }) => pinsApi.getFeed(getState().pins.nextCursor),
  {
    condition: (_, { getState }) => {
      const { feedLoading, feedDone } = getState().pins;
      return !feedLoading && !feedDone;
    },
  },
);

export const fetchPin = createAsyncThunk("pins/one", (id: string) =>
  pinsApi.getById(id),
);

export const fetchSimilar = createAsyncThunk("pins/similar", (id: string) =>
  pinsApi.getSimilar(id),
);

export const searchPins = createAsyncThunk("pins/search", (q: string) =>
  pinsApi.search(q),
);

export const createPin = createAsyncThunk("pins/create", (form: FormData) =>
  pinsApi.create(form),
);

export const deletePin = createAsyncThunk("pins/delete", async (id: string) => {
  await pinsApi.remove(id);
  return id;
});
