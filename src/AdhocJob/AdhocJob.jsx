import React, { useEffect, useState } from 'react'
import { geAllJobsByTenant } from '../JobAssign/JobAssignAPI';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { Badge, Container, Fab, Tooltip } from '@mui/material';


export default function AdhocJob() {
  const [adhocJobs,setAdhocJobs]=useState([])
  const [globalFilter, setGlobalFilter] = useState(null);
  // const [showCreation, setShowCreation] = useState(true);


  useEffect(()=>
  {
    console.log("useEffect() for Adhoc Job called")
    fetchAllJobs();


  },[])

  const fetchAllJobs = async () => {
    let jobs = await geAllJobsByTenant();
   
    if (jobs) {
      jobs=jobs.filter(job=>job.adhoc)
      console.log('Filtered Jobs : ',jobs)
      setAdhocJobs(jobs);
    }
  };




  const renderHeader = () => {
    return (
      <div>
      <span className="p-input-icon-right">
      <i className="pi pi-search" />
      <InputText
        type="search"
        className="p-inputtext-sm"
        onInput={(e) => setGlobalFilter(e.target.value)}
        placeholder="Search.."
      />
    </span>
  </div>
);
};
  const header = renderHeader();

 


  return (
    <div>
 <Container maxWidth="lg">
<DataTable
  value={adhocJobs}
  removableSort
  paginator
  rows={5}
  rowsPerPageOptions={[5, 10, 25, 50]}
  header={header}
  globalFilter={globalFilter}
>
  <Column field="jobName" header="Job Name" sortable></Column>
  <Column field="approver" header="Approver" sortable></Column>
  <Column
    header="Asset Group"
    sortable
    body={(rowData) => rowData.task?.assetGroup || 'N/A'}
  ></Column>
</DataTable>



{/* <Tooltip title="Add Job" placement="top">
          <Fab
            size="large"
            variant="extended"
            color="secondary"
            aria-label="add"
            sx={{ position: "fixed", left: "94%", bottom: "5%" }}
            // onClick={() => navigate("/workflow/userDetails")}
          >
            
            <i className="pi pi-user-plus"></i>

            <Badge
              //badgeContent={overviewTableData.length}
              color="primary"
            ></Badge>
          </Fab>
        </Tooltip> */}

        </Container>
    </div>
    
  )
}
