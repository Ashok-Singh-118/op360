import axios from 'axios'
import { decryptTokenId } from '../helper/AuthService';
const tenant=sessionStorage.getItem("tenantId")
const tenantId=tenant?decryptTokenId(tenant):null
        
export async function fetchJobsToReview(reviewer){
    try{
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
    
