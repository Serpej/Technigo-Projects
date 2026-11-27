import { authFetch } from "../helperFunctions/authFetch";
import type { DeleteCardFromBinder } from "../types/responses";

const BASE_URL = `${import.meta.env.VITE_API_URL}`;

export const deleteCardFromBinderResponse = async (
  binderName: string,
  cardId: string,
  _accessToken: string
) => {

  const options: RequestInit = {
    method: "DELETE",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      binderName: binderName,
      cardId: cardId,
    })
  }

  try {
    const response = await authFetch(`${BASE_URL}/binders/${binderName}/cards/${cardId}`, options);

    if(!response.ok) {
      const errorData = await response.json();
      
      if(!errorData.error) {
        throw new Error(`http error: ${response.status}`);
      }

      throw new Error(`${errorData.message} ${errorData.error}`);
    }
    const result: DeleteCardFromBinder = await response.json();
    
    return result

  } catch (error) {
      console.log(error);
      throw error;
  }

}