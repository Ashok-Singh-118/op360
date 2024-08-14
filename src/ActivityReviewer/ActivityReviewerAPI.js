import axios from 'axios'
import { decryptTokenId } from '../helper/AuthService';

const REACT_APP_TENANTID=process.env.REACT_APP_TENANTID
const REACT_APP_USERID=process.env.REACT_APP_USERID

export async function getActivitiesToReview(reviewer) {
    try{
      const tenant=sessionStorage.getItem(REACT_APP_TENANTID);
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