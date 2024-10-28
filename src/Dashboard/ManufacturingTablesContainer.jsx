import React from "react";
import ExpandableDataTable from "./ExpandableDataTable";
import DatatableForUser from "./DatatableForUser";

const ManufacturingTablesContainer = ({ manufacturingData, groupBy }) => {
  // Log the groupBy value to check which grouping is being used
  // console.log("Group By Table :  ", groupBy);

  // Log the manufacturing data for debugging purposes
  // console.log("Manufacturing Data : ", manufacturingData);

  return (
    <div>
      {/* Render ExpandableDataTable for "Task" or "Tag" groupBy */}
      {(groupBy === "Task" || groupBy === "Tag") &&
        Object.entries(manufacturingData).map(([header, data], index) => (
          <ExpandableDataTable
            key={index} // Unique key for each table
            data={data} // Data to be displayed in the table
            header={header} // Header for the table
            groupBy={groupBy} // Current grouping type
          />
        ))}

      {/* Render DatatableForUser for "Asset" or "User" groupBy */}
      {(groupBy === "Asset" || groupBy === "User") &&
        Object.entries(manufacturingData).map(([header, data], index) => (
          <DatatableForUser
            key={index} // Unique key for each table
            data={data} // Data to be displayed in the table
            header={header} // Header for the table
            groupBy={groupBy} // Current grouping type
          />
        ))}
    </div>
  );
};

export default ManufacturingTablesContainer;
