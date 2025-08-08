import { useCallback, useEffect, useMemo, useState } from "react";
import ReactFlow, { // Importing ReactFlow for visualizing flow diagrams with nodes and edges.
  Background, // Importing Background component from ReactFlow for grid or background visuals.
  Controls, // Importing Controls component from ReactFlow for zoom and pan controls.
  MiniMap, // Importing MiniMap component from ReactFlow to provide an overview of the flow chart.
  addEdge, // Importing addEdge function from ReactFlow to add edges between nodes.
  reconnectEdge, // Importing reconnectEdge function from ReactFlow to reconnect existing edges.
  useEdgesState, // Importing useEdgesState hook from ReactFlow to manage edge state.
  useNodesState, // Importing useNodesState hook from ReactFlow to manage node state.
} from "reactflow"; // Importing all necessary components from the ReactFlow library.

import { getActivityConnections } from "../Task/TaskAPI";
import CustomNode from "../Task/CustomNode";
import { Dialog } from "primereact/dialog";
import { useMediaQuery } from "react-haiku";
import { Tooltip, useTheme } from "@mui/material";
import CustomDialog from "../components/shared/confirmationDialog/dialog.component";
import { fetchJobDetails, updateSequentialStatus } from "./JobReviewerAPI";

export default function ActivityFlowToRevertActivities({
  job,
  setJob,
  showDialog,
  setShowDialog,
  setSnackbarContent,
  setOpenSnackbar
}) {
  const theme = useTheme();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [showConfirmationDialog, setConfirmationDialog] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [renderData,setRenderData]=useState(false)
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTab = useMediaQuery(theme.breakpoints.down("md"));
  const [snackbarMessage,setSnackbarMessage]=useState(null)
  const [showSnackbar,setSnackbar]=useState(false)
  // useEffect(()=>{
  //   fetchData()
  // },[renderData])
  // const fetchData=async()=>{
  //   const jobDetails=await fetchJobDetails(job?.jobID)
  //   setJob(jobDetails)
  //   console.log("Job Details:",job)
  // }
  const nodeTypes = useMemo(
    () => ({
      customNode: CustomNode,
    }),
    []
  );
  const fetchActivities = async () => {
    const activityconnections = await getActivityConnections(job?.task?.taskId);
    const nodesData = job?.task?.activityList?.map((activity) => ({
      id: activity.activityId, // Assign activityId to node ID.
      type: "customNode",
      data: {
        label: (
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              alignContent: "center",
              columnGap: "0.2rem",
            }}
          >
            {activity.activityName}
            <div>
              {activity.actvityStatus === "Completed" ? (
                <Tooltip title="Completed" placement="right">
                  <i
                    className="pi pi-check"
                    style={{
                      fontSize: "0.45rem",
                      color: "blue",
                      background: "#F5F5F5",
                      borderRadius: "50%",
                      padding: "0.2rem",
                    }}
                  ></i>
                </Tooltip>
              ) : // {/* Display  the status using tooltip*/}
              activity.actvityStatus === "Rejected" ? (
                <Tooltip title="Rejected" placement="right">
                  <i
                    className="pi pi-times"
                    style={{
                      fontSize: "0.45rem",
                      color: "red",
                      background: "#F5F5F5",
                      borderRadius: "50%",
                      padding: "0.2rem",
                    }}
                  ></i>
                </Tooltip>
              ) : activity.actvityStatus === "Aborted" ? (
                <Tooltip title="Aborted" placement="right">
                  <i
                    className="pi pi-ban"
                    style={{
                      fontSize: "0.45rem",
                      color: "red",
                      background: "#F5F5F5",
                      borderRadius: "50%",
                      padding: "0.2rem",
                    }}
                  ></i>
                </Tooltip>
              ) : activity.actvityStatus === "Sent For Approval" ? (
                <Tooltip title="Sent For Approval" placement="right">
                  <i
                    className="pi pi-send"
                    style={{
                      fontSize: "0.45rem",
                      color: "green",
                      background: "#F5F5F5",
                      borderRadius: "50%",
                      padding: "0.2rem",
                    }}
                  ></i>
                </Tooltip>
              ) : 
              activity.actvityStatus === "Started" ? (
                <Tooltip title="Started" placement="right">
                  <i
                    className="pi pi-play"
                    style={{
                      fontSize: "0.45rem",
                      color: "blue",
                      background: "#F5F5F5",
                      borderRadius: "50%",
                      padding: "0.2rem",
                    }}
                  ></i>
                </Tooltip>
              ) : activity.actvityStatus === "Review Started" ? (
                <Tooltip title="Review Started" placement="right">
                  <i
                    className="pi pi-file-check"
                    style={{
                      fontSize: "0.45rem",
                      color: "#E9762B",
                      background: "#F5F5F5",
                      borderRadius: "50%",
                      padding: "0.2rem",
                    }}
                  ></i>
                </Tooltip>
              ) : activity.actvityStatus === "Not Started" ? (
                <Tooltip title="Not Started" placement="right">
                  <i
                    className="pi pi-stopwatch"
                    style={{
                      fontSize: "0.45rem",
                      color: "#06b6d4",
                      background: "#F5F5F5",
                      borderRadius: "50%",
                      padding: "0.2rem",
                    }}
                  ></i>
                </Tooltip>
              ) : (
                ""
              )}
            </div>
          </div>
        ),
        sequence: activity.sequence,
        activityName: activity.activityName,
        activityId:activity.activityId,
      }, // Set node label and sequence from activity data.
      position: { x: Number(activity.xPos), y: Number(activity.yPos) }, // Set node position based on activity's xPos and yPos.
    }));

    setNodes(nodesData); // Set nodes with generated nodesData.
    console.log("Nodes data:", nodesData);
    if (activityconnections?.length > 0) {
      // If there are activity connections available.
      const linksData = activityconnections.map((connection) => ({
        id: connection.sourceId + connection.targetId, // Create a unique ID for the edge.
        source: connection.sourceId, // Set the source ID for the connection.
        target: connection.targetId, // Set the target ID for the connection.
        animated: true, // Enable animation for the connection (edge).
        data: {
          sourceName: connection.source, // Set source name for the connection.
          targetName: connection.target, // Set target name for the connection.
        },
      }));

      setEdges(linksData); // Set edges with generated linksData.
      console.log("Edge data:", JSON.stringify(linksData));
      console.log("Node data:", JSON.stringify(nodesData));
    }
  };
  const handleNodeClick = (event, node) => {
    console.log("Clicked node", node.data.activityName);
    setSelectedNode(node.data);
    setConfirmationDialog(true);
  };
  useEffect(() => {
    console.log("Useeffect inside react flow");
    fetchActivities();
  }, []);

  return (
    <>
      <Dialog
        visible={showDialog}
        header={
          <Tooltip title="Click on a particular node to revert back to that particular sequence of activity">
            Revert back to a particular activity for <span style={{ color: "red" }}>{job.jobName} </span>?
          </Tooltip>
        }
        onHide={() => {
          setShowDialog(false);
          setJob(null);
        }}
        style={{ width: isMobile || isTab ? "100%" : "80%", zIndex: "100" }}
      >
        {showDialog && (
          <div
            style={{
              background: "#F5F5F5",
              height: "30rem",
              width: "100%",
              display: "flex",
              alignItems: "center",
            }}
          >
            <ReactFlow
              nodeTypes={nodeTypes}
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              attributionPosition="top-right"
              snapToGrid={true}
              nodesDraggable={false}
              edgesUpdatable={false}
              fitView
              onNodeClick={handleNodeClick}
              
            >
              <MiniMap />
              <Background />
              <Controls />
              {console.log("Rendering ReactFlow")}
            </ReactFlow>
          </div>
        )}
      </Dialog>
      {showConfirmationDialog && (
        <CustomDialog
          open={showConfirmationDialog}
          setOpen={setConfirmationDialog}
          proceedButtonClick={async() => {
            console.log("Handle Proceed Button Click",job);
            await updateSequentialStatus(job.jobID,selectedNode.activityId,selectedNode.sequence)
            
            setSnackbarContent({dialog:'Update Successful',severity:'success'})
            setOpenSnackbar(true)
            setConfirmationDialog(false);
            setRenderData(!renderData)
            setJob(null)
            setShowDialog(false)
          }}
          title={
            <>
              Are you sure you wish to revert the job to this particular
              activity (
              <span style={{ color: "red" }}>{selectedNode.activityName}</span>
              )?
            </>
          }
          cancelButtonText={"Cancel"}
          proceedButtonText={"Proceed"}
        />
      )}
       </>
  );
}
