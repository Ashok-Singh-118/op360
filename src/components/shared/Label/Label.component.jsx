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
const parseCssString = (cssString) => {
  const toCamelCase = (str) =>
    str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());

  return cssString
    ? cssString.split(";").reduce((acc, rule) => {
        const [property, value] = rule.split(":");
        if (property && value) {
          const key = toCamelCase(property.trim());
          let val = value.trim();

          // Convert fontSize to number if possible
          if (key === "fontSize") {
            if (val.endsWith("px")) val = parseInt(val, 10);
            else if (!isNaN(Number(val))) val = Number(val);
          }
          // Convert fontWeight to number if possible
          if (key === "fontWeight") {
            if (!isNaN(Number(val))) val = Number(val);
          }
          acc[key] = val;
        }
        return acc;
      }, {})
    : {};
};
function Label({
  elem,
  pollObj,
  setPollObj,
  gridDataTest,
  setGridDataTest,
  findSQL,
  getQueryResultForGlobalCellUpdate,
}) {
  const parsedStyles = parseCssString(elem.cellCSS);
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
      <span
        // sx={{ ...parsedStyles }}
        style={{
          fontWeight: parsedStyles.fontWeight || 500,
          fontSize: parsedStyles.fontSize || "0.87rem",
        }}
      >
        {elem.fieldType === "File"
          ? elem.aliasId
          : elem.value || elem.value === 0
          ? elem.value
          : elem.aliasId}
      </span>
    </>
  );
}

export default Label;
