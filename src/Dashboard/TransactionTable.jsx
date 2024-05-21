import React, { useState, useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";

export default function TransactionTable({ jobId, activityId }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(
          `http://localhost:8090/dashboard/fetchTransaction?jobId=${jobId}&activityId=${activityId}`
        );
        const jsonData = await response.json();
        setData(jsonData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };

    fetchData();
  }, [jobId, activityId]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="datatable">
      <DataTable value={data}>
        <Column field="transactionid" header="Transaction ID" />
        <Column field="remarks" header="Remarks" />
        <Column field="userRemaks" header="User Remarks" />
      </DataTable>
    </div>
  );
}
