import { Typography } from "@mui/material";
import React, { useEffect, useRef } from "react";
import { getRestData } from "../../../Logbook/LogbookApi";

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

function LabelApi({
  elem,
  pollObj,
  setPollObj,
  gridDataTest,
  setGridDataTest,
  findSQL,
  getQueryResultForGlobalCellUpdate,
}) {
  console.log("cell for API : ", elem);
  let cellObj = pollObj.find((item) => {
    return elem.cellId === item.cell.cellId;
  });
  if (cellObj === undefined)
    cellObj = {
      autoRefresh: false,
      pollInterval: null,
      cell: null,
    };

  // console.log("cellObj", cellObj);

  useInterval(
    async () => {
      // let sql = await findSQL(cellObj.cell.depSql, cellObj.cell, gridDataTest);
      // let sqlRes = await getQueryResultForGlobalCellUpdate(sql);
      let api = "";

      // const api = await findSQL(
      //   cellObj.cell.apiUrl,
      //   cellObj.cell,
      //   gridDataTest
      // );
      console.log("cellObj : ", cellObj);
      if (cellObj.cell !== null) {
        api = await findSQL(cellObj.cell.apiUrl, cellObj.cell, gridDataTest);
      } else {
        console.log("esle call");
        api = await findSQL(elem.apiUrl, elem.cell, gridDataTest);
      }
      console.log("API : ", api);
      // const restData = await getRestData(
      //   "http://localhost:8080/api/randomdata"
      // );
      const restData = await getRestData(api);
      // console.log("rest", restData);
      // console.log("api label ", api);
      setGridDataTest((prevArray) => {
        return prevArray.map((item) => ({
          ...item,
          cellData: item.cellData.map((cell) => {
            if (cell.cellId === cellObj.cell.cellId) {
              return {
                ...cell,
                value: Object.values(restData)[0],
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
  useEffectCallback(async () => {
    let api = "";

    if (cellObj.cell !== null) {
      api = await findSQL(cellObj.cell.apiUrl, cellObj.cell, gridDataTest);
    } else {
      console.log("else call");
      api = await findSQL(elem.apiUrl, elem.cell, gridDataTest);
    }
    console.log("API : ", api);

    const restData = await getRestData(api);

    console.log("rest data : ", restData);
    setGridDataTest((prevArray) =>
      prevArray.map((item) => ({
        ...item,
        cellData: item.cellData.map((cell) => {
          if (cell.cellId === elem.cellId) {
            return {
              ...cell,
              value: Object.values(restData),
            };
          }
          return cell;
        }),
      }))
    );
  }, [cellObj.cell, gridDataTest]); // Dependencies

  return (
    <>
      <Typography title={elem.aliasId} variant="h6">
        {elem.value}
      </Typography>
    </>
  );
}

export default LabelApi;

function useEffectCallback(callback, dependencies) {
  useEffect(() => {
    callback();
  }, dependencies); // Run the callback whenever dependencies change
}
