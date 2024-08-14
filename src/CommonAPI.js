import axios from "axios";
import { decryptTokenId } from "./helper/AuthService";

export async function fetchAllotedPagesByUserId(){
    try{
      const tenant=sessionStorage.getItem("lv_tenantId");
        const user=sessionStorage.getItem("lv_userID");
        const tenantid=decryptTokenId(tenant)
        const userid=decryptTokenId(user)
  
      const response = await axios.get(
        `http://localhost:8086/users/getAllotedPagesByUserIdTenantId/${userid}/${tenantid}`,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            
            "Content-Type": "application/json",
          },
        });
        return response.data
      }catch(error)
      {
        console.log("Error in fetchApprovedJobsCount",error)
      }
    }
      
  