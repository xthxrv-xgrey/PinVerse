import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/app/store";
import {
  createPin,
  deletePin,
  fetchFeed,
  fetchPin,
  fetchSimilar,
  searchPins,
} from "../state/pinAction";

export const usePins = () => {
  const dispatch = useDispatch<AppDispatch>();
  const pins = useSelector((state: RootState) => state.pins);

  return {
    ...pins,
    loadFeed: useCallback(() => dispatch(fetchFeed()), [dispatch]),
    loadPin: useCallback(
      (id: string) => {
        dispatch(fetchPin(id));
        dispatch(fetchSimilar(id));
      },
      [dispatch],
    ),
    search: useCallback((q: string) => dispatch(searchPins(q)), [dispatch]),
    addPin: useCallback(
      (form: FormData) => dispatch(createPin(form)).unwrap(),
      [dispatch],
    ),
    removePin: useCallback(
      (id: string) => dispatch(deletePin(id)).unwrap(),
      [dispatch],
    ),
  };
};
