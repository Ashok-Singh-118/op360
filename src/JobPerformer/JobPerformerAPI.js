import axios from 'axios'
import { decryptTokenId } from '../helper/AuthService'
const tenant=sessionStorage.getItem("tenantId")
const user=sessionStorage.getItem("username")
console.log("Inside Job perform file")
 const tenantid=tenant?decryptTokenId(tenant):null
 const performer=tenant?decryptTokenId(user):null
export async function getuserbyuseridandtenantid(){
    try{
      console.log("Tenant id:",tenantid)
      // const performer=sessionStorage.getItem("username")
      const responseUserGroup = await axios.get(
        `http://localhost:8082/usermodule/userbyuseridandtenantid/${performer}/${tenantid}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            
          },
        }
      );
      return responseUserGroup
    }
    catch(error)
    {
        console.log("Error in getuserbyuseridandtenantid",error)
        
    }
}
export async function fetchJobs(userlist)
{
    try{
    const response = await axios.get(
        `http://localhost:8099/jobperform/joblistperformerlist/${tenantid}/${userlist}`,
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
        console.log("Error in fetchJobs:",fetchJobs)
    }
}
export async function updateJobAndActivity(job){
  try{
    console.log(`Update::::${tenantid}/${job.task.taskId}/${job.jobID}`)
        const response = await axios.put(`http://localhost:8084/tasks/${tenantid}/${job.task.taskId}/${job.jobID}/activities/activity`, job,{
            headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            
            },

        })
        return response;
    }catch(error){
        console.log("Error in updateJobandActivity:",error)
    }
    const updateJobStatus=async(jobid)=>{
        try{
          const response = await axios.put(`http://localhost:8084/tasks/${tenantid}/updateJobStatus/${jobid}`,
            {
               Authorization: `Bearer ${sessionStorage.getItem("token")}`,
                
            }
          );
          return response
          }catch(error){
              console.log("Error in updateJobStatus()",error)
          }
         
      }
}