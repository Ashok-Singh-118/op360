import { MultiSelect } from "primereact/multiselect";

export default function GroupAndDepartment(props){

    console.log(props.groups);

    return <div>
        
        <span><h3>Select groups</h3></span>

<MultiSelect  value={props.selectedGroupList} options={props.groups} optionLabel="groupName" placeholder="Select groups" onChange={(e) => {
   
   props.setSelectedGroupList(e.value);  

    console.log(e.value);
}}/>


<span><h3>Select depts</h3></span>

 <MultiSelect value={props.selectedDepartmentList} options={props.depts} placeholder="Select departments" onChange={(e) => {
    props.setSelectedDepartmentList(e.value);  
}}/>

        </div>
}