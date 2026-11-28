const BASE_URL = `${import.meta.env.VITE_API_URL}`;

export const logoutService = async (): Promise<void> => {

  const options: RequestInit = {
    method: "POST",
    credentials: "include",
  }

  const response = await fetch(`${BASE_URL}/users/logout`, options);

  if(!response.ok){
    throw new Error(`Logout failed: ${response.status}`);
  };

  return; 
}