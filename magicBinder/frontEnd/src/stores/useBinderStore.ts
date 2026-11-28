import { create } from "zustand";
import { fetchBindersResponse } from "../services/fetchBindersService";
import type { binderStoreType, cardBinderSummary } from "../types/binderTypes";
import { updateBinderServiceResponse } from "../services/updateBinderService";

export const useBinderStore = create<binderStoreType>((set) => ({ 
  binders: [],
  fetchBinders: async () => {
    try {
      const fetchedBinders = await fetchBindersResponse();

      if(!fetchedBinders || !fetchedBinders.success) {
        return false
      }

      set({ binders:fetchedBinders.binderObjects });

      return true

    } catch (error) {
      if(!(error instanceof Error)) {
        return
      }
      console.error(error.message);
    }
  },
  addBinder: (binder: cardBinderSummary) => {
    set((state) => ({ binders: [...state.binders, binder] }));
  },
  binderImage: "",
  setBinderImage: (newBinderImage: string) => set({ binderImage: newBinderImage }),
  updateBinderImage: async (
    binderName: string,
    newBinderImage: string,
    setMessage: (newMessage: string) => void,
  ) => {
    try {
      const response = await updateBinderServiceResponse(binderName, newBinderImage);

      if(!response) {
        return
      }

      setMessage("Binder Image Changed.");
    } catch (error) {

      if(!(error instanceof Error)) {
        return
      }
      console.error(error.message);
      setMessage("Could not Change Binder Image.");
    }
  }
}))