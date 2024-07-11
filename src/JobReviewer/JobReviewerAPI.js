import axios from 'axios'
import { decryptTokenId } from '../helper/AuthService';
        
export async function fetchJobsToReview(reviewer){
    try{
      const tenant=sessionStorage.getItem("tenantId")
      const user=sessionStorage.getItem("username")
      const tenantId=decryptTokenId(tenant)
      const reviewer=decryptTokenId(user)
      console.time("Fetched data")
        const response = await axios.get(
            `http://localhost:8099/jobs/jobreview/${reviewer}/${tenantId}`,
            {
              headers: {
                Authorization: `Bearer ${sessionStorage.getItem("token")}`,
                "Content-Type": "application/json",
              },
            }
          );
          console.timeEnd("Fetched data")
      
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
      const reviewer=decryptTokenId(user)

    const responseApprovedCount = await axios.get(
      `http://localhost:8099/jobperform/getCompletedJobCount/${tenantid}/${reviewer}`,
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
    
