import { Card } from "primereact/card";
import { useContext, useEffect, useState } from "react";

import { Column } from "primereact/column";
import { Tag } from "primereact/tag";
import { Knob } from "primereact/knob";

import TaskFormDialog from "./TaskFormDialog";

import AddTaskFormDialog from "./AddTaskFormDialog";
import { Button } from "primereact/button";
import MyContext from "./MyContext";
import { DataTable } from "primereact/datatable";
import { useNavigate } from "react-router-dom";
import { InputText } from "primereact/inputtext";

export default function TaskHome() {
  const [allTasks, setAllTasks] = useState([]);
  const [publishedTasks, setAllPublishedTasks] = useState([]);
  const [pendingTasks, setPendingTasks] = useState([]);
  const [draftTasks, setDraftTasks] = useState([]);
  const [rejectedTasks, setRejectedTasks] = useState([]);
  const [values, setValues] = useState([]);
  const [selectedTask, setSelectedTask] = useState({});
  const [rejectedCardStyle, setRejectedCardStyle] = useState({});
  const [allCardStyle, setAllCardStyle] = useState({});
  const [publishCardStyle, setPublishCardStyle] = useState({});
  const [pendingCardStyle, setPendingCardStyle] = useState({});
  const [draftStyle, setDraftStyle] = useState({});
  const [taskDialogVisible, setTaskDialogVisible] = useState(false);
  const [addTaskFormDialogVisible, setAddTaskFormDialogVisible] =
    useState(false);
  const [allGroups, setAllGroups] = useState([]);
  const [allDepts, setAllDepts] = useState([]);
  const [allAssetGroups, setAllAssetGroups] = useState([]);
  const [activityConnections, setActivityConnections] = useState([]);
  const [users, setUsers] = useState([]);
  const [taskUpdated, setTaskUpdated] = useState(false);
  const [activityNodePositions, setActivityNodePositions] = useState([]);
  const [taskAdded, setTaskAdded] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [taskId, setTaskId] = useState("");
  const [edges, setEdges] = useState([]);

  let options = {
    state: {
      task: {},
      groups: allGroups,
      depts: allDepts,
      assetGroups: allAssetGroups,
      activityConnections: activityConnections,
    },
  };

  useEffect(() => {
    const fetchAllTasks = async () => {
      const options = {
        method: "GET",
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      };

      await fetch("http://localhost:8095/tasks/alltasks", options)
        .then((resp) => resp.json())
        .then((data) => {
          console.log("data", data);

          setAllTasks(data.payload);

          console.log(data.payload);

          setValues(data.payload);
        });
      // .catch((e) => navigate("/"));
    };

    fetchAllTasks();
  }, [taskUpdated]);

  useEffect(() => {
    if (allTasks.length !== 0) {
      
      const published = allTasks.filter((task) => task.status === "Published");

      console.log(published);

      setAllPublishedTasks(published);
    }

    console.log("published ", publishedTasks);

    if (allTasks.length !== 0)
      setPendingTasks(allTasks.filter((task) => task.status === "Pending"));

    console.log("pendingTasks ", pendingTasks);

    if (allTasks.length !== 0)
      setDraftTasks(allTasks.filter((task) => task.status === "Not Ready"));

    console.log("draft tasks", draftTasks);

    if (allTasks.length !== 0)
      setRejectedTasks(allTasks.filter((task) => task.status === "Rejected"));

    console.log("rejected tasks", rejectedTasks);
  }, [allTasks]);

  useEffect(() => {
    const options = {
      method: "GET",
      headers: {
        accept: "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    };

    const fetchData = async () => {
      await fetch("http://localhost:8082/usermodule/allusers", options)
        .then((resp) => resp.json())
        .then((data) => {
          if (data) {
            console.log(data.payload);

            // data.payload.sort((a,b) => a.userName.charAt(0) - b.userName.charAt(0));

            setUsers(data.payload);
          }

          // console.log(rows);
        });
    };

    fetchData();
  }, []);

  useEffect(() => {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    };

    const fetchAllGroups = async () => {
      await fetch(
        "http://localhost:8082/usermodule/getallgroupdetails",
        options
      )
        .then((resp) => resp.json())
        .then((data) => {
          if (data) setAllGroups(data.payload);

          console.log("userGroups", allGroups);
        });
    };

    fetchAllGroups();
  }, []);

  useEffect(() => {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    };

    const fetchAllDepts = async () => {
      await fetch(
        "http://localhost:8082/usermodule/getalldeptartments",
        options
      )
        .then((resp) => resp.json())
        .then((data) => {
          if (data) {
            setAllDepts(data.payload);

            console.log("user dept", allDepts);
          }
        });
    };

    fetchAllDepts();
  }, []);

  useEffect(() => {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    };

    const fetchAllAssetGroups = async () => {
      await fetch("http://localhost:8088/api/assetgroups", options)
        .then((resp) => resp.json())
        .then((data) => {
          setAllAssetGroups(data);

          console.log(data);
        });
    };

    fetchAllAssetGroups();
  }, []);

  useEffect(() => {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    };

    const fetchAllActivityConnections = async () => {
      await fetch(
        "http://localhost:8095/tasks/getAllActivityConnectionsByTaskId?taskId=" +
          taskId
      )
        .then((resp) => resp.json())
        .then((data) => {
          setActivityConnections(data.payload);

          // if (options.state) options.state.activityConnections = data.payload;

          console.log(data);

          console.log(data.payload);

          if (options && options.state) options.state.edges = data.payload;
        });
    };

    fetchAllActivityConnections();
  }, [taskId]);

  useEffect(() => {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    };

    const fetchAllNodePositions = async () => {
      if (selectedTask)
        await fetch(
          "http://localhost:8095/tasks/getAllActivityNodePositionsByTaskId?taskId=" +
            selectedTask.taskId,
          options
        )
          .then((resp) => resp.json())
          .then((data) => {
            setActivityNodePositions(data.payload);

            console.log(data.payload);
          });
    };

    fetchAllNodePositions();
  }, [selectedTask]);

  const updateTaskHandler = (data) => {
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    };

    const updateTask = async () => {
      await fetch("http://localhost:8095/tasks/saveTask", options)
        .then((resp) => resp.json())
        .then((data) => {
          console.log(data);
        });
    };

    updateTask();

    setTaskUpdated(taskUpdated === true ? false : true);
  };

  const addTaskHandler = (task) => {
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(task),
    };

    console.log("options", options);

    const addTask = async () => {
      await fetch("http://localhost:8095/tasks/saveTask", options)
        .then((resp) => resp.json())
        .then((data) => {
          console.log(data);
        });
    };

    addTask();

    setTaskUpdated(taskUpdated === true ? false : true);
  };

  //initialize card style

  useEffect(() => {
    setAllCardStyle({
      height: 180,
      width: "33%",
      margin: 20,
      backgroundColor: "white",
    });

    setPublishCardStyle({
      height: 180,
      width: "33%",
      margin: 20,
      backgroundColor: "white",
    });

    setPendingCardStyle({
      height: 180,
      width: "33%",
      margin: 20,
      backgroundColor: "white",
    });

    setDraftStyle({
      height: 180,
      width: "33%",
      margin: 20,
      backgroundColor: "#white",
    });

    setRejectedCardStyle({
      height: 180,
      width: "33%",
      margin: 20,
      backgroundColor: "white",
    });
  }, [allTasks]);

  const allTaskClickHandler = () => {
    setValues(allTasks);

    setAllCardStyle({ ...allCardStyle, backgroundColor: "#f9f9f9" });

    setPublishCardStyle({ ...publishCardStyle, backgroundColor: "white" });

    setPendingCardStyle({ ...pendingCardStyle, backgroundColor: "white" });

    setDraftStyle({ ...draftStyle, backgroundColor: "white" });

    setRejectedCardStyle({ ...rejectedCardStyle, backgroundColor: "white" });
  };

  const allPublishedClickHandler = () => {
    setValues(publishedTasks);

    setAllCardStyle({ ...allCardStyle, backgroundColor: "white" });

    setPublishCardStyle({ ...publishCardStyle, backgroundColor: "#e6ffe6" });

    setPendingCardStyle({ ...pendingCardStyle, backgroundColor: "white" });

    setDraftStyle({ ...draftStyle, backgroundColor: "white" });

    setRejectedCardStyle({ ...rejectedCardStyle, backgroundColor: "white" });
  };

  const allPendingClickHandler = () => {
    setValues(pendingTasks);

    setAllCardStyle({ ...allCardStyle, backgroundColor: "white" });

    setPublishCardStyle({ ...publishCardStyle, backgroundColor: "white" });

    setPendingCardStyle({ ...pendingCardStyle, backgroundColor: "#f6f8ff" });

    setDraftStyle({ ...draftStyle, backgroundColor: "white" });

    setRejectedCardStyle({ ...rejectedCardStyle, backgroundColor: "white" });
  };

  const allDraftClickHandler = () => {
    setValues(draftTasks);

    setAllCardStyle({ ...allCardStyle, backgroundColor: "white" });

    setPublishCardStyle({ ...publishCardStyle, backgroundColor: "white" });

    setPendingCardStyle({ ...pendingCardStyle, backgroundColor: "white" });

    setDraftStyle({ ...draftStyle, backgroundColor: "#ffffcf" });

    setRejectedCardStyle({ ...rejectedCardStyle, backgroundColor: "white" });
  };

  const allrejectedClickHandler = () => {
    setValues(rejectedTasks);

    setAllCardStyle({ ...allCardStyle, backgroundColor: "white" });

    setPublishCardStyle({ ...publishCardStyle, backgroundColor: "white" });

    setPendingCardStyle({ ...pendingCardStyle, backgroundColor: "white" });

    setDraftStyle({ ...draftStyle, backgroundColor: "white" });

    setRejectedCardStyle({ ...rejectedCardStyle, backgroundColor: "#ffdbdb" });
  };

  const renderDepartment = (rowData) => {
    const departments = rowData.userDeptsList;

    return departments.map((department) => (
      <Tag key={department} value={department}></Tag>
    ));
  };

  const renderGroup = (rowData) => {
    const groups = rowData.userGroupsList;

    return groups.map((group) => <Tag key={group} value={group}></Tag>);
  };

  const navigate = useNavigate();

  const onRowClickHandler = (event) => {
    setSelectedTask(event.data);

    console.log(event.data);

    setTaskId(event.data.taskId);

    // setTaskDialogVisible(true);

    //  fetchAllActivityConnections(event.data.taskId);

    setTimeout(() => {
      options.state = {
        task: event.data,
        groups: allGroups,
        depts: allDepts,
        assetGroups: allAssetGroups,
        edges: edges,
      };

      navigate("/edittask", options);
    }, 1500);
  };

  console.log(activityConnections);
  console.log(taskId);
  console.log(selectedTask);

  useEffect(() => {
    setTaskId(selectedTask ? selectedTask.taskId : "");

    console.log(taskId);
  }, [selectedTask]);

  useEffect(() => {
    const fetchAllActivityConnections = (taskId) => {
      const option = {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      };

      const fetchActivityConnections = async () => {
        console.log(selectedTask);

        if (selectedTask && selectedTask.taskId) {
          await fetch(
            "http://localhost:8095/tasks/getAllActivityConnectionsByTaskId?taskId=" +
              selectedTask.taskId,
            option
          )
            .then((resp) => resp.json())
            .then((data) => {
              setActivityConnections(data.payload);

              console.log(data);

              console.log(data.payload);

              console.log(data.payload);

              console.log(activityConnections);
            });
        }
      };

      fetchActivityConnections();
    };

    fetchAllActivityConnections();
  }, [selectedTask]);

  const addTaskNavigationHandler = () => {
    const options = {
      state: {
        users: users,
        groups: allGroups,
        depts: allDepts,
        assetGroups: allAssetGroups,
        task: {
          taskId: "",
          taskName: "", // Shorthand property assignment, assuming taskName is defined
          reviewer: "",
          description: "",
          userGroupsList: [],
          userDeptsList: [],
          assetGroup: "",
          status: "",
          creator: "", // Assign the creator property from context
          creationTime: "",
        },
      },
    };

    navigate("/addtask", options);
  };

  return (
    <div style={{ position: "sticky" }}>
      <span
        style={{
          display: "flex",
          justifyContent: "center",
          textAlign: "center",
          position: "static",
        }}
      >
        <Card
          className="card1"
          style={allCardStyle}
          onClick={allTaskClickHandler}
        >
          <h3 style={{ position: "relative", bottom: 40 }}>All Tasks </h3>
          <Knob
            value={allTasks ? allTasks.length : 0}
            max={allTasks ? allTasks.length : 0}
            valueColor="#063948"
            disabled
            style={{ position: "relative", bottom: 40 }}
          />
        </Card>

        <Card
          className="card2"
          style={publishCardStyle}
          onClick={allPublishedClickHandler}
        >
          <h3 style={{ position: "relative", bottom: 40 }}>Published Tasks </h3>
          <Knob
            value={publishedTasks ? publishedTasks.length : 0}
            max={allTasks ? allTasks.length : 0}
            valueColor="green"
            disabled
            style={{ position: "relative", bottom: 40 }}
          />
        </Card>

        <Card
          className="card3"
          style={pendingCardStyle}
          onClick={allPendingClickHandler}
        >
          <h3 style={{ position: "relative", bottom: 40 }}>Pending Tasks </h3>
          <Knob
            value={pendingTasks ? pendingTasks.length : 0}
            max={allTasks ? allTasks.length : 0}
            valueColor="#13b3ec"
            disabled
            style={{ position: "relative", bottom: 40 }}
          />
        </Card>

        <Card
          className="card4"
          style={draftStyle}
          onClick={allDraftClickHandler}
        >
          <h3 style={{ position: "relative", bottom: 40 }}>Draft Tasks </h3>
          <Knob
            value={draftTasks ? draftTasks.length : 0}
            max={allTasks ? allTasks.length : 0}
            valueColor="#eaea16"
            disabled
            style={{ position: "relative", bottom: 40, color: "red" }}
          />
        </Card>

        <Card
          className="card5"
          style={rejectedCardStyle}
          onClick={allrejectedClickHandler}
        >
          <h3 style={{ position: "relative", bottom: 40 }}>Rejected Tasks</h3>
          <Knob
            value={rejectedTasks ? rejectedTasks.length : 0}
            max={allTasks ? allTasks.length : 0}
            valueColor="red"
            disabled
            style={{ position: "relative", bottom: 40 }}
          />
        </Card>
      </span>

      {/* <InputText value={taskName} placeholder="Enter task name to filter" onChange={(e) => {
       
       setTaskName(e.target.value);

       console.log(e.target.value);

       if(taskName)
       setValues(values.filter(value => value.taskName.includes(e.target.value)));
      
       else setValues(allTasks);
        
      }}/> */}

      <DataTable
        value={values}
        dataKey="taskId"
        stripedRows="true"
        tableStyle={{
          minWidth: "30rem",
          textAlign: "center",
          position: "absolute",
          left: 5,
        }}
        selectionMode="single"
        selection={selectedTask}
        onSelectionChange={(e) => setSelectedTask(e.value)}
        onRowClick={onRowClickHandler}
      >
        <Column field="taskName" sortable header="Task Name"></Column>
        <Column field="creator" sortable header="Creator"></Column>
        <Column field="creationTime" sortable header="Creation Time"></Column>
        <Column
          field="hourMinutes"
          sortable
          header="Total Duration(H:M)"
        ></Column>
        <Column field="noOfActivites" header="Activities"></Column>
        <Column field="description" header="Description"></Column>
        <Column field="status" sortable header="Status"></Column>
        <Column field="assetGroup" header="Asset Group"></Column>
        <Column field="reviewer" sortable header="Reviewer"></Column>
        <Column header="Department" body={renderDepartment}></Column>
        <Column header="Group" body={renderGroup}></Column>
      </DataTable>

      {/* <TaskFormDialog task={selectedTask} groups={allGroups} depts={allDepts} assetGroups={allAssetGroups}
       activityConnections={activityConnections} activityNodePositions={activityNodePositions} visible={taskDialogVisible} onHide={() => {
        
        setTaskDialogVisible(false);

        setSelectedTask(null);

        }}
       updateTaskHandler={updateTaskHandler} logbooks={[]}/>  */}

      {/*========/==========THIS IS FOR ADDING A NEW TASK}==========/===========*/}

      <Button
        id=""
        onClick={addTaskNavigationHandler}
        style={{
          position: "relative",
          left: "90rem",
          top: "40rem",
          backgroundColor: "#002db3",
        }}
      >
        <i className="pi pi-plus-circle"></i>
      </Button>

      {/* <AddTaskFormDialog visible={addTaskFormDialogVisible} onHide={() => setAddTaskFormDialogVisible(false)} users={users} groups={allGroups} depts={allDepts} assetGroups={allAssetGroups} addTaskHandler={addTaskHandler}
       logbooks={[]}  activityConnections={activityConnections} activityNodePositions={activityNodePositions}/> */}
    </div>
  );
}
