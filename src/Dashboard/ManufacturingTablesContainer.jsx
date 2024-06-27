import React from "react";
import ExpandableDataTable from "./ExpandableDataTable"; // Assuming the component file is in the same directory
import DatatableForUser from "./DatatableForUser"; // Assuming the component file is imported here

const ManufacturingTablesContainer = ({ manufacturingData, groupBy }) => {
  console.log("Group By Table :  ", groupBy);
  console.log("Manufacturing Data : ", manufacturingData);
  return (
    <div>
      {(groupBy === "Task" || groupBy === "Tag") &&
        Object.entries(manufacturingData).map(([header, data], index) => (
          <ExpandableDataTable
            key={index}
            data={data}
            header={header}
            groupBy={groupBy}
          />
        ))}

      {(groupBy === "Asset" || groupBy === "User") &&
        Object.entries(manufacturingData).map(([header, data], index) => (
          <DatatableForUser
            key={index}
            data={data}
            header={header}
            groupBy={groupBy}
          />
        ))}
    </div>
  );
};

export default ManufacturingTablesContainer;
