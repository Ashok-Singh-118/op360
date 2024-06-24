import axios from 'axios'
export async function getActivitiesToReview(reviewer,tenantId) {
    try{
        console.log("Tenant id:",tenantId)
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
       console.log("Error in getActivitiesToReview:",error) 
    }
}