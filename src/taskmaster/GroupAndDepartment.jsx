import { MultiSelect } from "primereact/multiselect";

export default function GroupAndDepartment(props){

   const {groups,depts,task,selectedGroupList,selectedDepartmentList} = props;
    console.log(groups);
    console.log('task ',task);

    return <div>
        
        <span><h3>Select groups</h3></span>

<MultiSelect  value={selectedGroupList} options={groups} optionLabel="groupName" placeholder="Select groups" onChange={(e) => {
   
   props.setSelectedGroupList(e.value);  

    console.log(e.value);
}}/>


<span><h3>Select depts</h3></span>

 <MultiSelect value={selectedDepartmentList} options={depts} placeholder="Select departments" onChange={(e) => {
    props.setSelectedDepartmentList(e.value);  
}}/>

        </div>
}