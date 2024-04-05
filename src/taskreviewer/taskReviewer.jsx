import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Tag } from "primereact/tag";
import { useEffect, useRef, useState } from "react";
import ActivityDetails from "../taskmaster/ActivityDetails";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Toast } from "primereact/toast";
import { InputText } from "primereact/inputtext";

export default function TaskReviewer() {
  const [allTasks, setAllTasks] = useState([]);
  const [taskUpdated, setTaskUpdated] = useState(false);
  const [approver, setApprover] = useState("");
  const [approved, setApproved] = useState(false);
  const [approveDisabled, setApproveDisabled] = useState(false);
  const [rejectDisabled, setRejectDisabled] = useState(false);
  const [selectedTask, setSelectedTask] = useState({});
  const [activityConnections, setActivityConnections] = useState([]);
  const [expandedRows, setExpandedRows] = useState([]);
  const [reviewDialogVisible, setReviewDialogVisible] = useState(false);
  const [remarks,setRemarks] = useState('');

  const toast = useRef(null);

  useEffect(() => {
    //===============GET THIS VALUE FROM CONTEXT =================//
    setApprover("somnath.deshmukh@greenwave.co.in");

    const fetchAllTasks = async () => {
      const options = {
        method: "GET",
        headers: { accept: "application/json" },
      };

      await fetch("http://localhost:8084/tasks/utility/alltask", options)
        .then((resp) => resp.json())
        .then((data) => {
          // setAllTasks(data);

          console.log(data);

          const filteredTask = data.filter(
            (task) =>
              task.reviewer === "somnath.deshmukh@greenwave.co.in" &&
              task.status === "Pending"
          );

          console.log(filteredTask);

          setAllTasks(filteredTask);
        });
    };

    fetchAllTasks();
  }, [selectedTask]);

  useEffect(() => {
    const options = {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    };

    const fetchAllActivityConnections = async () => {
      if (selectedTask)
        await fetch(
          "http://localhost:8084/tasks/getAllActivityConnections?taskid=" +
            selectedTask.taskId,
          options
        )
          .then((resp) => resp.json())
          .then((data) => {
            setActivityConnections(data);

            console.log(data);
          });
    };

    fetchAllActivityConnections();
  }, [selectedTask]);

  const renderApproveTag = (rowData) => {
    return (
      <Tag
        type="button"
        label="Approve"
        onClick={() => {
          rowData.status = "Published";

          // alert(rowData.taskId);
        }}
        style={{ height: 40, width: 80 }}
        value="Approve"
      />
    );
  };

  const renderRejectTag = (rowData) => {
    return (
      <Tag
        type="button"
        label="Reject"
        onClick={() => {
          rowData.status = "Not Ready";

          setRejectDisabled(true);

          // alert(rowData.taskId);
        }}
        disabled={true}
        style={{ height: 40, width: 80 }}
        value="Reject"
      />
    );
  };

  const rowClickHandler = (event) => {
    setSelectedTask(event.data);

    console.log(event.data);

    setReviewDialogVisible(true);
  };

  const approveRejectHandler = (task) => {
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(task),
    };

    const updateTask = async () => {
      await fetch("http://localhost:8084/tasks/updateTask", options)
        .then((resp) => resp.json())
        .then((data) => {
          console.log(data);

          setSelectedTask(task);
        });
    };

    updateTask();
  };

  const renderAccordionForApproveOrReject = (task) => {
    return (
      <div>
        <Accordion>
          <AccordionTab>
          
          
            <ActivityDetails
              task={task}
              activityConnections={activityConnections}
            />

<InputText placeholder="Enter remarks" style={{position : 'relative',margin : '5rem',left : 42,height : 50,width : '50rem'}} onChange={(event) => setRemarks(event.target.value)}/>

            <Button
              label="Approve"
              type="button"
              onClick={() => {
                setApproved(true);

                task.status = "Published";
                task.remarks = remarks;

                console.log(task);

                approveRejectHandler(task);

                toast.current.show({ severity: 'info', summary: 'Info', detail: 'Task Approved' });

              }}
              style={{ position: "relative",
               right: "50rem",
               backgroundColor : 'green'
               }}
            />

            <Button
              label="Reject"
              type="button"
              onClick={() => {
                setApproved(false);

                task.status = "Rejected";
                task.remarks = remarks;

                console.log(task);

                approveRejectHandler(task);

                toast.current.show({ severity: 'info', summary: 'Info', detail: 'Task Rejected'});

              }}
              style={{ position: "relative", right: "18rem",bottom : 0,
              backgroundColor : 'red'
            }}
            />

          

          </AccordionTab>
        </Accordion>
      </div>
    );
  };

  return (
    <div>
      <h1>Task Approve</h1>

      <Toast ref={toast} />

      <DataTable
        value={allTasks}
        dataKey="taskId"
        stripedRows
        onRowClick={rowClickHandler}
        selection={selectedTask}
        onSelectionChange={(e) => setSelectedTask(e.value)}
      >
        <Column body={renderAccordionForApproveOrReject}></Column>

        <Column field="taskId" header="Task ID"></Column>
        <Column field="taskName" header="Task Name"></Column>
        <Column field="creationTime" header="Creation Time"></Column>
        <Column field="creator" header="Creator"></Column>
        <Column field="hourMinutes" header="Total Duration(H:M)"></Column>
        <Column field="reviewer" header="Task Reviewer"></Column>

        {/* <Column field="taskId" header='Approve' body={renderApproveTag}></Column>
        <Column field="taskId" header='Reject' body={renderRejectTag}></Column> */}

      </DataTable>
    </div>
  );
}
