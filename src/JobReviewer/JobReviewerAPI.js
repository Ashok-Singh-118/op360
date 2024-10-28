import axios from 'axios'
import { decryptTokenId } from '../helper/AuthService';

const REACT_APP_TENANTID=process.env.REACT_APP_TENANTID//key of session storage stored in env
const REACT_APP_USERID=process.env.REACT_APP_USERID//key of session storage stored in env

const REACT_APP_JOBAPI=process.env.REACT_APP_JOBAPI//key of local storage stored in env

/**
 * 
 * @returns jobs to review
 */
export async function fetchJobsToReview(){
    try{
      //fetch tenant and user from session storage and then decrypt it
      const tenant=sessionStorage.getItem(REACT_APP_TENANTID);
      const user=sessionStorage.getItem(REACT_APP_USERID);
      const tenantId=decryptTokenId(tenant)
      const reviewer=decryptTokenId(user)
        const response = await axios.get(
            `${REACT_APP_JOBAPI}/jobs/jobreview/${reviewer}/${tenantId}`,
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
/**
 * Fetch jobs which are approved based on approver
 */
export async function fetchApprovedJobsCount(){
  try{
    //fetch tenant and user from session storage and then decrypt it
      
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
    
