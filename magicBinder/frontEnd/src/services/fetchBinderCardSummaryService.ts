import { authFetch } from "../helperFunctions/authFetch";
import type { cardBinderResponse } from "../types/binderTypes";

const BASE_URL =`${import.meta.env.VITE_API_URL}`;


export const fetchBinderCardSummaryService = async (
  binderId: string,
  _accesstoken: string
) => {
  
  const options: RequestInit = {
    method: "GET",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
    },
  }

  try {
  
    const response = await authFetch(`${BASE_URL}/binders/${binderId}`, options);
    
    if(!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `http error: ${response.status}`);
    }

    const binderCardSummaries: cardBinderResponse = await response.json();
    
    if(!binderCardSummaries.success) {
      return null
    }
    
    return binderCardSummaries

  } catch (error) {
    console.log(error);
    throw error
  }
}