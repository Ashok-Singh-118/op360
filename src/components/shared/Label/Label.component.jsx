import { Typography } from "@mui/material";
import React, { useEffect, useRef } from "react";

// creating the custom useInterval hook
function useInterval(callback, delay) {
  // Creating a ref
  const savedCallback = useRef();

  // To remember the latest callback .
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // combining the setInterval and
  //clearInterval methods based on delay.
  useEffect(() => {
    function func() {
      savedCallback.current();
    }
    if (delay !== null) {
      let id = setInterval(func, delay);
      return () => clearInterval(id);
    }
  }, [delay]);
}

function Label({
  elem,
  pollObj,
  setPollObj,
  gridDataTest,
  setGridDataTest,
  findSQL,
  getQueryResultForGlobalCellUpdate,
}) {
  console.log("Label Call");
  let cellObj = pollObj.find((item) => {
    // console.log("item.cell.cellId", item.cell.cellId);
    return elem.cellId === item.cell.cellId;
  });
  if (cellObj === undefined)
    cellObj = {
      autoRefresh: false,
      pollInterval: null,
      cell: null,
    };

  useInterval(
    async () => {
      console.log("In My Label : ", cellObj.cell);
      let sql = await findSQL(
        cellObj.cell.depExpressionLogic,
        cellObj.cell,
        gridDataTest
      );
      let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
      console.log("sqlRes", sqlRes);
      setGridDataTest((prevArray) => {
        return prevArray.map((item) => ({
          ...item,
          cellData: item.cellData.map((cell) => {
            if (cell.cellId === cellObj.cell.cellId) {
              return {
                ...cell,
                value: sqlRes ? Object.values(sqlRes)[0] : "", // Fallback to null if sqlRes is null or undefined
              };
            }
            return cell;
          }),
        }));
      });
    },
    // Passing in the delay parameter. null stops the counter.
    cellObj.autoRefresh ? cellObj.pollInterval * 1000 : null
  );

  return (
    <>
      <Typography title={elem.aliasId} variant="h7" sx={{ fontSize: "1rem" }}>
        {/* {elem.dependent || elem.pollable ? elem.value : elem.aliasId} */}
        {elem.fieldType === "File"
          ? elem.aliasId
          : elem.value || elem.value === 0
          ? elem.value
          : elem.aliasId}
      </Typography>
    </>
  );
}

export default Label;
