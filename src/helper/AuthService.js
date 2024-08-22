import axios from "axios";
import AES from "crypto-js/aes";
import Utf8 from "crypto-js/enc-utf8";
import { Navigate } from "react-router-dom";

// const DB_IP = process.env.REACT_APP_SERVERIP;

const AUTH_API = process.env.REACT_APP_AUTHSERVICE;
const USERMODULE_API = process.env.REACT_APP_USERMODULE;
const secretKey =
  "a8F4m9Jk1Tz2Xy7L6R5Pk3D8Ws0Nv4Gh2Uz9Bk6Qw5Ty1Vz8Jk4Mn2Qw3Er5Tg7";

export const decryptTokenId = (encryptedTokenId) => {
  if (!encryptedTokenId) return;
  const decryptedBytes = AES.decrypt(encryptedTokenId, secretKey);
  const decrypted = decryptedBytes.toString(Utf8);
  console.log("Decrypted tenantid:", decrypted);
  return decrypted;
};

export const encryptTokenId = (value) => {
  const encrypted = AES.encrypt(value, secretKey).toString();
  console.log("Encrypted tenantid:", encrypted);
  return encrypted;
};

export const login = async (username, password) => {
  console.log(`${AUTH_API}/auth/signin`);
  try {
    const response = await axios.post(`${AUTH_API}/auth/signin`, {
      username,
      password,
    });

    if (response.status === 200) {
      const res = response.data;
      console.log("token : ", res);

      const encryptedTenantId = AES.encrypt(res.tenantId, secretKey).toString();
      console.log("Encrypted tenantid : ", encryptedTenantId);

      const encryptedUserName = AES.encrypt(username, secretKey).toString();
      console.log("Encrypted username : ", encryptedUserName);

      console.log("decrypted tenentid : ", decryptTokenId(encryptedTenantId));
      console.log("decrypted username : ", decryptTokenId(encryptedUserName));

      // await sessionStorage.setItem("token", res.token);
      await sessionStorage.setItem("token", res.token);
      await sessionStorage.setItem(
        process.env.REACT_APP_TENANTID,
        encryptedTenantId
      );
      await sessionStorage.setItem(
        process.env.REACT_APP_USERID,
        encryptedUserName
      );

      await localStorage.setItem(
        process.env.REACT_APP_USERID,
        encryptedUserName
      );

      console.log("res : : ", res);

      return res.user;
    } else {
      throw new Error("Failed to login");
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
      sessionStorage.clear();
      window.location.href = "/";
      return;
    }
    const response = await axios.get(`${AUTH_API}/auth/extendTokenExpiration`, {
      params: { token },
    });
    if (response.status === 403) {
      sessionStorage.clear();
      window.location.href = "/";
      return;
    }
    if (!response.data) {
      window.location.href = "/";
      return;
    }
    const newToken = response.data;
    sessionStorage.setItem("token", newToken);
  } catch (error) {
    console.error(error);
    window.location.href = "/";
  }
};

export const passwordUpdateHandler = async (
  userId,
  oldPassword,
  newPassword,
  tenantId
) => {
  try {
    const response = await axios.get(
      `${USERMODULE_API}/usermodule/changepassworduserdashboard`,
      {
        params: {
          userId,
          oldPassword,
          newPassword,
          tenantId,
        },
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    );
    console.log("=====Change=====", response.data);
    // setTimeout(() => {
    //   window.location.href = "/";
    // }, 1000);
    // window.location.reload();
    return response.data;
  } catch (error) {
    console.error("Error updating password:", error);
  }
  return null;
};
