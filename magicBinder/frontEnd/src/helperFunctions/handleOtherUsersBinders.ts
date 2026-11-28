import { fetchOtherUsersBinders } from "../services/fetchOtherUsersBindersService";


export const handleOtherUsersBinders = async (
  otherUser_Id: string
) => {

  const result = await fetchOtherUsersBinders(otherUser_Id);

  if(!result) {
    return null
  }

  return result;
}