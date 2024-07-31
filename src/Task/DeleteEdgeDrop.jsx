import React, { useCallback, useEffect, useRef, useState } from "react";
import ReactFlow, {
  useNodesState,
  useEdgesState,
  Controls,
  reconnectEdge,
  addEdge,
  Background,
  EdgeText,
} from "reactflow";
import "./reactflow.css";
import { TextField, Button, Box } from "@mui/material";
import { animate } from "framer-motion";

const DeleteEdgeDrop = () => {
  const activityconnections = [
    {
      taskId: "T20240716T120008897",
      source: "Act 1",
      sourceId: "A20240716T120913736",
      target: "Act 3",
      targetId: "A20240716T121238791",
    },
    {
      taskId: "T20240716T120008897",
      source: "Act 2",
      sourceId: "A20240716T121135937",
      target: "Act 3",
      targetId: "A20240716T121238791",
    },
    {
      taskId: "T20240716T120008897",
      source: "Act 3",
      sourceId: "A20240716T121238791",
      target: "Act 4",
      targetId: "A20240716T121307527",
    },
    {
      taskId: "T20240716T120008897",
      source: "Act 3",
      sourceId: "A20240716T121238791",
      target: "Act 5",
      targetId: "A20240716T121613835",
    },
    {
      taskId: "T20240716T120008897",
      source: "Act 4",
      sourceId: "A20240716T121307527",
      target: "Act 6 ",
      targetId: "A20240716T121700699",
    },
    {
      taskId: "T20240716T120008897",
      source: "Act 5",
      sourceId: "A20240716T121613835",
      target: "Act 6 ",
      targetId: "A20240716T121700699",
    },
    {
      taskId: "T20240716T120008897",
      source: "Act 6 ",
      sourceId: "A20240716T121700699",
      target: "Act 7",
      targetId: "A20240716T121750392",
    },
  ];
  const acticityList = [
    {
      taskId: "T20240716T120008897",
      taskName: null,
      jobId: null,
      activityId: "A20240716T120913736",
      activityName: "Act 1",
      sequence: 1,
      logbook: "Fiama L&J Smooth Skin SG Bulk",
      duration: 5,
      xPos: -330.0,
      yPos: 150.0,
      performer: null,
      approver: null,
      scheduledActivityStartTime: null,
      scheduledActivityEndTime: null,
      actualActivityStartTime: null,
      actualActivityEndTime: null,
      notBelongToPerformer: false,
      notBelongToApprover: false,
      actvityStatus: null,
      transactionId: null,
      creationTime: "2024-07-16 06:39:13.737",
      activityAbrv: "a1",
      available: true,
      assetAvailable: true,
      actualActvtyStrt: null,
      actualActvtEnd: null,
      reviewerActivityStartTime: null,
      reviewerActivityStopTime: null,
      remarks: null,
      assetId: "A20240716061645794,A20240716061931091,A20240716062604718",
      assetName: "Filling,Capping,Filling",
      assetIDList: [
        "A20240716061645794",
        "A20240716061931091",
        "A20240716062604718",
      ],
      assetNameList: ["Filling", "Capping", "Filling"],
      groupOrDept: false,
      groupOrDeptName: null,
      performerType: null,
      completedActivity: 0,
      pendingActivity: 0,
      rejectedActivity: 0,
      date: null,
      actvtCount: 0,
      actFile: null,
      buffer: 0,
      delayDueToBuffer: null,
      enforce: false,
      booleanForActivityStatus: false,
      disable: false,
      disableForAction: false,
      selectedAssetList: null,
      selectedAssetIdsList: null,
      userGroup: "Admin",
      userDept: "Software",
      tenantId: "t1",
      actAbrv: "a1",
      actvityBtnDisbleForActvtOrder: false,
      actvityBtnDisableOnCompletion: false,
    },
    {
      taskId: "T20240716T120008897",
      taskName: null,
      jobId: null,
      activityId: "A20240716T121135937",
      activityName: "Act 2",
      sequence: 1,
      logbook: "Fiama L&J Smooth Skin SG Bulk",
      duration: 6,
      xPos: -120.0,
      yPos: 150.0,
      performer: null,
      approver: null,
      scheduledActivityStartTime: null,
      scheduledActivityEndTime: null,
      actualActivityStartTime: null,
      actualActivityEndTime: null,
      notBelongToPerformer: false,
      notBelongToApprover: false,
      actvityStatus: null,
      transactionId: null,
      creationTime: "2024-07-16 06:41:35.94",
      activityAbrv: "a2",
      available: true,
      assetAvailable: true,
      actualActvtyStrt: null,
      actualActvtEnd: null,
      reviewerActivityStartTime: null,
      reviewerActivityStopTime: null,
      remarks: null,
      assetId: "A20240716062015051,A20240716061931091",
      assetName: "Bottling,Capping",
      assetIDList: ["A20240716062015051", "A20240716061931091"],
      assetNameList: ["Bottling", "Capping"],
      groupOrDept: false,
      groupOrDeptName: null,
      performerType: null,
      completedActivity: 0,
      pendingActivity: 0,
      rejectedActivity: 0,
      date: null,
      actvtCount: 0,
      actFile: null,
      buffer: 0,
      delayDueToBuffer: null,
      enforce: false,
      booleanForActivityStatus: false,
      disable: false,
      disableForAction: false,
      selectedAssetList: null,
      selectedAssetIdsList: null,
      userGroup: "Admin",
      userDept: "Software",
      tenantId: "t1",
      actAbrv: "a2",
      actvityBtnDisbleForActvtOrder: false,
      actvityBtnDisableOnCompletion: false,
    },
    {
      taskId: "T20240716T120008897",
      taskName: null,
      jobId: null,
      activityId: "A20240716T121238791",
      activityName: "Act 3",
      sequence: 2,
      logbook: "BL-1-ULB-CLSFMT-01-00",
      duration: 7,
      xPos: -225.0,
      yPos: 285.0,
      performer: null,
      approver: null,
      scheduledActivityStartTime: null,
      scheduledActivityEndTime: null,
      actualActivityStartTime: null,
      actualActivityEndTime: null,
      notBelongToPerformer: false,
      notBelongToApprover: false,
      actvityStatus: null,
      transactionId: null,
      creationTime: "2024-07-16 06:42:38.79",
      activityAbrv: "a3",
      available: true,
      assetAvailable: true,
      actualActvtyStrt: null,
      actualActvtEnd: null,
      reviewerActivityStartTime: null,
      reviewerActivityStopTime: null,
      remarks: null,
      assetId: "A20240716062604718,A20240716062704428",
      assetName: "Filling,Bottling",
      assetIDList: ["A20240716062604718", "A20240716062704428"],
      assetNameList: ["Filling", "Bottling"],
      groupOrDept: false,
      groupOrDeptName: null,
      performerType: null,
      completedActivity: 0,
      pendingActivity: 0,
      rejectedActivity: 0,
      date: null,
      actvtCount: 0,
      actFile: null,
      buffer: 0,
      delayDueToBuffer: null,
      enforce: true,
      booleanForActivityStatus: false,
      disable: false,
      disableForAction: false,
      selectedAssetList: null,
      selectedAssetIdsList: null,
      userGroup: "Admin",
      userDept: "Software",
      tenantId: "t1",
      actAbrv: "a3",
      actvityBtnDisbleForActvtOrder: false,
      actvityBtnDisableOnCompletion: false,
    },
    {
      taskId: "T20240716T120008897",
      taskName: null,
      jobId: null,
      activityId: "A20240716T121307527",
      activityName: "Act 4",
      sequence: 3,
      logbook: "Fiama Fresh Essential Oil Demo",
      duration: 5,
      xPos: -330.0,
      yPos: 390.0,
      performer: null,
      approver: null,
      scheduledActivityStartTime: null,
      scheduledActivityEndTime: null,
      actualActivityStartTime: null,
      actualActivityEndTime: null,
      notBelongToPerformer: false,
      notBelongToApprover: false,
      actvityStatus: null,
      transactionId: null,
      creationTime: "2024-07-16 06:43:07.527",
      activityAbrv: "a4",
      available: true,
      assetAvailable: true,
      actualActvtyStrt: null,
      actualActvtEnd: null,
      reviewerActivityStartTime: null,
      reviewerActivityStopTime: null,
      remarks: null,
      assetId: "A20240716061931091",
      assetName: "Capping",
      assetIDList: ["A20240716061931091"],
      assetNameList: ["Capping"],
      groupOrDept: false,
      groupOrDeptName: null,
      performerType: null,
      completedActivity: 0,
      pendingActivity: 0,
      rejectedActivity: 0,
      date: null,
      actvtCount: 0,
      actFile: null,
      buffer: 0,
      delayDueToBuffer: null,
      enforce: false,
      booleanForActivityStatus: false,
      disable: false,
      disableForAction: false,
      selectedAssetList: null,
      selectedAssetIdsList: null,
      userGroup: "Admin",
      userDept: "Software",
      tenantId: "t1",
      actAbrv: "a4",
      actvityBtnDisbleForActvtOrder: false,
      actvityBtnDisableOnCompletion: false,
    },
    {
      taskId: "T20240716T120008897",
      taskName: null,
      jobId: null,
      activityId: "A20240716T121613835",
      activityName: "Act 5",
      sequence: 3,
      logbook: "BL-1-ULB-CLSFMT-01-00",
      duration: 10,
      xPos: -135.0,
      yPos: 390.0,
      performer: null,
      approver: null,
      scheduledActivityStartTime: null,
      scheduledActivityEndTime: null,
      actualActivityStartTime: null,
      actualActivityEndTime: null,
      notBelongToPerformer: false,
      notBelongToApprover: false,
      actvityStatus: null,
      transactionId: null,
      creationTime: "2024-07-16 06:46:13.837",
      activityAbrv: "a5",
      available: true,
      assetAvailable: true,
      actualActvtyStrt: null,
      actualActvtEnd: null,
      reviewerActivityStartTime: null,
      reviewerActivityStopTime: null,
      remarks: null,
      assetId: "A20240716061645794",
      assetName: "Filling",
      assetIDList: ["A20240716061645794"],
      assetNameList: ["Filling"],
      groupOrDept: false,
      groupOrDeptName: null,
      performerType: null,
      completedActivity: 0,
      pendingActivity: 0,
      rejectedActivity: 0,
      date: null,
      actvtCount: 0,
      actFile: null,
      buffer: 0,
      delayDueToBuffer: null,
      enforce: false,
      booleanForActivityStatus: false,
      disable: false,
      disableForAction: false,
      selectedAssetList: null,
      selectedAssetIdsList: null,
      userGroup: "Admin",
      userDept: "Software",
      tenantId: "t1",
      actAbrv: "a5",
      actvityBtnDisbleForActvtOrder: false,
      actvityBtnDisableOnCompletion: false,
    },
    {
      taskId: "T20240716T120008897",
      taskName: null,
      jobId: null,
      activityId: "A20240716T121700699",
      activityName: "Act 6 ",
      sequence: 4,
      logbook: "Fiama Fresh Essential Oil Demo",
      duration: 60,
      xPos: -225.0,
      yPos: 510.0,
      performer: null,
      approver: null,
      scheduledActivityStartTime: null,
      scheduledActivityEndTime: null,
      actualActivityStartTime: null,
      actualActivityEndTime: null,
      notBelongToPerformer: false,
      notBelongToApprover: false,
      actvityStatus: null,
      transactionId: null,
      creationTime: "2024-07-16 06:47:00.7",
      activityAbrv: "a6",
      available: true,
      assetAvailable: true,
      actualActvtyStrt: null,
      actualActvtEnd: null,
      reviewerActivityStartTime: null,
      reviewerActivityStopTime: null,
      remarks: null,
      assetId: "A20240716061931091,A20240716062704428",
      assetName: "Capping,Bottling",
      assetIDList: ["A20240716061931091", "A20240716062704428"],
      assetNameList: ["Capping", "Bottling"],
      groupOrDept: false,
      groupOrDeptName: null,
      performerType: null,
      completedActivity: 0,
      pendingActivity: 0,
      rejectedActivity: 0,
      date: null,
      actvtCount: 0,
      actFile: null,
      buffer: 0,
      delayDueToBuffer: null,
      enforce: true,
      booleanForActivityStatus: false,
      disable: false,
      disableForAction: false,
      selectedAssetList: null,
      selectedAssetIdsList: null,
      userGroup: "Admin",
      userDept: "Software",
      tenantId: "t1",
      actAbrv: "a6",
      actvityBtnDisbleForActvtOrder: false,
      actvityBtnDisableOnCompletion: false,
    },
    {
      taskId: "T20240716T120008897",
      taskName: null,
      jobId: null,
      activityId: "A20240716T121750392",
      activityName: "Act 7",
      sequence: 5,
      logbook: "Fiama Fresh Essential Oil Demo",
      duration: 7,
      xPos: -225.0,
      yPos: 630.0,
      performer: null,
      approver: null,
      scheduledActivityStartTime: null,
      scheduledActivityEndTime: null,
      actualActivityStartTime: null,
      actualActivityEndTime: null,
      notBelongToPerformer: false,
      notBelongToApprover: false,
      actvityStatus: null,
      transactionId: null,
      creationTime: "2024-07-16 06:47:50.393",
      activityAbrv: "a7",
      available: true,
      assetAvailable: true,
      actualActvtyStrt: null,
      actualActvtEnd: null,
      reviewerActivityStartTime: null,
      reviewerActivityStopTime: null,
      remarks: null,
      assetId: "A20240716062604718,A20240716062015051",
      assetName: "Filling,Bottling",
      assetIDList: ["A20240716062604718", "A20240716062015051"],
      assetNameList: ["Filling", "Bottling"],
      groupOrDept: false,
      groupOrDeptName: null,
      performerType: null,
      completedActivity: 0,
      pendingActivity: 0,
      rejectedActivity: 0,
      date: null,
      actvtCount: 0,
      actFile: null,
      buffer: 0,
      delayDueToBuffer: null,
      enforce: false,
      booleanForActivityStatus: false,
      disable: false,
      disableForAction: false,
      selectedAssetList: null,
      selectedAssetIdsList: null,
      userGroup: "Admin",
      userDept: "Software",
      tenantId: "t1",
      actAbrv: "a7",
      actvityBtnDisbleForActvtOrder: false,
      actvityBtnDisableOnCompletion: false,
    },
  ];

  const nodesData = acticityList.map((activity) => ({
    id: activity.activityId,
    // name: activity.activityName,
    data: { label: activity.activityName },
    // x: activity?.xPos !== undefined ? activity.xPos : 0,
    // y: activity.yPos,
    position: { x: activity.xPos, y: activity.yPos },
  }));

  const linksData = activityconnections.map((connection) => ({
    id: connection.sourceId + connection.targetId,
    source: connection.sourceId,
    target: connection.targetId,
    animated: true,
  }));

  // const initialNodes = [nodesData];
  // const initialEdges = [linksData];

  const [nodes, setNodes, onNodesChange] = useNodesState(nodesData);
  const [edges, setEdges, onEdgesChange] = useEdgesState(linksData);
  const reconnectDone = useRef(true);
  const [nodeName, setNodeName] = useState("");
  const [nodeId, setNodeId] = useState("");
  const [selectedNodeId, setSelectedNodeId] = useState(null);

  const calculateNodeSequences = (nodes, edges) => {
    const nodeLevels = {};
    const queue = [];

    // Find all root nodes (nodes with no incoming edges)
    nodes.forEach((node) => {
      const hasIncomingEdges = edges.some((edge) => edge.target === node.id);
      if (!hasIncomingEdges) {
        nodeLevels[node.id] = 1;
        queue.push(node.id);
      }
    });

    // Perform BFS to assign levels
    while (queue.length > 0) {
      const currentNodeId = queue.shift();
      const currentLevel = nodeLevels[currentNodeId];

      edges.forEach((edge) => {
        if (edge.source === currentNodeId) {
          nodeLevels[edge.target] = currentLevel + 1;
          queue.push(edge.target);
        }
      });
    }

    // Update nodes with their sequence levels
    const newNodes = nodes.map((node) => ({
      ...node,
      data: {
        ...node.data,
        sequence: nodeLevels[node.id] || "",
      },
    }));

    return newNodes;
  };

  useEffect(() => {
    console.log("Node Details : ", nodes);
  }, [nodes]);

  useEffect(() => {
    console.log("Edge Details : ", edges);
  }, [edges]);

  const onConnect = useCallback(
    (params) => {
      const sourceNode = nodes.find((node) => node.id === params.source);
      const targetNode = nodes.find((node) => node.id === params.target);
      const newEdge = {
        ...params,
        animated: true,
        data: {
          sourceName: sourceNode?.data.label || "",
          targetName: targetNode?.data.label || "",
        },
      };
      const newEdges = addEdge(newEdge, edges);
      setEdges(newEdges);
      setNodes((nds) => calculateNodeSequences(nds, newEdges));
    },
    [nodes, edges, setEdges, setNodes]
  );

  const onReconnectStart = useCallback(() => {
    reconnectDone.current = false;
  }, []);

  const onReconnect = useCallback(
    (oldEdge, newConnection) => {
      reconnectDone.current = true;
      const sourceNode = nodes.find((node) => node.id === newConnection.source);
      const targetNode = nodes.find((node) => node.id === newConnection.target);
      const newEdge = {
        ...newConnection,
        animated: true,
        data: {
          sourceName: sourceNode?.data.label || "",
          targetName: targetNode?.data.label || "",
        },
      };
      const newEdges = reconnectEdge(oldEdge, newEdge, edges);
      setEdges(newEdges);
      setNodes((nds) => calculateNodeSequences(nds, newEdges));
    },
    [nodes, edges, setEdges, setNodes]
  );

  const onReconnectEnd = useCallback(
    (_, edge) => {
      if (!reconnectDone.current) {
        const newEdges = edges.filter((e) => e.id !== edge.id);
        setEdges(newEdges);
        setNodes((nds) => calculateNodeSequences(nds, newEdges));
      }
      reconnectDone.current = true;
    },
    [edges, setEdges, setNodes]
  );

  const addNode = useCallback(() => {
    if (nodeName.trim() && nodeId.trim()) {
      const newNode = {
        id: nodeId,
        data: { label: nodeName, sequence: 1 },
        position: { x: Math.random() * 400, y: Math.random() * 400 },
      };
      setNodes((nds) => [...nds, newNode]);
      setNodeName("");
      setNodeId("");
    }
  }, [nodeName, nodeId, nodes, setNodes]);

  const onNodeClick = useCallback((event, node) => {
    setNodeName(node.data.label);
    setSelectedNodeId(node.id);
    console.log(`Node clicked: ${node.id}, Name: ${node.data.label}`);
  }, []);

  const updateNodeName = useCallback(() => {
    if (selectedNodeId) {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === selectedNodeId
            ? { ...node, data: { ...node.data, label: nodeName } }
            : node
        )
      );
    }
  }, [selectedNodeId, nodeName, setNodes]);

  const deleteNode = useCallback(() => {
    if (selectedNodeId) {
      const newNodes = nodes.filter((node) => node.id !== selectedNodeId);
      const newEdges = edges.filter(
        (edge) =>
          edge.source !== selectedNodeId && edge.target !== selectedNodeId
      );
      setNodes(newNodes);
      setEdges(newEdges);
      setSelectedNodeId(null);
      setNodeName("");
      setNodeId("");
    }
  }, [selectedNodeId, nodes, edges, setNodes, setEdges]);

  const checkConnections = () => {
    if (nodes.length === 1) {
      console.log("No need to check");
      return;
    }

    const visited = new Set();
    const queue = [nodes[0].id];

    while (queue.length > 0) {
      const currentNodeId = queue.shift();
      if (!visited.has(currentNodeId)) {
        visited.add(currentNodeId);
        edges.forEach((edge) => {
          if (edge.source === currentNodeId && !visited.has(edge.target)) {
            queue.push(edge.target);
          } else if (
            edge.target === currentNodeId &&
            !visited.has(edge.source)
          ) {
            queue.push(edge.source);
          }
        });
      }
    }

    if (visited.size === nodes.length) {
      console.log("All nodes are connected");
    } else {
      console.log("All nodes should be connected with any node");
    }
  };

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
        <TextField
          label="Enter node ID"
          value={nodeId}
          onChange={(e) => setNodeId(e.target.value)}
          variant="outlined"
        />
        <TextField
          label="Enter node name"
          value={nodeName}
          onChange={(e) => setNodeName(e.target.value)}
          variant="outlined"
        />
        <Button variant="contained" color="primary" onClick={addNode}>
          Add Node
        </Button>
        <Button variant="contained" color="secondary" onClick={updateNodeName}>
          Update Node Name
        </Button>
        <Button variant="contained" color="error" onClick={deleteNode}>
          Delete Node
        </Button>
        <Button
          variant="contained"
          color="secondary"
          onClick={checkConnections}
        >
          Check Connection
        </Button>
      </Box>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        snapToGrid
        onReconnect={onReconnect}
        onReconnectStart={onReconnectStart}
        onReconnectEnd={onReconnectEnd}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        fitView
        attributionPosition="top-right"
        aria-disabled={true}
      >
        <svg>
          <defs>
            <EdgeText
              x={100}
              y={100}
              
              labelStyle={{ fill: "white" }}
              labelShowBg
              labelBgStyle={{ fill: "red" }}
              labelBgPadding={[2, 4]}
              labelBgBorderRadius={2}
            />
            <linearGradient id="edge-gradient">
              <stop offset="0%" stopColor="#0d8f23" />
              <stop offset="100%" stopColor="#2a8af6" />
            </linearGradient>

            <marker
              id="edge-circle"
              viewBox="-5 -5 10 10"
              refX="0"
              refY="0"
              markerUnits="strokeWidth"
              markerWidth="10"
              markerHeight="10"
              orient="auto"
            >
              <circle
                stroke="#2a8af6"
                strokeOpacity="0.75"
                r="2"
                cx="0"
                cy="0"
              />
            </marker>
          </defs>
        </svg>
        <Controls />
        <Background></Background>
      </ReactFlow>
    </div>
  );
};

export default DeleteEdgeDrop;
