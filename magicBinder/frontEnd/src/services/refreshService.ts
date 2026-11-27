import type { RefreshResponse } from "../types/responses";

const BASE_URL =`${import.meta.env.VITE_API_URL}`;

export const refreshService = async (): Promise<RefreshResponse | null> => {
  
  const options: RequestInit = {
    method: "POST",
    credentials: "include"    
  }

  try {
    const response = await fetch(`${BASE_URL}/users/refresh`, options);

    if(!response.ok) {
      return null;
    }
    
    return await response.json();

  } catch(error) {
    console.error("Error: " + error);
    return null;
  }
}