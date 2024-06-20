// const DB_IP = process.env.REACT_APP_SERVERIP;
const AUTH_API = "localhost:8097";

export const login = async (username, password) => {
  // if (localStorage.getItem("token") !== null) {
  //   localStorage.removeItem("token");
  // }
  console.log(`http://${AUTH_API}/auth/signin`);
  try {
    const response = await fetch(
      // `http://${DB_IP}/auth/signin`
      `http://${AUTH_API}/auth/signin`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      }
    );

    if (response.ok) {
      const res = await response.json();
      console.log("token : ", res);
      await sessionStorage.setItem("token", res.token);
      await sessionStorage.setItem("tenantId", res.tenantId);
      await sessionStorage.setItem("username", username);
      // sessionStorage.setItem("expire", res.expire);
      return true;
    } else {
      const errorResponse = await response.json();
      throw new Error(errorResponse.message || "Failed to login");
    }
  } catch (error) {
    console.error("Login error:", error);
    return false;
  }
};

export const logout = (setUserData) => {
  sessionStorage.clear();
  // const navigate = useNavigate();
  // navigate("/login");
  // setUserData({});
};

export const isAuthenticated = () => {
  const token = sessionStorage.getItem("token");
  return !!token; // Returns true if token, false otherwise
};

export const extendTokenExpiration = async () => {
  try {
    const token = sessionStorage.getItem("token");
    if (!token) {
      await sessionStorage.clear();
      window.location.href = "/";
      return;
    }
    const response = await fetch(
      `http://${AUTH_API}/auth/extendTokenExpiration?token=${sessionStorage.getItem(
        "token"
      )}`
    );
    if (response.status === 403) {
      await sessionStorage.clear();
      window.location.href = "/";
      return;
    }
    if (!response.ok) {
      window.location.href = "/";
      return;
    }
    const newToken = await response.text();
    sessionStorage.removeItem("token");
    sessionStorage.setItem("token", newToken);
  } catch (error) {
    console.error(error);
  }
};

// export const handleFetchResponse = (response, redirectTo) => {
//   const navigate = useNavigate();
//   if (response.status === 403) {
//     navigate(redirectTo);
//     return;
//   }
//   return response.json();
// };
