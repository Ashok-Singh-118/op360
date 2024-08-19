import axios from 'axios'
import { decryptTokenId } from '../helper/AuthService';

const REACT_APP_TENANTID=process.env.REACT_APP_TENANTID
const REACT_APP_USERID=process.env.REACT_APP_USERID

const REACT_APP_JOBAPI=process.env.REACT_APP_JOBAPI

export async function fetchJobsToReview(reviewer){
    try{
      const tenant=sessionStorage.getItem(REACT_APP_TENANTID);
      const user=sessionStorage.getItem(REACT_APP_USERID);
      const tenantId=decryptTokenId(tenant)
      const reviewer=decryptTokenId(user)
      console.time("Fetched data")
        const response = await axios.get(
            `${REACT_APP_JOBAPI}/jobs/jobreview/${reviewer}/${tenantId}`,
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
    const tenant=sessionStorage.getItem(REACT_APP_TENANTID);
      const user=sessionStorage.getItem(REACT_APP_USERID);
      const tenantid=decryptTokenId(tenant)
      const reviewer=decryptTokenId(user)

    const responseApprovedCount = await axios.get(
      `${REACT_APP_JOBAPI}/jobperform/getCompletedJobCount/${tenantid}/${reviewer}`,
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
    
