// Import necessary libraries
import axios from "axios"; // Library to make HTTP requests
import AES from "crypto-js/aes"; // Library for encrypting and decrypting data
import Utf8 from "crypto-js/enc-utf8"; // Library to handle string encoding
import { getTenantID } from "../UserModuleUpdated/UsermoduleApi";

// Define the API endpoints for authentication and user module
const AUTH_API = process.env.REACT_APP_AUTHSERVICE; // Auth service URL
const USERMODULE_API = process.env.REACT_APP_USERMODULE; // User module URL

// Secret key for encrypting and decrypting data
const secretKey =
  "a8F4m9Jk1Tz2Xy7L6R5Pk3D8Ws0Nv4Gh2Uz9Bk6Qw5Ty1Vz8Jk4Mn2Qw3Er5Tg7";

// Function to decrypt an encrypted token ID
export const decryptTokenId = (encryptedTokenId) => {
  // Check if there is no token to decrypt
  if (!encryptedTokenId) return; // If there's no token, do nothing

  // Decrypt the token using the secret key
  const decryptedBytes = AES.decrypt(encryptedTokenId, secretKey);
  const decrypted = decryptedBytes.toString(Utf8); // Convert decrypted data to string

  return decrypted; // Return the decrypted token
};

// Function to encrypt a token ID
export const encryptTokenId = (value) => {
  // Encrypt the provided value using the secret key
  const encrypted = AES.encrypt(value, secretKey).toString();
  return encrypted; // Return the encrypted value
};

// Function to log in a user
export const login = async (username, password, tenantId) => {
  // console.log("tenantId while login : ", tenantId); // Log the tenant ID for debugging

  try {
    // Send a POST request to the authentication service to log in
    const response = await axios.post(`${AUTH_API}/auth/signin`, {
      username, // Send the username
      password, // Send the password
      tenantId, // Send the tenant ID
    });

    // Check if the response indicates a successful login
    if (response.status === 200) {
      const res = response.data; // Get the response data

      // Encrypt the tenant ID and username for storage
      const encryptedTenantId = AES.encrypt(res.tenantId, secretKey).toString();
      const encryptedUserName = AES.encrypt(username, secretKey).toString();

      // Store the token and encrypted values in session storage
      await localStorage.setItem("token", res.token); // Save the token
      await localStorage.setItem(
        process.env.REACT_APP_TENANTID,
        encryptedTenantId // Save the encrypted tenant ID
      );
      await localStorage.setItem(
        process.env.REACT_APP_USERID,
        encryptedUserName // Save the encrypted username
      );

      return res.user; // Return the user data
    } else {
      throw new Error("Failed to login"); // Throw an error if login fails
    }
  } catch (error) {
    console.error("Login error:", error); // Log the error for debugging
    return null; // Return null if there's an error
  }
};

// Function to log out the user
export const logout = (setUserData) => {
  const savedTenant = localStorage.getItem("savedTenant");

  if (savedTenant) {
    localStorage.clear(); // Clear all session storage data when logging out
    localStorage.setItem("savedTenant", savedTenant);
  } else {
    localStorage.clear(); // Clear all session storage data when logging out
  }
};

// Function to check if a user is authenticated (logged in)
export const isAuthenticated = () => {
  const token = localStorage.getItem("token"); // Get the token from session storage
  return !!token; // Return true if there's a token, false otherwise
};

// Function to extend the token expiration time
export const extendTokenExpiration = async () => {
console.log('extendTokenExpiration');
  const tenantId = getTenantID(); //get Tenant Id information
  try {
    const token = localStorage.getItem("token"); // Get the token from session storage

    // If there's no token, clear session storage and redirect to home
    if (!token || !tenantId) {
      // console.log('No token found ','tenantId',tenantId);
     
      // if (tenantId) window.location.href = `/`;
      // else window.location.href = "/";
      window.location.href = "/";
      localStorage.clear();
      return;
    }

    // Send a GET request to extend the token expiration
    const response = await axios.get(`${AUTH_API}/auth/extendTokenExpiration`, {
      params: { token }, // Include the token in the request
    });

    // If the response indicates forbidden access, clear session and redirect
    if (response.status === 403) {
      window.location.href = `/`;
      localStorage.clear();
      // window.location.href = "/";
      return;
    }

    // If there's no data in the response, redirect to home
    if (!response.data) {
      window.location.href = `/`;
      return;
    }

    const newToken = response.data; // Get the new token from the response
    localStorage.setItem("token", newToken); // Save the new token in session storage
  } catch (error) {
    console.error(error); // Log the error for debugging
    window.location.href = `/`; // Redirect to home on error
  }
};

// Function to update the user's password
export const passwordUpdateHandler = async (
  userId,
  oldPassword,
  newPassword,
  tenantId
) => {
  try {
    // Send a GET request to change the user's password
    const response = await axios.get(
      `${USERMODULE_API}/usermodule/changepassworduserdashboard`,
      {
        params: {
          userId, // Include user ID
          oldPassword, // Include old password
          newPassword, // Include new password
          tenantId, // Include tenant ID
        },
        headers: {
          "Content-Type": "application/json", // Set the content type
          Authorization: `Bearer ${localStorage.getItem("token")}`, // Include the token for authorization
        },
      }
    );

    return response.data; // Return the response data
  } catch (error) {
    console.error("Error updating password:", error); // Log the error for debugging
  }
  return null; // Return null if there's an error
};

export const userWiseTenant = async (userId) => {
  try {
    // console.log("updateLastLogin() called : ");
    const response = await axios.get(`${AUTH_API}/auth/userWiseTenant`, {
      params: {
        userId: userId,
      },
    });
    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    console.error("Error in userWiseTenant:", error);
    return null;
  }
};
