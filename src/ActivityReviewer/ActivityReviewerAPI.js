import axios from 'axios'
import { decryptTokenId } from '../helper/AuthService';
export async function getActivitiesToReview(reviewer) {
    try{
      const tenant=sessionStorage.getItem("tenantId")
      const tenantId=decryptTokenId(tenant)
      console.log("Activity url:",`http://localhost:8099/jobs/activityreview/${reviewer}/${tenantId}`)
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