// api.js

const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  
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
    const formattedFromDate = formatDate(fromDate);
    const formattedToDate = formatDate(toDate);
  
    const logbooksPromise = fetchData(`http://localhost:8090/dashboard/logbooks?fromDate=${formattedFromDate}&toDate=${formattedToDate}`);
    const assetsPromise = fetchData(`http://localhost:8090/dashboard/assests?fromDate=${formattedFromDate}&toDate=${formattedToDate}`);
  
    let tabularDataPromises = [];
    let cardDataPromises = [];
    if (groupBy === "Task") {
      tabularDataPromises.push(fetchData(`http://localhost:8090/dashboard/taskWiseJob?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));
      cardDataPromises.push(fetchData(`http://localhost:8090/dashboard/fetchCardWiseData?fromDate=${formattedFromDate}&toDate=${formattedToDate}&groupType=${groupBy}`));
      

    } else if (groupBy === "Tag") {
      tabularDataPromises.push(fetchData(`http://localhost:8090/dashboard/tagWiseJob?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));
      cardDataPromises.push(fetchData(`http://localhost:8090/dashboard/fetchCardWiseData?fromDate=${formattedFromDate}&toDate=${formattedToDate}&groupType=${groupBy}`));
      
    } else if (groupBy === "User") {
      tabularDataPromises.push(fetchData(`http://localhost:8090/dashboard/userWiseJob?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));
      cardDataPromises.push(fetchData(`http://localhost:8090/dashboard/fetchCardWiseData?fromDate=${formattedFromDate}&toDate=${formattedToDate}&groupType=${groupBy}`));
      
    } else if (groupBy === "Asset") {
      tabularDataPromises.push(fetchData(`http://localhost:8090/dashboard/assetWiseJob?fromDate=${formattedFromDate}&toDate=${formattedToDate}`));
      cardDataPromises.push(fetchData(`http://localhost:8090/dashboard/fetchCardWiseData?fromDate=${formattedFromDate}&toDate=${formattedToDate}&groupType=${groupBy}`));
      
    }
  
    return Promise.all([logbooksPromise, assetsPromise, ...tabularDataPromises,...cardDataPromises]);
  };
  