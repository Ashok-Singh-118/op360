import axios from 'axios'
export async function getuserbyuseridandtenantid(){
    try{
      const performer=sessionStorage.getItem("username")
      const tenantid=sessionStorage.getItem("tenantId")
    const responseUserGroup = await axios.get(
        `http://localhost:8082/usermodule/userbyuseridandtenantid?userId=${performer}&tenantId=${tenantid}`,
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
 const tenantid=sessionStorage.getItem("tenantId")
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
  const tenantId=sessionStorage.getItem("tenantId")  
  try{
        const response = await axios.put(`http://localhost:8084/tasks/${tenantId}/${job.task.taskId}/${job.jobID}/activities/activity`, job,{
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
          const response = await axios.put(`http://localhost:8084/tasks/${tenantId}/updateJobStatus/${jobid}`,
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