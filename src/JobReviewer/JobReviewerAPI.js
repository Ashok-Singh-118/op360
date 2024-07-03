import axios from 'axios'
import { decryptTokenId } from '../helper/AuthService';
const tenant=sessionStorage.getItem("tenantId")
const tenantId=decryptTokenId(tenant)
        
export async function fetchJobsToReview(reviewer){
    try{
      const tenant=sessionStorage.getItem("tenantId")
      const user=sessionStorage.getItem("username")
      const tenantid=decryptTokenId(tenant)
      const performer=decryptTokenId(user)

        const response = await axios.get(
            `http://localhost:8099/jobs/jobreview/${reviewer}/${tenantId}`,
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
        console.log('Error in fetchJobsToReview:',error)
    }
}
export async function fetchApprovedJobsCount(reviewer){
  try{
    const tenant=sessionStorage.getItem("tenantId")
      const user=sessionStorage.getItem("username")
      const tenantid=decryptTokenId(tenant)
      const performer=decryptTokenId(user)

    const responseApprovedCount = await axios.get(
      `http://localhost:8084/tasks/getCompletedJobCount/${tenantId}/${reviewer}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          
          "Content-Type": "application/json",
        },
      });
      return responseApprovedCount
    }catch(error)
    {
      console.log("Error in fetchApprovedJobsCount",error)
    }
  }
    
