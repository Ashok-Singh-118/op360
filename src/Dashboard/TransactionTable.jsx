import React, { useState, useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { decryptTokenId } from "../helper/AuthService";

export default function TransactionTable({ jobId, activityId }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tenantId = getTenantID();
        console.log(
          "Transaction API : ",
          `${process.env.REACT_APP_DASHBOARDAPI}/dashboard/fetchTransaction/${tenantId}?jobId=${jobId}&activityId=${activityId}`
        );
        const response = await fetch(
          `${process.env.REACT_APP_DASHBOARDAPI}/dashboard/fetchTransaction/${tenantId}?jobId=${jobId}&activityId=${activityId}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
              // Authorization: `Bearer ${token}`,
              Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            },
          }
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
  const getTenantID = () => {
    const encryptedTenant = sessionStorage.getItem(
      process.env.REACT_APP_TENANTID
    );
    const tenant = decryptTokenId(encryptedTenant);
    console.log("Current Tenant ID : ", tenant);
    return tenant;
  };
  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="datatable">
      <DataTable
        showGridlines
        value={data}
        removableSort
        className="UserInfoTableStyle dataTableStyle HeaderColor"
      >
        <Column sortable field="transactionid" header="Transaction ID" />
        <Column field="remarks" header="Remarks" />
        <Column field="userRemaks" header="User Remarks" />
      </DataTable>
    </div>
  );
}
