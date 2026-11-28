 import { useNavigate } from "react-router-dom";
 import { useAuthStore } from "../stores/useAuthStore";
 import { logoutService } from "../services/logoutService";

export const LogOutButton = () => {
  const logOutUser = useAuthStore((state) => state.logOutUser);
  const navigate = useNavigate();

  const logoutHandler = async () => {
    try {
      await logoutService();
    } catch (error) {
      console.error("Error:" + error);
    } finally {
      logOutUser();
      navigate("/");
    }
  }

  return (
    <button
      className="cursor-pointer"
      onClick={logoutHandler}
    >
      Log Out
    </button>
  )
}