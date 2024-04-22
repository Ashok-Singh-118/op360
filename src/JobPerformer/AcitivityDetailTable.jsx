import React, { useState, useEffect, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Rating } from "primereact/rating";
import { Tag } from "primereact/tag";
import { Box, Button } from "@mui/material";
import { PrimeReactProvider } from "primereact/api";
// import "primeflex/primeflex.css";
import "primereact/resources/primereact.css";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import { Link } from "react-router-dom";
import  axios  from 'axios'
// import { Toast } from "primereact/toast";
export default function ActivityDetailTable({ activityDetails, setActivityDetails, jobDetails}) {
  const [startedActivity, setStartedActivity] = useState(activityDetails.filter(activity=>(activity.activityActualstart!=='-'&&activity.activityActualend==='-')));
  //console.log("activityDetails=>"+JSON.stringify(activityDetails))  
  //useEffect(()=>{console.log("Tag=="+JSON.stringify(startedActivity))},[startedActivity])
  function parseDateTime(dateTimeString) {
      //console.log("Datestring==="+dateTimeString)
  // Split the date and time parts
    const [datePart, timePart] = dateTimeString.split(", ");

    // Split the date part into day, month, and year
    const [day, month, year] = datePart.split("-").map(Number);

    // Split the time part into hours, minutes, and seconds
    const [hours, minutes, seconds] = timePart.split(":").map(Number);

    // Create a new Date object
    return new Date(year, month - 1, day, hours, minutes, seconds);
}
    function compareObjects(obj1, obj2) {
  // Get the keys of both objects
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  if (keys1.length !== keys2.length) {
      //console.log("Length mismatched:") 
    return false;
  }

  // Check if all property values match
  for (const key of keys1) {
    if (obj1[key] !== obj2[key]) {
        //console.log("Key mismatched:"+key+"-------"+obj1[key] +"!=="+ obj2[key]) 
    
    return false;
    }
  }
  
  return true;
}
  //console.log("Job Details=> "+JSON.stringify(jobDetails))
  const handleStartButtonClick = (data) => {
      let startTime=data.activityActualstart!=='-'?parseDateTime(data.activityActualstart):null
      let stopTime=data.activityActualend!=='-'?parseDateTime(data.activityActualend):null
      if(startedActivity.some((activity)=>(compareObjects(data,activity)))){
      stopTime=new Date();
     }
    else{
        
      startTime=new Date();
    }
     // jobDetails.forEach(job => {
       // if (job.jobID === data.jobID) {
         //   foundJob = job;
        //}
        //}
    //});
    let foundJob=null
      jobDetails.forEach(job => {
         
        if (job.jobID === data.jobid) {
            // Filter the activity list to keep only the activity with the matching ID
            const matchingActivity = job.task.activityList.map(activity => {
                if (activity.activityId === data.activityId) {
                    return { 
                        ...activity, 
                        actualActivityStartTime: (startTime), 
                        actualActivityEndTime: (stopTime)
                    };
                }else return null
                
            }).filter(activity=>(activity!==null));
            // If a matching activity is found, update the job object with the filtered activity list
            if (matchingActivity.length > 0) {
                job.task.activityList = matchingActivity;
                foundJob = job;
            }
        }
    });
    if(submitToDb(foundJob)===false)
        return
    var options = {
            timeZone: 'Asia/Kolkata',
            hour12: false, // Use 24-hour format
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          };
    //console.log("Data========>"+JSON.stringify(foundJob))
    let data1 = { 
        ...data,
        activityActualstart: startTime!==null?startTime.toLocaleString('en-IN', options).replace(/\//g, '-'):'-',
        activityActualend: stopTime!==null?stopTime.toLocaleString('en-IN', options).replace(/\//g, '-'):'-'
};
    //console.log("Data 11111111111"+JSON.stringify(data1))
    const updatedActivity = activityDetails.map(activity => {
     //Check the condition to determine if the object should be replaced
    if (compareObjects(activity,data)) {
         //Replace the object with a new one
         //console.log("Started Activity:"+JSON.stringify(activity))
        return {
            jobname: data1.jobname,
            jobid: data1.jobid,
            scheduledStartTime: data1.scheduledStartTime,
            scheduledEndTime: data1.scheduledEndTime,
            activityName: data1.activityName,
            activityId: data1.activityId,
            logbook: data1.logbook,
            activityStatus: data1.activityStatus,
            activityActualstart: data1.activityActualstart,
            activityActualend: data1.activityActualend,
        
        
        };
    } else {
        // Keep the object unchanged
        return activity;
    }
});
//console.log("Updated activity===="+updatedActivity)
    const updatedStartedActivity = startedActivity.map(activity => {
     //Check the condition to determine if the object should be replaced
    if (compareObjects(activity,data)) {
         //Replace the object with a new one
         //console.log("Started Activity:"+JSON.stringify(activity))
        return {
            jobname: data1.jobname,
            jobid: data1.jobid,
            scheduledStartTime: data1.scheduledStartTime,
            scheduledEndTime: data1.scheduledEndTime,
            activityName: data1.activityName,
            activityId: data1.activityId,
            logbook: data1.logbook,
            activityStatus: data1.activityStatus,
            activityActualstart: data1.activityActualstart,
            activityActualend: data1.activityActualend,
        };
    } else {
        // Keep the object unchanged
        return activity;
    }
});    
//console.log("Updatedstated activity===="+JSON.stringify(updatedActivity))
    setStartedActivity(updatedStartedActivity)

     
    setActivityDetails(updatedActivity);
   
//console.log("Included Check Start")

// Check if data1 is included in updatedStartedActivity
const isData1Included = updatedStartedActivity.some(activity => compareObjects(activity, data1));

if (isData1Included) {
    setStartedActivity(updatedStartedActivity.filter(item => !compareObjects(item, data1)));
}else{
    setStartedActivity(item=>[...item,{
            jobname: data1.jobname,
        jobid: data1.jobid,
        scheduledStartTime: data1.scheduledStartTime,
        scheduledEndTime: data1.scheduledEndTime,
        activityName: data1.activityName,
        activityId: data1.activityId,
        logbook: data1.logbook,
        activityStatus: data1.activityStatus,
        activityActualstart: data1.activityActualstart,
        activityActualend: data1.activityActualend,
        }])
    }
    //console.log("Included Check End")

  };
  const submitToDb=async(job)=>{
      try{
      const response = await axios.put(`http://localhost:8084/tasks/${job.task.taskId}/${job.jobID}/activities/activity`, job,{
          headers: {
            "Content-Type": "application/json"
          },
              
          
        });
        if(response.ok)
            return true
      }catch{
          return false
      }
      return false
  }

  return (
    <Box sx={{ padding: "1rem" }}>
      <h5>Job Details</h5>
      <DataTable value={activityDetails} groupRowsBy="jobid" className="p-datatable-sm">
        <Column field="jobname" header="Job Name"></Column>
        <Column field="scheduledStartTime" header="Scheduled Start Time"></Column>
        <Column field="scheduledEndTime" header="Scheduled End Time"></Column>
        <Column
          field="activityName"
          header="Activity Name"
          body={(rowData) => (
            startedActivity.some(activity => compareObjects(activity, rowData))? (
              <Link
                to={`/logbook`}
                
              >
                {rowData.activityName}
              </Link>
            ): (
              <span>
                {rowData.activityName}
              </span>
            )
          )}
        />

                
        <Column field="activityStatus" header="Activity Status"></Column>
        <Column field="activityActualstart" header="Activity Start"></Column>
        <Column field="activityActualend" header="Activity End"></Column>
        <Column field="Start" header="Start" body={(rowData) => {
            //console.log("Rowdata===="+JSON.stringify(rowData))
            //console.log("started data===="+JSON.stringify(startedActivity))
            
          return(<Button
          variant="contained"
          onClick={() => handleStartButtonClick(rowData)}
          disabled={rowData.activityActualstart!=='-'&& rowData.activityActualend!=='-'}
        >
          {startedActivity.some(activity => compareObjects(activity, rowData)) ? "Stop" : "Start"}
        </Button>
        )}} />
      </DataTable>
    </Box>
  );
}


//Existing code
//-------------------
//   const [products, setProducts] = useState([]);
//   const [expandedRows, setExpandedRows] = useState(null);
//   // const toast = useRef(null);

//   useEffect(() => {
//     ProductService.getProductsWithOrdersSmall().then((data) =>
//       setProducts(data)
//     );
//   }, []); // eslint-disable-line react-hooks/exhaustive-deps

//   // const onRowExpand = (event) => {
//   //   toast.current.show({
//   //     severity: "info",
//   //     summary: "Product Expanded",
//   //     detail: event.data.name,
//   //     life: 3000,
//   //   });
//   // };

//   // const onRowCollapse = (event) => {
//   //   toast.current.show({
//   //     severity: "success",
//   //     summary: "Product Collapsed",
//   //     detail: event.data.name,
//   //     life: 3000,
//   //   });
//   // };

//   // const expandAll = () => {
//   //   let _expandedRows = {};

//   //   products.forEach((p) => (_expandedRows[`${p.id}`] = true));

//   //   setExpandedRows(_expandedRows);
//   // };

//   // const collapseAll = () => {
//   //   setExpandedRows(null);
//   // };

//   const formatCurrency = (value) => {
//     return value.toLocaleString("en-US", {
//       style: "currency",
//       currency: "USD",
//     });
//   };

//   const amountBodyTemplate = (rowData) => {
//     return formatCurrency(rowData.amount);
//   };

//   const statusOrderBodyTemplate = (rowData) => {
//     return (
//       <Tag
//         value={rowData.status.toLowerCase()}
//         severity={getOrderSeverity(rowData)}
//       ></Tag>
//     );
//   };

//   const searchBodyTemplate = () => {
//     return <Button icon="pi pi-search" />;
//   };

//   const imageBodyTemplate = (rowData) => {
//     return (
//       <img
//         src={`https://primefaces.org/cdn/primereact/images/product/${rowData.image}`}
//         alt={rowData.image}
//         width="64px"
//         style={{
//           boxShadow:
//             "0px 1px 10px rgba(0, 0, 0, 0.12), 0px 4px 5px rgba(0, 0, 0, 0.14), 0px 2px 4px -1px rgba(0, 0, 0, 0.2)",
//         }}
//       />
//     );
//   };

//   const priceBodyTemplate = (rowData) => {
//     return formatCurrency(rowData.price);
//   };

//   const ratingBodyTemplate = (rowData) => {
//     return <Rating value={rowData.rating} readOnly cancel={false} />;
//   };

//   const statusBodyTemplate = (rowData) => {
//     return (
//       <Tag
//         value={rowData.inventoryStatus}
//         severity={getProductSeverity(rowData)}
//       ></Tag>
//     );
//   };

//   const getProductSeverity = (product) => {
//     switch (product.inventoryStatus) {
//       case "INSTOCK":
//         return "success";

//       case "LOWSTOCK":
//         return "warning";

//       case "OUTOFSTOCK":
//         return "danger";

//       default:
//         return null;
//     }
//   };

//   const getOrderSeverity = (order) => {
//     switch (order.status) {
//       case "DELIVERED":
//         return "success";

//       case "CANCELLED":
//         return "danger";

//       case "PENDING":
//         return "warning";

//       case "RETURNED":
//         return "info";

//       default:
//         return null;
//     }
//   };

//   const allowExpansion = (rowData) => {
//     return rowData.orders.length > 0;
//   };

//   const rowExpansionTemplate = (data) => {
//     return (
//       <Box sx={{ padding: "1rem" }}>
//         <h5>Orders for {data.name}</h5>
//         <DataTable value={data.orders}>
//           <Column field="id" header="Id" sortable></Column>
//           <Column field="customer" header="Customer" sortable></Column>
//           <Column field="date" header="Date" sortable></Column>
//           <Column
//             field="amount"
//             header="Amount"
//             body={amountBodyTemplate}
//             sortable
//           ></Column>
//           <Column
//             field="status"
//             header="Status"
//             body={statusOrderBodyTemplate}
//             sortable
//           ></Column>
//           <Column
//             headerStyle={{ width: "4rem" }}
//             body={searchBodyTemplate}
//           ></Column>
//         </DataTable>
//       </Box>
//     );
//   };

//   // const header = (
//   //   <div className="flex flex-wrap justify-content-end gap-2">
//   //     <Button icon="pi pi-plus" label="Expand All" onClick={expandAll} text />
//   //     <Button
//   //       icon="pi pi-minus"
//   //       label="Collapse All"
//   //       onClick={collapseAll}
//   //       text
//   //     />
//   //   </div>
//   // );

//   return (
//     <Box
//       // className="card"
//       sx={{
//         background: (theme) => theme.palette.background.paper,
//         // padding: "0 2rem 2rem 2rem",
//         borderRadius: "10px",
//         marginBottom: "1rem",
//       }}
//     >
//       {/* <Toast ref={toast} /> */}
//       <PrimeReactProvider>
//         <DataTable
//           value={products}
//           expandedRows={expandedRows}
//           onRowToggle={(e) => setExpandedRows(e.data)}
//           // onRowExpand={onRowExpand}
//           // onRowCollapse={onRowCollapse}
//           rowExpansionTemplate={rowExpansionTemplate}
//           dataKey="id"
//           // header={header}
//           tableStyle={{ minWidth: "60rem" }}
//         >
//           {/* Order	Activity Name	Log book	Schedule Start Time	Schedule Stop Time	Actual Start Time	Actual Stop Time	Status	Attachment	Action */}
//           <Column expander={allowExpansion} style={{ width: "10rem" }} />
//           <Column field="name" header="Job Name" sortable />
//           <Column header="Activity Name" body={imageBodyTemplate} />
//           <Column
//             field="price"
//             header="Logbook"
//             sortable
//             body={priceBodyTemplate}
//           />
//           <Column field="category" header="Schedule Start Time" sortable />
//           <Column
//             field="rating"
//             header="Schedule Stop Time"
//             sortable
//             body={ratingBodyTemplate}
//           />
//           <Column
//             field="inventoryStatus"
//             header="Actual Start Time"
//             sortable
//             body={statusBodyTemplate}
//           />
//           <Column
//             field="inventoryStatus"
//             header="Actual Stop Time"
//             sortable
//             body={statusBodyTemplate}
//           />
//           <Column
//             field="inventoryStatus"
//             header="Status"
//             sortable
//             body={statusBodyTemplate}
//           />
//           <Column
//             field="inventoryStatus"
//             header="Attachment"
//             sortable
//             body={statusBodyTemplate}
//           />
//           <Column
//             field="inventoryStatus"
//             header="Action"
//             sortable
//             body={statusBodyTemplate}
//           />
//         </DataTable>
//       </PrimeReactProvider>
//     </Box>
//   );
// }

// // export const ProductService = {
// //   getProductsData() {
// //     return [
// //       {
// //         id: "1000",
// //         code: "f230fh0g3",
// //         name: "Bamboo Watch",
// //         description: "Product Description",
// //         image: "bamboo-watch.jpg",
// //         price: 65,
// //         category: "Accessories",
// //         quantity: 24,
// //         inventoryStatus: "INSTOCK",
// //         rating: 5,
// //       },
// //       {
// //         id: "1001",
// //         code: "nvklal433",
// //         name: "Black Watch",
// //         description: "Product Description",
// //         image: "black-watch.jpg",
// //         price: 72,
// //         category: "Accessories",
// //         quantity: 61,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1002",
// //         code: "zz21cz3c1",
// //         name: "Blue Band",
// //         description: "Product Description",
// //         image: "blue-band.jpg",
// //         price: 79,
// //         category: "Fitness",
// //         quantity: 2,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 3,
// //       },
// //       {
// //         id: "1003",
// //         code: "244wgerg2",
// //         name: "Blue T-Shirt",
// //         description: "Product Description",
// //         image: "blue-t-shirt.jpg",
// //         price: 29,
// //         category: "Clothing",
// //         quantity: 25,
// //         inventoryStatus: "INSTOCK",
// //         rating: 5,
// //       },
// //       {
// //         id: "1004",
// //         code: "h456wer53",
// //         name: "Bracelet",
// //         description: "Product Description",
// //         image: "bracelet.jpg",
// //         price: 15,
// //         category: "Accessories",
// //         quantity: 73,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1005",
// //         code: "av2231fwg",
// //         name: "Brown Purse",
// //         description: "Product Description",
// //         image: "brown-purse.jpg",
// //         price: 120,
// //         category: "Accessories",
// //         quantity: 0,
// //         inventoryStatus: "OUTOFSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1006",
// //         code: "bib36pfvm",
// //         name: "Chakra Bracelet",
// //         description: "Product Description",
// //         image: "chakra-bracelet.jpg",
// //         price: 32,
// //         category: "Accessories",
// //         quantity: 5,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 3,
// //       },
// //       {
// //         id: "1007",
// //         code: "mbvjkgip5",
// //         name: "Galaxy Earrings",
// //         description: "Product Description",
// //         image: "galaxy-earrings.jpg",
// //         price: 34,
// //         category: "Accessories",
// //         quantity: 23,
// //         inventoryStatus: "INSTOCK",
// //         rating: 5,
// //       },
// //       {
// //         id: "1008",
// //         code: "vbb124btr",
// //         name: "Game Controller",
// //         description: "Product Description",
// //         image: "game-controller.jpg",
// //         price: 99,
// //         category: "Electronics",
// //         quantity: 2,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1009",
// //         code: "cm230f032",
// //         name: "Gaming Set",
// //         description: "Product Description",
// //         image: "gaming-set.jpg",
// //         price: 299,
// //         category: "Electronics",
// //         quantity: 63,
// //         inventoryStatus: "INSTOCK",
// //         rating: 3,
// //       },
// //       {
// //         id: "1010",
// //         code: "plb34234v",
// //         name: "Gold Phone Case",
// //         description: "Product Description",
// //         image: "gold-phone-case.jpg",
// //         price: 24,
// //         category: "Accessories",
// //         quantity: 0,
// //         inventoryStatus: "OUTOFSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1011",
// //         code: "4920nnc2d",
// //         name: "Green Earbuds",
// //         description: "Product Description",
// //         image: "green-earbuds.jpg",
// //         price: 89,
// //         category: "Electronics",
// //         quantity: 23,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1012",
// //         code: "250vm23cc",
// //         name: "Green T-Shirt",
// //         description: "Product Description",
// //         image: "green-t-shirt.jpg",
// //         price: 49,
// //         category: "Clothing",
// //         quantity: 74,
// //         inventoryStatus: "INSTOCK",
// //         rating: 5,
// //       },
// //       {
// //         id: "1013",
// //         code: "fldsmn31b",
// //         name: "Grey T-Shirt",
// //         description: "Product Description",
// //         image: "grey-t-shirt.jpg",
// //         price: 48,
// //         category: "Clothing",
// //         quantity: 0,
// //         inventoryStatus: "OUTOFSTOCK",
// //         rating: 3,
// //       },
// //       {
// //         id: "1014",
// //         code: "waas1x2as",
// //         name: "Headphones",
// //         description: "Product Description",
// //         image: "headphones.jpg",
// //         price: 175,
// //         category: "Electronics",
// //         quantity: 8,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 5,
// //       },
// //       {
// //         id: "1015",
// //         code: "vb34btbg5",
// //         name: "Light Green T-Shirt",
// //         description: "Product Description",
// //         image: "light-green-t-shirt.jpg",
// //         price: 49,
// //         category: "Clothing",
// //         quantity: 34,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1016",
// //         code: "k8l6j58jl",
// //         name: "Lime Band",
// //         description: "Product Description",
// //         image: "lime-band.jpg",
// //         price: 79,
// //         category: "Fitness",
// //         quantity: 12,
// //         inventoryStatus: "INSTOCK",
// //         rating: 3,
// //       },
// //       {
// //         id: "1017",
// //         code: "v435nn85n",
// //         name: "Mini Speakers",
// //         description: "Product Description",
// //         image: "mini-speakers.jpg",
// //         price: 85,
// //         category: "Clothing",
// //         quantity: 42,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1018",
// //         code: "09zx9c0zc",
// //         name: "Painted Phone Case",
// //         description: "Product Description",
// //         image: "painted-phone-case.jpg",
// //         price: 56,
// //         category: "Accessories",
// //         quantity: 41,
// //         inventoryStatus: "INSTOCK",
// //         rating: 5,
// //       },
// //       {
// //         id: "1019",
// //         code: "mnb5mb2m5",
// //         name: "Pink Band",
// //         description: "Product Description",
// //         image: "pink-band.jpg",
// //         price: 79,
// //         category: "Fitness",
// //         quantity: 63,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1020",
// //         code: "r23fwf2w3",
// //         name: "Pink Purse",
// //         description: "Product Description",
// //         image: "pink-purse.jpg",
// //         price: 110,
// //         category: "Accessories",
// //         quantity: 0,
// //         inventoryStatus: "OUTOFSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1021",
// //         code: "pxpzczo23",
// //         name: "Purple Band",
// //         description: "Product Description",
// //         image: "purple-band.jpg",
// //         price: 79,
// //         category: "Fitness",
// //         quantity: 6,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 3,
// //       },
// //       {
// //         id: "1022",
// //         code: "2c42cb5cb",
// //         name: "Purple Gemstone Necklace",
// //         description: "Product Description",
// //         image: "purple-gemstone-necklace.jpg",
// //         price: 45,
// //         category: "Accessories",
// //         quantity: 62,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1023",
// //         code: "5k43kkk23",
// //         name: "Purple T-Shirt",
// //         description: "Product Description",
// //         image: "purple-t-shirt.jpg",
// //         price: 49,
// //         category: "Clothing",
// //         quantity: 2,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 5,
// //       },
// //       {
// //         id: "1024",
// //         code: "lm2tny2k4",
// //         name: "Shoes",
// //         description: "Product Description",
// //         image: "shoes.jpg",
// //         price: 64,
// //         category: "Clothing",
// //         quantity: 0,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1025",
// //         code: "nbm5mv45n",
// //         name: "Sneakers",
// //         description: "Product Description",
// //         image: "sneakers.jpg",
// //         price: 78,
// //         category: "Clothing",
// //         quantity: 52,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //       },
// //       {
// //         id: "1026",
// //         code: "zx23zc42c",
// //         name: "Teal T-Shirt",
// //         description: "Product Description",
// //         image: "teal-t-shirt.jpg",
// //         price: 49,
// //         category: "Clothing",
// //         quantity: 3,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 3,
// //       },
// //       {
// //         id: "1027",
// //         code: "acvx872gc",
// //         name: "Yellow Earbuds",
// //         description: "Product Description",
// //         image: "yellow-earbuds.jpg",
// //         price: 89,
// //         category: "Electronics",
// //         quantity: 35,
// //         inventoryStatus: "INSTOCK",
// //         rating: 3,
// //       },
// //       {
// //         id: "1028",
// //         code: "tx125ck42",
// //         name: "Yoga Mat",
// //         description: "Product Description",
// //         image: "yoga-mat.jpg",
// //         price: 20,
// //         category: "Fitness",
// //         quantity: 15,
// //         inventoryStatus: "INSTOCK",
// //         rating: 5,
// //       },
// //       {
// //         id: "1029",
// //         code: "gwuby345v",
// //         name: "Yoga Set",
// //         description: "Product Description",
// //         image: "yoga-set.jpg",
// //         price: 20,
// //         category: "Fitness",
// //         quantity: 25,
// //         inventoryStatus: "INSTOCK",
// //         rating: 8,
// //       },
// //     ];
// //   },

// //   getProductsWithOrdersData() {
// //     return [
// //       {
// //         id: "1000",
// //         code: "f230fh0g3",
// //         name: "Bamboo Watch",
// //         description: "Product Description",
// //         image: "bamboo-watch.jpg",
// //         price: 65,
// //         category: "Accessories",
// //         quantity: 24,
// //         inventoryStatus: "INSTOCK",
// //         rating: 5,
// //         orders: [
// //           {
// //             id: "1000-0",
// //             productCode: "f230fh0g3",
// //             date: "2020-09-13",
// //             amount: 65,
// //             quantity: 1,
// //             customer: "David James",
// //             status: "PENDING",
// //           },
// //           {
// //             id: "1000-1",
// //             productCode: "f230fh0g3",
// //             date: "2020-05-14",
// //             amount: 130,
// //             quantity: 2,
// //             customer: "Leon Rodrigues",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1000-2",
// //             productCode: "f230fh0g3",
// //             date: "2019-01-04",
// //             amount: 65,
// //             quantity: 1,
// //             customer: "Juan Alejandro",
// //             status: "RETURNED",
// //           },
// //           {
// //             id: "1000-3",
// //             productCode: "f230fh0g3",
// //             date: "2020-09-13",
// //             amount: 195,
// //             quantity: 3,
// //             customer: "Claire Morrow",
// //             status: "CANCELLED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1001",
// //         code: "nvklal433",
// //         name: "Black Watch",
// //         description: "Product Description",
// //         image: "black-watch.jpg",
// //         price: 72,
// //         category: "Accessories",
// //         quantity: 61,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //         orders: [
// //           {
// //             id: "1001-0",
// //             productCode: "nvklal433",
// //             date: "2020-05-14",
// //             amount: 72,
// //             quantity: 1,
// //             customer: "Maisha Jefferson",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1001-1",
// //             productCode: "nvklal433",
// //             date: "2020-02-28",
// //             amount: 144,
// //             quantity: 2,
// //             customer: "Octavia Murillo",
// //             status: "PENDING",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1002",
// //         code: "zz21cz3c1",
// //         name: "Blue Band",
// //         description: "Product Description",
// //         image: "blue-band.jpg",
// //         price: 79,
// //         category: "Fitness",
// //         quantity: 2,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 3,
// //         orders: [
// //           {
// //             id: "1002-0",
// //             productCode: "zz21cz3c1",
// //             date: "2020-07-05",
// //             amount: 79,
// //             quantity: 1,
// //             customer: "Stacey Leja",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1002-1",
// //             productCode: "zz21cz3c1",
// //             date: "2020-02-06",
// //             amount: 79,
// //             quantity: 1,
// //             customer: "Ashley Wickens",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1003",
// //         code: "244wgerg2",
// //         name: "Blue T-Shirt",
// //         description: "Product Description",
// //         image: "blue-t-shirt.jpg",
// //         price: 29,
// //         category: "Clothing",
// //         quantity: 25,
// //         inventoryStatus: "INSTOCK",
// //         rating: 5,
// //         orders: [],
// //       },
// //       {
// //         id: "1004",
// //         code: "h456wer53",
// //         name: "Bracelet",
// //         description: "Product Description",
// //         image: "bracelet.jpg",
// //         price: 15,
// //         category: "Accessories",
// //         quantity: 73,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //         orders: [
// //           {
// //             id: "1004-0",
// //             productCode: "h456wer53",
// //             date: "2020-09-05",
// //             amount: 60,
// //             quantity: 4,
// //             customer: "Mayumi Misaki",
// //             status: "PENDING",
// //           },
// //           {
// //             id: "1004-1",
// //             productCode: "h456wer53",
// //             date: "2019-04-16",
// //             amount: 2,
// //             quantity: 30,
// //             customer: "Francesco Salvatore",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1005",
// //         code: "av2231fwg",
// //         name: "Brown Purse",
// //         description: "Product Description",
// //         image: "brown-purse.jpg",
// //         price: 120,
// //         category: "Accessories",
// //         quantity: 0,
// //         inventoryStatus: "OUTOFSTOCK",
// //         rating: 4,
// //         orders: [
// //           {
// //             id: "1005-0",
// //             productCode: "av2231fwg",
// //             date: "2020-01-25",
// //             amount: 120,
// //             quantity: 1,
// //             customer: "Isabel Sinclair",
// //             status: "RETURNED",
// //           },
// //           {
// //             id: "1005-1",
// //             productCode: "av2231fwg",
// //             date: "2019-03-12",
// //             amount: 240,
// //             quantity: 2,
// //             customer: "Lionel Clifford",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1005-2",
// //             productCode: "av2231fwg",
// //             date: "2019-05-05",
// //             amount: 120,
// //             quantity: 1,
// //             customer: "Cody Chavez",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1006",
// //         code: "bib36pfvm",
// //         name: "Chakra Bracelet",
// //         description: "Product Description",
// //         image: "chakra-bracelet.jpg",
// //         price: 32,
// //         category: "Accessories",
// //         quantity: 5,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 3,
// //         orders: [
// //           {
// //             id: "1006-0",
// //             productCode: "bib36pfvm",
// //             date: "2020-02-24",
// //             amount: 32,
// //             quantity: 1,
// //             customer: "Arvin Darci",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1006-1",
// //             productCode: "bib36pfvm",
// //             date: "2020-01-14",
// //             amount: 64,
// //             quantity: 2,
// //             customer: "Izzy Jones",
// //             status: "PENDING",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1007",
// //         code: "mbvjkgip5",
// //         name: "Galaxy Earrings",
// //         description: "Product Description",
// //         image: "galaxy-earrings.jpg",
// //         price: 34,
// //         category: "Accessories",
// //         quantity: 23,
// //         inventoryStatus: "INSTOCK",
// //         rating: 5,
// //         orders: [
// //           {
// //             id: "1007-0",
// //             productCode: "mbvjkgip5",
// //             date: "2020-06-19",
// //             amount: 34,
// //             quantity: 1,
// //             customer: "Jennifer Smith",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1008",
// //         code: "vbb124btr",
// //         name: "Game Controller",
// //         description: "Product Description",
// //         image: "game-controller.jpg",
// //         price: 99,
// //         category: "Electronics",
// //         quantity: 2,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 4,
// //         orders: [
// //           {
// //             id: "1008-0",
// //             productCode: "vbb124btr",
// //             date: "2020-01-05",
// //             amount: 99,
// //             quantity: 1,
// //             customer: "Jeanfrancois David",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1008-1",
// //             productCode: "vbb124btr",
// //             date: "2020-01-19",
// //             amount: 198,
// //             quantity: 2,
// //             customer: "Ivar Greenwood",
// //             status: "RETURNED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1009",
// //         code: "cm230f032",
// //         name: "Gaming Set",
// //         description: "Product Description",
// //         image: "gaming-set.jpg",
// //         price: 299,
// //         category: "Electronics",
// //         quantity: 63,
// //         inventoryStatus: "INSTOCK",
// //         rating: 3,
// //         orders: [
// //           {
// //             id: "1009-0",
// //             productCode: "cm230f032",
// //             date: "2020-06-24",
// //             amount: 299,
// //             quantity: 1,
// //             customer: "Kadeem Mujtaba",
// //             status: "PENDING",
// //           },
// //           {
// //             id: "1009-1",
// //             productCode: "cm230f032",
// //             date: "2020-05-11",
// //             amount: 299,
// //             quantity: 1,
// //             customer: "Ashley Wickens",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1009-2",
// //             productCode: "cm230f032",
// //             date: "2019-02-07",
// //             amount: 299,
// //             quantity: 1,
// //             customer: "Julie Johnson",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1009-3",
// //             productCode: "cm230f032",
// //             date: "2020-04-26",
// //             amount: 299,
// //             quantity: 1,
// //             customer: "Tony Costa",
// //             status: "CANCELLED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1010",
// //         code: "plb34234v",
// //         name: "Gold Phone Case",
// //         description: "Product Description",
// //         image: "gold-phone-case.jpg",
// //         price: 24,
// //         category: "Accessories",
// //         quantity: 0,
// //         inventoryStatus: "OUTOFSTOCK",
// //         rating: 4,
// //         orders: [
// //           {
// //             id: "1010-0",
// //             productCode: "plb34234v",
// //             date: "2020-02-04",
// //             amount: 24,
// //             quantity: 1,
// //             customer: "James Butt",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1010-1",
// //             productCode: "plb34234v",
// //             date: "2020-05-05",
// //             amount: 48,
// //             quantity: 2,
// //             customer: "Josephine Darakjy",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1011",
// //         code: "4920nnc2d",
// //         name: "Green Earbuds",
// //         description: "Product Description",
// //         image: "green-earbuds.jpg",
// //         price: 89,
// //         category: "Electronics",
// //         quantity: 23,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //         orders: [
// //           {
// //             id: "1011-0",
// //             productCode: "4920nnc2d",
// //             date: "2020-06-01",
// //             amount: 89,
// //             quantity: 1,
// //             customer: "Art Venere",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1012",
// //         code: "250vm23cc",
// //         name: "Green T-Shirt",
// //         description: "Product Description",
// //         image: "green-t-shirt.jpg",
// //         price: 49,
// //         category: "Clothing",
// //         quantity: 74,
// //         inventoryStatus: "INSTOCK",
// //         rating: 5,
// //         orders: [
// //           {
// //             id: "1012-0",
// //             productCode: "250vm23cc",
// //             date: "2020-02-05",
// //             amount: 49,
// //             quantity: 1,
// //             customer: "Lenna Paprocki",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1012-1",
// //             productCode: "250vm23cc",
// //             date: "2020-02-15",
// //             amount: 49,
// //             quantity: 1,
// //             customer: "Donette Foller",
// //             status: "PENDING",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1013",
// //         code: "fldsmn31b",
// //         name: "Grey T-Shirt",
// //         description: "Product Description",
// //         image: "grey-t-shirt.jpg",
// //         price: 48,
// //         category: "Clothing",
// //         quantity: 0,
// //         inventoryStatus: "OUTOFSTOCK",
// //         rating: 3,
// //         orders: [
// //           {
// //             id: "1013-0",
// //             productCode: "fldsmn31b",
// //             date: "2020-04-01",
// //             amount: 48,
// //             quantity: 1,
// //             customer: "Simona Morasca",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1014",
// //         code: "waas1x2as",
// //         name: "Headphones",
// //         description: "Product Description",
// //         image: "headphones.jpg",
// //         price: 175,
// //         category: "Electronics",
// //         quantity: 8,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 5,
// //         orders: [
// //           {
// //             id: "1014-0",
// //             productCode: "waas1x2as",
// //             date: "2020-05-15",
// //             amount: 175,
// //             quantity: 1,
// //             customer: "Lenna Paprocki",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1014-1",
// //             productCode: "waas1x2as",
// //             date: "2020-01-02",
// //             amount: 175,
// //             quantity: 1,
// //             customer: "Donette Foller",
// //             status: "CANCELLED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1015",
// //         code: "vb34btbg5",
// //         name: "Light Green T-Shirt",
// //         description: "Product Description",
// //         image: "light-green-t-shirt.jpg",
// //         price: 49,
// //         category: "Clothing",
// //         quantity: 34,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //         orders: [
// //           {
// //             id: "1015-0",
// //             productCode: "vb34btbg5",
// //             date: "2020-07-02",
// //             amount: 98,
// //             quantity: 2,
// //             customer: "Mitsue Tollner",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1016",
// //         code: "k8l6j58jl",
// //         name: "Lime Band",
// //         description: "Product Description",
// //         image: "lime-band.jpg",
// //         price: 79,
// //         category: "Fitness",
// //         quantity: 12,
// //         inventoryStatus: "INSTOCK",
// //         rating: 3,
// //         orders: [],
// //       },
// //       {
// //         id: "1017",
// //         code: "v435nn85n",
// //         name: "Mini Speakers",
// //         description: "Product Description",
// //         image: "mini-speakers.jpg",
// //         price: 85,
// //         category: "Clothing",
// //         quantity: 42,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //         orders: [
// //           {
// //             id: "1017-0",
// //             productCode: "v435nn85n",
// //             date: "2020-07-12",
// //             amount: 85,
// //             quantity: 1,
// //             customer: "Minna Amigon",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1018",
// //         code: "09zx9c0zc",
// //         name: "Painted Phone Case",
// //         description: "Product Description",
// //         image: "painted-phone-case.jpg",
// //         price: 56,
// //         category: "Accessories",
// //         quantity: 41,
// //         inventoryStatus: "INSTOCK",
// //         rating: 5,
// //         orders: [
// //           {
// //             id: "1018-0",
// //             productCode: "09zx9c0zc",
// //             date: "2020-07-01",
// //             amount: 56,
// //             quantity: 1,
// //             customer: "Abel Maclead",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1018-1",
// //             productCode: "09zx9c0zc",
// //             date: "2020-05-02",
// //             amount: 56,
// //             quantity: 1,
// //             customer: "Minna Amigon",
// //             status: "RETURNED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1019",
// //         code: "mnb5mb2m5",
// //         name: "Pink Band",
// //         description: "Product Description",
// //         image: "pink-band.jpg",
// //         price: 79,
// //         category: "Fitness",
// //         quantity: 63,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //         orders: [],
// //       },
// //       {
// //         id: "1020",
// //         code: "r23fwf2w3",
// //         name: "Pink Purse",
// //         description: "Product Description",
// //         image: "pink-purse.jpg",
// //         price: 110,
// //         category: "Accessories",
// //         quantity: 0,
// //         inventoryStatus: "OUTOFSTOCK",
// //         rating: 4,
// //         orders: [
// //           {
// //             id: "1020-0",
// //             productCode: "r23fwf2w3",
// //             date: "2020-05-29",
// //             amount: 110,
// //             quantity: 1,
// //             customer: "Kiley Caldarera",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1020-1",
// //             productCode: "r23fwf2w3",
// //             date: "2020-02-11",
// //             amount: 220,
// //             quantity: 2,
// //             customer: "Graciela Ruta",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1021",
// //         code: "pxpzczo23",
// //         name: "Purple Band",
// //         description: "Product Description",
// //         image: "purple-band.jpg",
// //         price: 79,
// //         category: "Fitness",
// //         quantity: 6,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 3,
// //         orders: [
// //           {
// //             id: "1021-0",
// //             productCode: "pxpzczo23",
// //             date: "2020-02-02",
// //             amount: 79,
// //             quantity: 1,
// //             customer: "Cammy Albares",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1022",
// //         code: "2c42cb5cb",
// //         name: "Purple Gemstone Necklace",
// //         description: "Product Description",
// //         image: "purple-gemstone-necklace.jpg",
// //         price: 45,
// //         category: "Accessories",
// //         quantity: 62,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //         orders: [
// //           {
// //             id: "1022-0",
// //             productCode: "2c42cb5cb",
// //             date: "2020-06-29",
// //             amount: 45,
// //             quantity: 1,
// //             customer: "Mattie Poquette",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1022-1",
// //             productCode: "2c42cb5cb",
// //             date: "2020-02-11",
// //             amount: 135,
// //             quantity: 3,
// //             customer: "Meaghan Garufi",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1023",
// //         code: "5k43kkk23",
// //         name: "Purple T-Shirt",
// //         description: "Product Description",
// //         image: "purple-t-shirt.jpg",
// //         price: 49,
// //         category: "Clothing",
// //         quantity: 2,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 5,
// //         orders: [
// //           {
// //             id: "1023-0",
// //             productCode: "5k43kkk23",
// //             date: "2020-04-15",
// //             amount: 49,
// //             quantity: 1,
// //             customer: "Gladys Rim",
// //             status: "RETURNED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1024",
// //         code: "lm2tny2k4",
// //         name: "Shoes",
// //         description: "Product Description",
// //         image: "shoes.jpg",
// //         price: 64,
// //         category: "Clothing",
// //         quantity: 0,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //         orders: [],
// //       },
// //       {
// //         id: "1025",
// //         code: "nbm5mv45n",
// //         name: "Sneakers",
// //         description: "Product Description",
// //         image: "sneakers.jpg",
// //         price: 78,
// //         category: "Clothing",
// //         quantity: 52,
// //         inventoryStatus: "INSTOCK",
// //         rating: 4,
// //         orders: [
// //           {
// //             id: "1025-0",
// //             productCode: "nbm5mv45n",
// //             date: "2020-02-19",
// //             amount: 78,
// //             quantity: 1,
// //             customer: "Yuki Whobrey",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1025-1",
// //             productCode: "nbm5mv45n",
// //             date: "2020-05-21",
// //             amount: 78,
// //             quantity: 1,
// //             customer: "Fletcher Flosi",
// //             status: "PENDING",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1026",
// //         code: "zx23zc42c",
// //         name: "Teal T-Shirt",
// //         description: "Product Description",
// //         image: "teal-t-shirt.jpg",
// //         price: 49,
// //         category: "Clothing",
// //         quantity: 3,
// //         inventoryStatus: "LOWSTOCK",
// //         rating: 3,
// //         orders: [
// //           {
// //             id: "1026-0",
// //             productCode: "zx23zc42c",
// //             date: "2020-04-24",
// //             amount: 98,
// //             quantity: 2,
// //             customer: "Bette Nicka",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1027",
// //         code: "acvx872gc",
// //         name: "Yellow Earbuds",
// //         description: "Product Description",
// //         image: "yellow-earbuds.jpg",
// //         price: 89,
// //         category: "Electronics",
// //         quantity: 35,
// //         inventoryStatus: "INSTOCK",
// //         rating: 3,
// //         orders: [
// //           {
// //             id: "1027-0",
// //             productCode: "acvx872gc",
// //             date: "2020-01-29",
// //             amount: 89,
// //             quantity: 1,
// //             customer: "Veronika Inouye",
// //             status: "DELIVERED",
// //           },
// //           {
// //             id: "1027-1",
// //             productCode: "acvx872gc",
// //             date: "2020-06-11",
// //             amount: 89,
// //             quantity: 1,
// //             customer: "Willard Kolmetz",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //       {
// //         id: "1028",
// //         code: "tx125ck42",
// //         name: "Yoga Mat",
// //         description: "Product Description",
// //         image: "yoga-mat.jpg",
// //         price: 20,
// //         category: "Fitness",
// //         quantity: 15,
// //         inventoryStatus: "INSTOCK",
// //         rating: 5,
// //         orders: [],
// //       },
// //       {
// //         id: "1029",
// //         code: "gwuby345v",
// //         name: "Yoga Set",
// //         description: "Product Description",
// //         image: "yoga-set.jpg",
// //         price: 20,
// //         category: "Fitness",
// //         quantity: 25,
// //         inventoryStatus: "INSTOCK",
// //         rating: 8,
// //         orders: [
// //           {
// //             id: "1029-0",
// //             productCode: "gwuby345v",
// //             date: "2020-02-14",
// //             amount: 4,
// //             quantity: 80,
// //             customer: "Maryann Royster",
// //             status: "DELIVERED",
// //           },
// //         ],
// //       },
// //     ];
// //   },

// //   getProductsMini() {
// //     return Promise.resolve(this.getProductsData().slice(0, 5));
// //   },

// //   getProductsSmall() {
// //     return Promise.resolve(this.getProductsData().slice(0, 10));
// //   },

// //   getProducts() {
// //     return Promise.resolve(this.getProductsData());
// //   },

// //   getProductsWithOrdersSmall() {
// //     return Promise.resolve(this.getProductsWithOrdersData().slice(0, 10));
// //   },

// //   getProductsWithOrders() {
// //     return Promise.resolve(this.getProductsWithOrdersData());
// //   },
// // };
