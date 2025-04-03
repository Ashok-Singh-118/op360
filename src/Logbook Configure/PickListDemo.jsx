import React, { useState, useRef, useEffect } from "react";
import { InputTextarea } from "primereact/inputtextarea";
import { ListBox } from "primereact/listbox";
import { Divider } from "primereact/divider";
import { TreeSelect } from "primereact/treeselect";
import LocalVariablesTab from "./LocalVariablesTab";

// CustomComponent that accepts a list of data objects
const PickListDemo = ({
  data,
  textAreaValue,
  setTextAreaValue,
  depData,
  disabledArea,
}) => {
  // State to manage the text area value

  const textAreaRef = useRef(null);
  // const [nodes, setNodes] = useState(null);
  // const [selectedNodeKey, setSelectedNodeKey] = useState(null);
  // Extracting cellInfo from the data and formatting it for ListBox
  let listBoxData = null;
  if (data) {
    listBoxData = data
      .flatMap((item) => item.cellInfo)
      .map((cell) => ({
        label: `${cell.aliasId} (${cell.cellId})`,
        value: cell.cellId,
      }));
  } else {
    listBoxData = depData?.map((item) => ({
      label: `${item.aliasId} (${item.cellId})`,
      value: item.cellId,
    }));
  }

  // useEffect(() => {
  //   // Demo data to replace NodeService.getTreeNodes()
  //   const demoData = [
  //     {
  //       key: "lv_user",
  //       label: "User",
  //       children: [
  //         {
  //           key: "lv_user.userID",
  //           label: "UserID",
  //           children: [],
  //         },
  //         {
  //           key: "lv_user.tenantId",
  //           label: "TenantID",
  //           children: [],
  //         },
  //         {
  //           key: "lv_user.password",
  //           label: "Password",
  //           children: [],
  //         },
  //         {
  //           key: "lv_user.phone",
  //           label: "Phone",
  //           children: [],
  //         },
  //         {
  //           key: "lv_user.workFlowHomePage",
  //           label: "WorkFlow HomePage",
  //           children: [],
  //         },
  //         {
  //           key: "lv_user.g360HomePage",
  //           label: "G360 HomePage",
  //           children: [],
  //         },
  //         {
  //           key: "lv_user.createdOn",
  //           label: "Created On",
  //           children: [],
  //         },
  //         {
  //           key: "lv_user.modifiedOn",
  //           label: "Modified On",
  //           children: [],
  //         },
  //         {
  //           key: "lv_user.createdBy",
  //           label: "Created By",
  //           children: [],
  //         },
  //         {
  //           key: "lv_user.modifiedBy",
  //           label: "Modified By",
  //           children: [],
  //         },
  //         {
  //           key: "lv_user.department",
  //           label: "Department",
  //           children: [],
  //         },
  //         {
  //           key: "lv_user.passwordExpiryDate",
  //           label: "Password Expiry Date",
  //           children: [],
  //         },
  //         {
  //           key: "lv_user.lastLogin",
  //           label: "Last Login",
  //           children: [],
  //         },
  //       ],
  //     },
  //     {
  //       key: "lv_job",
  //       label: "Job",
  //       children: [
  //         {
  //           key: "lv_job.jobName",
  //           label: "Job Name",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.jobID",
  //           label: "Job ID",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.assigner",
  //           label: "Assigner",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.approver",
  //           label: "Approver",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.scheduledJobStartTime",
  //           label: "Scheduled Job Start Time",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.scheduledJobEndTime",
  //           label: "Scheduled Job End Time",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.actualJobStartTime",
  //           label: "Actual Job Start Time",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.actualJobEndTime",
  //           label: "Actual Job End Time",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.reviewerIntimationTime",
  //           label: "Reviewer Intimation Time",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.priority",
  //           label: "Priority",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.instrument",
  //           label: "Instrument",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.groupid",
  //           label: "Group ID",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.remarks",
  //           label: "Remarks",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.jobStatus",
  //           label: "Job Status",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.priorityColor",
  //           label: "Priority Color",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.awatingTime",
  //           label: "Awaiting Time",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.progress",
  //           label: "Progress",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.weekdays",
  //           label: "Weekdays",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.currentActivityName",
  //           label: "Current Activity Name",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.currentPerformer",
  //           label: "Current Performer",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.fileName",
  //           label: "File Name",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.performerLists",
  //           label: "Performer Lists",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.activitylists",
  //           label: "Activity Lists",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.activityId",
  //           label: "Activity ID",
  //           children: [],
  //         },
  //         {
  //           key: "lv_job.versionNumber",
  //           label: "Version Number",
  //           children: [],
  //         },
  //       ],
  //     },
  //     {
  //       key: "lv_form",
  //       label: "Form",
  //       children: [
  //         {
  //           key: "lv_form.formName",
  //           label: "Form Name",
  //           children: [],
  //         },
  //         {
  //           key: "lv_form.tableSQL",
  //           label: "Table SQL",
  //           children: [],
  //         },
  //         {
  //           key: "lv_form.insertSql",
  //           label: "Insert SQL",
  //           children: [],
  //         },
  //         {
  //           key: "lv_form.deleteSQL",
  //           label: "Delete SQL",
  //           children: [],
  //         },
  //         {
  //           key: "lv_form.createdUser",
  //           label: "Created User",
  //           children: [],
  //         },
  //         {
  //           key: "lv_form.documentId",
  //           label: "Document ID",
  //           children: [],
  //         },
  //         {
  //           key: "lv_form.department",
  //           label: "Department",
  //           children: [],
  //         },
  //         {
  //           key: "lv_form.selectedGrp",
  //           label: "Selected Group",
  //           children: [],
  //         },
  //         {
  //           key: "lv_form.formatID",
  //           label: "Format ID",
  //           children: [],
  //         },
  //         {
  //           key: "lv_form.isActiveForm",
  //           label: "Is Active Form",
  //           children: [],
  //         },
  //       ],
  //     },
  //   ];

  //   // Function to traverse and mark leaf nodes as selectable
  //   const markLeafNodesSelectable = (node) => {
  //     if (node.children?.length !== 0) {
  //       // If the node has children, it's a parent node and can't be selected
  //       node.selectable = false;
  //       // Recursively mark child nodes
  //       node.children.forEach(markLeafNodesSelectable);
  //     } else {
  //       // If it's a leaf node (no children), it can be selected
  //       node.selectable = true;
  //     }
  //     return node;
  //   };

  //   // Update nodes to mark only leaf nodes as selectable
  //   const updatedNodes = demoData.map(markLeafNodesSelectable);
  //   setNodes(updatedNodes);
  // }, []);

  // Function to handle clicking a data label

  const handleLabelClick = (value) => {
    console.log("My Value : ", value);
    value = ` {{${value}}} `;
    const { selectionStart, selectionEnd } = textAreaRef?.current;
    console.log("My TextArea Value : ", textAreaValue);
    if (textAreaValue === null) {
      setTextAreaValue(value);
    } else {
      const newValue =
        textAreaValue.slice(0, selectionStart) +
        value +
        textAreaValue.slice(selectionEnd);
      setTextAreaValue(newValue);
      setTimeout(() => {
        textAreaRef.current.setSelectionRange(
          selectionStart + value.length,
          selectionStart + value.length
        );
        textAreaRef.current.focus();
      }, 0);
    }
  };

  // Function to block the Enter key in the textarea
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault(); // Prevent adding new lines on Enter key press
    }
  };

  return (
    <div style={{ display: "flex", gap: "10px" }}>
      <div>
        <span className="font-bold text-sm">
          Click on dependent fields to add in the SQL
        </span>

        <LocalVariablesTab
          handleLabelClick={handleLabelClick}
        ></LocalVariablesTab>
        {depData?.length !== 0 && (
          <ListBox
            listStyle={{ height: "398px", width: "300px" }}
            style={{
              //maxHeight: "400px", // Set the height to match the ListBox
              //overflow: "scroll",
              marginTop: "1rem",
            }}
            options={listBoxData} // Use the transformed data
            filter // Enable filtering
            filterPlaceholder="Search..."
            className="ListBoxStyle newlistboxStyleforgap"
            onChange={(e) => handleLabelClick(e.value)}
            itemTemplate={(option) => (
              <div
                style={{
                  cursor: "pointer",
                  padding: "11px",
                  backgroundColor: "#e0f7fa", // Light blue background
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderRadius: "6px", // Rounded corners
                  marginBottom: "1px", // Add spacing between items
                }}
              >
                <span>{option.label}</span>
                <i
                  className="pi pi-angle-right"
                  style={{ fontSize: "16px" }}
                ></i>{" "}
                {/* PrimeReact right arrow icon */}
              </div>
            )}
            //style={{ width: "250px", maxHeight: "400px", overflow: "auto" }} // Set max height and enable scrolling
          />
        )}
      </div>
      <Divider layout="vertical" />
      <div style={{ width: "100%" }}>
        <span>
          {disabledArea === true ? (
            <span className="font-bold text-sm">{`Logic Editor (return true or false)`}</span>
          ) : (
            <span className="font-bold text-sm">{`Logic Editor`}</span>
          )}
        </span>
        <InputTextarea
          ref={textAreaRef}
          value={textAreaValue}
          placeholder="Please don't use newline in the query. Make sure the query is in a single line."
          onChange={(e) => setTextAreaValue(e.target.value)}
          // onKeyDown={handleKeyDown} // Add event listener to block the Enter key
          rows={28}
          // cols={30}
          style={{
            minWidth: "100%",
            resize: "none",
            height: "470px", // Set the height to match the ListBox
            // backgroundColor: "red",
            marginTop: "1rem",
          }}
        />
      </div>
    </div>
  );
};

export default PickListDemo;
