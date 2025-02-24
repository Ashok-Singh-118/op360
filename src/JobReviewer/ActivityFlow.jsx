import { useCallback, useEffect } from "react";
import ReactFlow, { // Importing ReactFlow for visualizing flow diagrams with nodes and edges.
    Background, // Importing Background component from ReactFlow for grid or background visuals.
    Controls, // Importing Controls component from ReactFlow for zoom and pan controls.
    MiniMap, // Importing MiniMap component from ReactFlow to provide an overview of the flow chart.
    addEdge, // Importing addEdge function from ReactFlow to add edges between nodes.
    reconnectEdge, // Importing reconnectEdge function from ReactFlow to reconnect existing edges.
    useEdgesState, // Importing useEdgesState hook from ReactFlow to manage edge state.
    useNodesState, // Importing useNodesState hook from ReactFlow to manage node state.
  } from "reactflow"; // Importing all necessary components from the ReactFlow library.
  import { Button as PrimeReactButton } from "primereact/button"; // Button component from PrimeReact, renamed to PrimeReactButton
  import {
    Avatar, // Component for displaying user avatars
    Badge, // Component for displaying notifications or status
    Chip, // Component for displaying small blocks of information
    InputAdornment, // Component for adding adornments to input fields
    Tooltip as MuiTooltip, // Tooltip component from Material-UI, renamed to MuiTooltip
    TextField, // Component for input fields
    Tooltip,
    useMediaQuery,
    useTheme, // Tooltip component from Material-UI
  } from "@mui/material";
  
  
import { getActivityConnections } from "../Task/TaskAPI";

export default function ActivityFlow({job}) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

    useEffect(()=>{
        fetchActivities()
    },[])
    const fetchActivities=async()=>{
        
        const activityconnections=await getActivityConnections(job.task.taskId)
        const nodesData = job?.task?.activityList?.map((activity) => ({
          id: activity.activityId, // Assign activityId to node ID.
          type: "customNode",
          data: {
            label: (
              <div style={{ display: "flex", flexDirection: "row" }}>
                {activity.activityName}
                <>
                  {/* Show activity status using primereact's button */}
                  {activity.actvityStatus === "Completed" ? (
                    <MuiTooltip title="Completed" placement="right">
                      {/* Display  the status using tooltip*/}
                      <PrimeReactButton
                        icon="pi pi-check"
                        rounded
                        text
                        raised
                        //size="small"
                        style={{
                          height: "2.2rem",
                          width: "2.2rem",
                          cursor: "default",
                          boxShadow: "none",
                          background: "#e3f2fd",
                        }}
                        aria-label="Filter"
                      />
                    </MuiTooltip>
                  ) : // {/* Display  the status using tooltip*/}
                  activity.actvityStatus === "Rejected" ? (
                    <MuiTooltip title="Rejected" placement="right">
                      {/* Display  the status using tooltip*/}
                      <PrimeReactButton
                        icon="pi pi-times"
                        rounded
                        text
                        raised
                        //size="small"
                        severity="danger"
                        style={{
                          height: "2.2rem",
                          width: "2.2rem",
                          cursor: "default",
                          boxShadow: "none",
                          background: "#fce4ec",
                        }}
                      />
                    </MuiTooltip>
                  ) : activity.actvityStatus === "Aborted" ? (
                    <MuiTooltip title="Aborted" placement="right">
                      {/* Display  the status using tooltip*/}
                      <PrimeReactButton
                        icon="pi pi-times"
                        rounded
                        text
                        raised
                        //size="small"
                        severity="danger"
                        style={{
                          height: "2.2rem",
                          width: "2.2rem",
                          cursor: "default",
                          boxShadow: "none",
                          background: "#fce4ec",
                        }}
                      />
                    </MuiTooltip>
                  ) : activity.actvityStatus === "Sent For Approval" ? (
                    <MuiTooltip title="Sent For Approval" placement="right">
                      {/* Display  the status using tooltip*/}
                      <PrimeReactButton
                        icon="pi pi-send"
                        rounded
                        text
                        raised
                        // size="small"
                        severity="success"
                        style={{
                          height: "2.2rem",
                          width: "2.2rem",
                          cursor: "default",
                          boxShadow: "none",
                          background: "#e8f5e9",
                        }}
                      />
                    </MuiTooltip>
                  ) : // {/* Show activity status using primereact's button */}
                  activity.actvityStatus === "Started" ? (
                    <MuiTooltip title="Started" placement="right">
                      {/* Display  the status using tooltip*/}
                      {/* Show activity status using primereact's button */}
                      <PrimeReactButton
                        icon="pi pi-play"
                        rounded
                        text
                        raised
                        size="small"
                        severity="help"
                        style={{
                          height: "2.2rem",
                          width: "2.2rem",
                          cursor: "default",
                          boxShadow: "none",
                          background: "#ede7f6",
                        }}
                      />
                    </MuiTooltip>
                  ) : activity.actvityStatus === "Review Started" ? (
                    //   Display  the status using tooltip
                    //  Show activity status using primereact's button

                    <MuiTooltip title="Review Started" placement="right">
                      <PrimeReactButton
                        icon="pi pi-file-check"
                        rounded
                        text
                        raised
                        //size="small"
                        severity="secondary"
                        style={{
                          height: "2.2rem",
                          width: "2.2rem",
                          cursor: "default",
                          boxShadow: "none",
                          background: "#e0e0e0",
                        }}
                      />
                    </MuiTooltip>
                  ) : activity.actvityStatus === "Not Started" ? (
                    //  Display  the status using tooltip
                    //  Show activity status using primereact's button

                    <MuiTooltip title="Not Started" placement="right">
                      <PrimeReactButton
                        icon="pi pi-stopwatch"
                        rounded
                        text
                        raised
                        style={{
                          height: "2.2rem",
                          width: "2.2rem",
                          cursor: "default",
                          boxShadow: "none",
                          background: "#eeeeee",
                        }}
                      />
                    </MuiTooltip>
                  ) : (
                    ""
                  )}
                </>
              </div>
            ),
            sequence: activity.sequence,
          }, // Set node label and sequence from activity data.
          position: { x: Number(activity.xPos), y: Number(activity.yPos) }, // Set node position based on activity's xPos and yPos.
        }));
  
          setNodes(nodesData); // Set nodes with generated nodesData.
  
          if (activityconnections?.length> 0) {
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
            console.log("Edge data:",JSON.stringify(linksData))
            console.log("Node data:",JSON.stringify(nodesData))
        }
}
    return (
        <div style={{ height: "30rem",width:'100%',display:'flex',alignItems:'center' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          
          
        //   nodesDraggable={false}
        //   edgesUpdatable={false}
          fitView
         >
            {/* <MiniMap /> */}
            <Background /> 
          {console.log("Rendering ReactFlow")}
        </ReactFlow>
        </div>
      );
}