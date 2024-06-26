import axios from 'axios'
import { decryptTokenId } from '../helper/AuthService';
const tenant=sessionStorage.getItem("tenantId")
const tenantId=tenant?decryptTokenId(tenant):null
export async function getActivitiesToReview(reviewer) {
    try{
    const response = await axios.get(
        `http://localhost:8099/jobs/activityreview/${reviewer}/${tenantId}`,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,

            "Content-Type": "application/json",
          },
        }
      );
      return response
    }
    catch(error){
       console.log("Error in getActivitiesToReview:",error) 
    }
}