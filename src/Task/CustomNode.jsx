import { Handle, Position } from "reactflow";

const CustomNode = ({ data }) => {
  return (
    <div
      style={{
        padding: 10,
        border: "1px solid #ddd",
        borderRadius: 5,
        background: "#fff",
        textAlign: "center",
        width: "min-content",
        //whiteSpace: "pre-wrap",
        fontSize: "0.5rem",
        // color: "red",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "red" }}
      />
      <div>{data.label}</div>
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "blue" }}
      />
    </div>
  );
};
export default CustomNode;
