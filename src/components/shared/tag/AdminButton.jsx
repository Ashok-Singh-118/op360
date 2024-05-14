import { Tag } from "primereact/tag";

export default function AdminButton(props) {
  let style = {
    backgroundColor: "red",
    width: 60,
    height: 30,
    borderRadius: 100,
    color: "white",
  };

  if (props.adminStatus === true) {
    style.backgroundColor = "green";
  }

  return (
    <Tag
      rounded
      icon={props.text === "Yes" ? "pi pi-check" : "pi pi-times"}
      severity={props.text === "Yes" ? "success" : "danger"}
      value={props.text}
    ></Tag>
  );
}
