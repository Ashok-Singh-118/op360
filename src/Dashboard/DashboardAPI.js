
import { decryptTokenId } from '../helper/AuthService'
 



const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const getTenantID=()=>
    {
      const env_tenant=process.env.REACT_APP_TENANTID;
      const encryptedTenant= sessionStorage.getItem(env_tenant);
      const tenant= decryptTokenId(encryptedTenant)
      console.log('Current Tenant ID : ',tenant)
      return tenant;
    }
  
  const fetchData = async(url) => {
    return await fetch(url,{
      method: "GET",
      headers: {
        Accept: "application/json",
        // Authorization: `Bearer ${token}`,
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        return response.json();
      })
      .catch((error) => {
        console.error("Error fetching data:", error);
      });
  };
  
  export const fetchLogbooksAndAssets = (fromDate, toDate, groupBy) => {
    const tenantId=getTenantID();
    const formattedFromDate = formatDate(fromDate);
    const formattedToDate = formatDate(toDate);
  console.log("asset : ",`${process.env.REACT_APP_DASHBOARDAPI}/dashboard/assests/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}`)
    const logbooksPromise = fetchData(`${process.env.REACT_APP_DASHBOARDAPI}/dashboard/logbooks/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}`);
    const assetsPromise = fetchData(`${process.env.REACT_APP_DASHBOARDAPI}/dashboard/assests/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}`);
  
    let tabularDataPromises = [];
    let cardDataPromises = [];

     cardDataPromises.push(fetchData(`${process.env.REACT_APP_JOBAPI}/jobs/allJobsForCard/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));


    if (groupBy === "Task") {
      tabularDataPromises.push(fetchData(`${process.env.REACT_APP_DASHBOARDAPI}/dashboard/taskWiseJob/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));
      //cardDataPromises.push(fetchData(`${process.env.REACT_APP_DASHBOARDAPI}/dashboard/fetchCardWiseData/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}&groupType=${groupBy}`));
     // cardDataPromises.push(fetchData(`${process.env.REACT_APP_JOBAPI}/jobs/allJobsForCard/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));


    } else if (groupBy === "Tag") {
      tabularDataPromises.push(fetchData(`${process.env.REACT_APP_DASHBOARDAPI}/dashboard/tagWiseJob/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));
      //cardDataPromises.push(fetchData(`${process.env.REACT_APP_DASHBOARDAPI}/dashboard/fetchCardWiseData/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}&groupType=${groupBy}`));
    //  cardDataPromises.push(fetchData(`${process.env.REACT_APP_JOBAPI}/jobs/allJobsForCard/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));

    } else if (groupBy === "User") {
      tabularDataPromises.push(fetchData(`${process.env.REACT_APP_DASHBOARDAPI}/dashboard/userWiseJob/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));
      //cardDataPromises.push(fetchData(`${process.env.REACT_APP_DASHBOARDAPI}/dashboard/fetchCardWiseData/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}&groupType=${groupBy}`));
     // cardDataPromises.push(fetchData(`${process.env.REACT_APP_JOBAPI}/jobs/allJobsForCard/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));

    } else if (groupBy === "Asset") {
      tabularDataPromises.push(fetchData(`${process.env.REACT_APP_DASHBOARDAPI}/dashboard/assetWiseJob/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));
      //cardDataPromises.push(fetchData(`${process.env.REACT_APP_DASHBOARDAPI}/dashboard/fetchCardWiseData/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}&groupType=${groupBy}`));
     // cardDataPromises.push(fetchData(`${process.env.REACT_APP_JOBAPI}/jobs/allJobsForCard/${tenantId}?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));

    }
  
    return Promise.all([logbooksPromise, assetsPromise, ...tabularDataPromises,...cardDataPromises]);
  };
  