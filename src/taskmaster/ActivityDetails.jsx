import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useCallback, useEffect, useState } from "react";
import ReactFlow, { Background, Controls ,useNodesState, useEdgesState, addEdge} from 'reactflow';



export default function ActivityDetails(props) {
  
      const [task, setTask] = useState({});
      const [activities,setActivities] = useState([]);
      const [activityConnections,setActivityConnections] = useState([]);
      const [activityNodePositions,setActivityNodePositions] = useState([]);
    

  useEffect(() => {
  
    setTask(props.task);

    setActivities(props.task ? props.task.activityList : '');   

    setActivityNodePositions(props.activityNodePositions);
   
  }, [props]);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);


  useEffect(() => {

    if(task && task.activityList)
    setNodes(task.activityList.map((nodePosition) => {

        return {
            id : nodePosition.activityId , 
            position: { x: nodePosition.xPos , y: nodePosition.yPos}, 
            data: { label: nodePosition.actAbrv},
            // dragging : true,
        }

    }));

    // console.log(nodes);

    setActivityConnections(props.activityConnections);

    if(activityConnections)
    setEdges(activityConnections.map(activityConnection => {

      return {id : activityConnection.SourceId , source : activityConnection.SourceId, target : activityConnection.TargetId,type : 'smoothstep'}

    }));

  },[props]);


  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  return (
    <div>

      <DataTable value={task ? task.activityList : []}>

        <Column field="sequence" header="Order" headerStyle={{backgroundColor : 'black', color : 'white'}}></Column>
        <Column field="activityName" header="Activity Name" headerStyle={{backgroundColor : 'black', color : 'white'}}></Column>
        <Column field="logbook" header="Logbook" headerStyle={{backgroundColor : 'black', color : 'white'}}></Column>
        <Column field="duration" header="Duration" headerStyle={{backgroundColor : 'black', color : 'white'}}></Column>

      </DataTable>

      <div style={{position : 'relative', width: '100vw', height: '100vh', bottom : 0, left : 0}}>
        <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect}>
            <Background/>
            <Controls/>
        </ReactFlow>    
      </div>
    </div>
  );
}
