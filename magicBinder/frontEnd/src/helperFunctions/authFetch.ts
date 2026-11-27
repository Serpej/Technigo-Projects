import { useAuthStore } from "../stores/useAuthStore";
import { refreshService } from "../services/refreshService";

export const authFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<Response> => {

  const sendRequest = (token: string): Promise<Response> => {
    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${token}`);

    return fetch(url, { ...options, headers, credentials: "include" });
  }

  const {accessToken, setAccessToken, logOutUser} = useAuthStore.getState();

  const response = await sendRequest(accessToken);

  if(response.status !== 401) {
    return response;
  }

  const refreshed = await refreshService();

  if(!refreshed) {
    logOutUser();
    return response;
  }
  
  setAccessToken(refreshed.accessToken);

  return sendRequest(refreshed.accessToken);
}