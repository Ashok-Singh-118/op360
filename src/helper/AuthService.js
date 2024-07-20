import AES from "crypto-js/aes";
import Utf8 from "crypto-js/enc-utf8";

// const DB_IP = process.env.REACT_APP_SERVERIP;

const AUTH_API = "localhost:8097";
const secretKey =
  "a8F4m9Jk1Tz2Xy7L6R5Pk3D8Ws0Nv4Gh2Uz9Bk6Qw5Ty1Vz8Jk4Mn2Qw3Er5Tg7";

// const AesEncryption = require("aes-encryption");
// const aes = new AesEncryption();
// aes.setSecretKey(
//   "a8F4m9Jk1Tz2Xy7L6R5Pk3D8Ws0Nv4Gh2Uz9Bk6Qw5Ty1Vz8Jk4Mn2Qw3Er5Tg7"
// );
// // Note: secretKey must be 64 length of only valid HEX characters, 0-9, A, B, C, D, E and F
// const encrypted = aes.encrypt("some-plain-text");

export const decryptTokenId = (encryptedTokenId) => {
  if (
    encryptedTokenId === null ||
    encryptedTokenId === undefined ||
    encryptedTokenId === ""
  )
    return;
  const decryptedBytes = AES.decrypt(encryptedTokenId, secretKey);
  const decrypted = decryptedBytes.toString(Utf8);
  console.log("Decrypted tenantid:", decrypted);
  return decrypted;
};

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

      const encryptedTenantId = AES.encrypt(res.tenantId, secretKey).toString();
      console.log("Encrypted tenantid : ", encryptedTenantId);

      const encryptedUserName = AES.encrypt(username, secretKey).toString();
      console.log("Encrypted username : ", encryptedUserName);

      console.log("decrypted tenentid : ", decryptTokenId(encryptedTenantId));
      console.log("decrypted username : ", decryptTokenId(encryptedUserName));

      await sessionStorage.setItem("token", res.token);
      await sessionStorage.setItem("tenantId", encryptedTenantId);
      await sessionStorage.setItem("username", encryptedUserName);

      console.log("res : : ", res);

      return res.user;
    } else {
      const errorResponse = await response.json();
      throw new Error(errorResponse.message || "Failed to login");
    }
  } catch (error) {
    console.error("Login error:", error);
    return null;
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
