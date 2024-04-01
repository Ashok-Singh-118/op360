import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useEffect, useState } from "react";

export default function TaskReviewer(props){

const [allTasks,setAllTasks] = useState([]);
const [taskUpdated,setTaskUpdated] = useState(false);
const [approver, setApprover] = useState('');


useEffect(() => {

    //===============GET THIS VALUE FROM CONTEXT ==================
    setApprover('somnath.deshmukh@greenwave.co.in');

    const fetchAllTasks = async () => {
      const options = {
        method: "GET",
        headers: { accept: "application/json" },
      };

      await fetch("http://localhost:8084/tasks/utility/alltask", options)
        .then((resp) => resp.json())
        .then((data) => {
          setAllTasks(data);

          console.log(data);

          setAllTasks(data.filter(task => task.reviewer===approver));

        });
    };

    fetchAllTasks();

  }, [taskUpdated]);

    return <div>
        <h1>Task Approve</h1>
    <DataTable value={allTasks}>

        <Column field="taskId" header='Task ID'></Column>
        <Column field="taskName" header='Task Name'></Column>
        <Column field="creationTime" header='Creation Time'></Column>
        <Column field="creator" header='Creator'></Column>
        <Column field="hourMinutes" header='Total Duration(H:M)'></Column>
        <Column field="reviewer" header='Task Reviewer'></Column>
        
        </DataTable>

    </div>
}