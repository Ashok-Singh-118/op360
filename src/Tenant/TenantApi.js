import { decryptTokenId } from "../helper/AuthService";

const UserGroup = process.env.REACT_APP_USERGROUPS;
const Logbook = process.env.REACT_APP_LOGBOOK;

// export const fetchUserApi = async (navigate) => {
//   console.log("expire : ", localStorage.getItem("expire"));
//   try {
//     const response = await fetch(`http://${DB_IP}/users/user`, {
//       method: "GET",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${localStorage.getItem("token")}`,
//       },
//     });
//     if (response.status === 403) {
//       localStorage.clear();
//       navigate("/login");
//       return;
//     }
//     const data = await response.json();
//     console.log("fetchUser data : ", data);
//     console.log("fetchUser email : ", data.email);
//     return data;
//   } catch (error) {
//     console.error("Error fetching user list:", error);
//   }
// };

export const fetchPlantDataApi = async () => {
  console.log("filteredPlantList : ", `${UserGroup}/plants/`);
  try {
    const response = await fetch(`${UserGroup}/plants/`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
    });
    if (response.status === 403) {
      return;
    }
    const data = await response.json();
    console.log("plantDetails : ", data);
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const userSignUpApi = async (formData) => {
  try {
    console.log("fetch", `${UserGroup}/users/user/signup`);
    console.log("formData : ", formData);
    const response = await fetch(`${UserGroup}/users/user/signup`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });
    return response;
  } catch (error) {
    console.error("Error submitting the form:", error);
  }
};

export const getUserByTenantIdApi = async () => {
  try {
    const url = `${Logbook}/logbook/user/${decryptTokenId(
      sessionStorage.getItem(process.env.REACT_APP_TENANTID)
    )}`;
    console.log("Fetching user data from URL:", url);
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      throw new Error(`Error: ${response.statusText}`);
    }
    const data = await response.json();
    console.log("userDetails : ", data);
    return data;
  } catch (error) {
    console.error("Error fetching user data:", error);
  }
};

export const deletePlantByPlantIdApi = async (selectedplantId) => {
  console.log("Deleting plantId : ", selectedplantId);
  try {
    const response = await fetch(
      `${UserGroup}/plants/plant?plantId=${selectedplantId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      }
    );
    const data = await response.ok;
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const postPlantDataApi = async (newPlant) => {
  console.log("posting plantdata : ", newPlant);
  try {
    const response = await fetch(`${UserGroup}/plants/plant`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newPlant),
    });
    return response;
  } catch (error) {
    console.log(error);
  }
};
