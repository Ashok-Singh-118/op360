import { MultiSelect } from "primereact/multiselect";

export default function GroupAndDepartment(props) {
  const { groups, depts, task, selectedGroupList, selectedDepartmentList } =
    props;
  console.log(groups);
  console.log("task ", task);

  return (
    <>
      <span>
        <label style={{ position: "relative", left: "28rem", bottom : "15rem",fontSize : '1.2rem'}}>
          Select groups
        </label>
      </span>

      <MultiSelect
        value={selectedGroupList}
        options={groups}
        optionLabel="groupName"
        placeholder="Select groups"
        onChange={(e) => {
          props.setSelectedGroupList(e.value);

          console.log(e.value);
        }}
        style={{ position: "relative", left: "30rem", bottom : "15rem",fontSize : '1.2rem'}}/>

      <span>
        <label style={{ position: "relative", left: "8rem", bottom: "8rem" ,fontSize : '1.2rem'}}>
          Select depts
        </label>
      </span>

      <MultiSelect
        value={selectedDepartmentList}
        options={depts}
        placeholder="Select departments"
        onChange={(e) => {
          props.setSelectedDepartmentList(e.value);

          console.log(props.selectedDepartmentList);
        }}
        style={{ position: "relative", left: "10rem", bottom: "8rem" ,fontSize : '1.2rem'}}/>
    </>
  );
}
