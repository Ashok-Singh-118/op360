import React, { useEffect, useState } from "react";
import { Sidebar } from "primereact/sidebar";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import ButtonGroup from "@mui/material/ButtonGroup";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import {
  Checkbox,
  Chip,
  Container,
  Divider,
  ListItemText,
  OutlinedInput,
} from "@mui/material";
import "./styles.css";
import ManufacturingTablesContainer from "./ManufacturingTablesContainer";
import AssetOrUserTableContainer from "./AssetOrUserTableContainer";
import { fetchLogbooksAndAssets } from "./DashboardAPI";
import AdapterDateFns from "@mui/lab/AdapterDateFns";
import LocalizationProvider from "@mui/lab/LocalizationProvider";
import DatePicker from "@mui/lab/DatePicker";
import { ProgressSpinner } from "primereact/progressspinner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilter } from "@fortawesome/free-solid-svg-icons";

export default function FilterSidebar({ sidebar }) {
  const [visible, setVisible] = useState(false);
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [groupBy, setGroupBy] = useState("Task");
  const [sortBy, setSortBy] = useState("");
  const [logbooks, setLogbooks] = useState([]);
  const [selectedLogbook, setSelectedLogbook] = useState([]);
  const [selectAllLogbook, setSelectAllLogbook] = useState(false);
  const [assets, setAssets] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState([]);
  const [selectAllAsset, setSelectAllAsset] = useState(false);
  const [taskOrTagData, setTaskOrTagData] = useState("");
  const [assetOrUserData, setAssetOrUserData] = useState("");
  const [loading, setLoading] = useState(false);
  const [cardData, setCardData] = useState("");

  const [isTabularClick, setIsTebularClick] = useState(true);
  const [isCardClick, setIsCardClick] = useState(false);
  const [isTimelineClick, setIsTimelineClick] = useState(false);

  // Fetch data from the API endpoint
  // Fetch data from the API endpoint
  //   useEffect(() => {
  //     // Function to format date as "YYYY-MM-DD"
  //     const formatDate = (date) => {
  //       const year = date.getFullYear();
  //       const month = String(date.getMonth() + 1).padStart(2, "0");
  //       const day = String(date.getDate()).padStart(2, "0");
  //       return `${year}-${month}-${day}`;
  //     };

  //     // Format fromDate and toDate
  //     const formattedFromDate = formatDate(fromDate);
  //     const formattedToDate = formatDate(toDate);

  //     // Fetch data from the API endpoint
  //     fetch(
  //       `http://localhost:8090/dashboard/logbooks?fromDate=${formattedFromDate}&toDate=${formattedToDate}`
  //     )
  //       .then((response) => {
  //         if (!response.ok) {
  //           throw new Error("Network response was not ok");
  //         }
  //         return response.json();
  //       })
  //       .then((data) => {
  //         if (Array.isArray(data)) {
  //           setLogbooks(data);
  //         } else {
  //           console.error("Data received is not an array:", data);
  //         }
  //       })
  //       .catch((error) => {
  //         console.error("Error fetching logbooks data:", error);
  //       });

  //     fetch(
  //       `http://localhost:8090/dashboard/assests?fromDate=${formattedFromDate}&toDate=${formattedToDate}`
  //     )
  //       .then((response) => {
  //         if (!response.ok) {
  //           throw new Error("Network response was not ok");
  //         }
  //         return response.json();
  //       })
  //       .then((data) => {
  //         if (Array.isArray(data)) {
  //           setAssets(data);
  //         } else {
  //           console.error("Data received is not an array:", data);
  //         }
  //       })
  //       .catch((error) => {
  //         console.error("Error fetching assets data:", error);
  //       });
  //     if (groupBy === "Task") {
  //       fetch(
  //         `http://localhost:8090/dashboard/taskWiseJob?fromDate=${formattedFromDate}&toDate=${formattedToDate}`
  //       )
  //         .then((response) => {
  //           if (!response.ok) {
  //             throw new Error("Network response was not ok");
  //           }
  //           return response.json();
  //         })
  //         .then((data) => {
  //           setTaskOrTagData(data);
  //           setAssetOrUserData();
  //         })
  //         .catch((error) => {
  //           console.error("Error fetching logbooks data:", error);
  //         });
  //     }
  //     if (groupBy === "Tag") {
  //       setAssetOrUserData();
  //       fetch(
  //         `http://localhost:8090/dashboard/tagWiseJob?fromDate=${formattedFromDate}&toDate=${formattedToDate}`
  //       )
  //         .then((response) => {
  //           if (!response.ok) {
  //             throw new Error("Network response was not ok");
  //           }
  //           return response.json();
  //         })
  //         .then((data) => {
  //           setTaskOrTagData(data);
  //         })
  //         .catch((error) => {
  //           console.error("Error fetching logbooks data:", error);
  //         });
  //     }

  //     if (groupBy === "User") {
  //       setTaskOrTagData();
  //       fetch(
  //         `http://localhost:8090/dashboard/userWiseJob?fromDate=${formattedFromDate}&toDate=${formattedToDate}`
  //       )
  //         .then((response) => {
  //           if (!response.ok) {
  //             throw new Error("Network response was not ok");
  //           }
  //           return response.json();
  //         })
  //         .then((data) => {
  //           setAssetOrUserData(data);
  //         })
  //         .catch((error) => {
  //           console.error("Error fetching logbooks data:", error);
  //         });
  //     }

  //     if (groupBy === "Asset") {
  //       setTaskOrTagData();
  //       fetch(
  //         `http://localhost:8090/dashboard/assetWiseJob?fromDate=${formattedFromDate}&toDate=${formattedToDate}`
  //       )
  //         .then((response) => {
  //           if (!response.ok) {
  //             throw new Error("Network response was not ok");
  //           }
  //           return response.json();
  //         })
  //         .then((data) => {
  //           setAssetOrUserData(data);
  //         })
  //         .catch((error) => {
  //           console.error("Error fetching logbooks data:", error);
  //         });
  //     }
  //   }, [fromDate, toDate, groupBy]);

  useEffect(() => {
    console.log("sidebar : ", sidebar);
    setVisible(sidebar);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchLogbooksAndAssets(fromDate, toDate, groupBy).then(
      ([logbooksData, assetsData, tabularDataResponse, cardDataResponse]) => {
        if (Array.isArray(logbooksData)) {
          setLogbooks(logbooksData);
        } else {
          console.error(
            "Logbooks data received is not an array:",
            logbooksData
          );
        }

        if (Array.isArray(assetsData)) {
          setAssets(assetsData);
        } else {
          console.error("Assets data received is not an array:", assetsData);
        }

        if (groupBy === "Task" || groupBy === "Tag") {
          setTaskOrTagData(tabularDataResponse);
          setCardData(cardDataResponse);
          setAssetOrUserData();
        }
        if (groupBy === "User" || groupBy === "Asset") {
          setTaskOrTagData();
          setAssetOrUserData(tabularDataResponse);
          setCardData(cardDataResponse);
        }
        setLoading(false);
        setVisible(false);
      }
    );
  }, [fromDate, toDate, groupBy]);

  const handleSelectAllLogbookChange = (event) => {
    setSelectAllLogbook(event.target.checked);
    setSelectedLogbook(event.target.checked ? logbooks : []);
  };

  const handleSelectLogbookChange = (event) => {
    setSelectedLogbook(event.target.value);
    setSelectAllLogbook(false);
  };

  const handleSelectAllAssetChange = (event) => {
    setSelectAllAsset(event.target.checked);
    setSelectedAsset(event.target.checked ? assets : []);
  };

  const handleSelectAssetChange = (event) => {
    setSelectedAsset(event.target.value);
    setSelectAllAsset(false);
  };

  const handleCardClick = () => {
    // Add your logic for the Card button click here
    // console.log('Card button clicked');
    setIsCardClick(true);
    setIsTimelineClick(false);
    setIsTebularClick(false);
    setVisible(false);
  };

  const handleTimelineClick = () => {
    // Add your logic for the Timeline button click here
    // console.log('Timeline button clicked');
    setIsCardClick(false);
    setIsTimelineClick(true);
    setIsTebularClick(false);
  };

  const handleTabularClick = () => {
    // Add your logic for the Tabular button click here
    //console.log('Tabular button clicked');
    setIsCardClick(false);
    setIsTimelineClick(false);
    setIsTebularClick(true);
    setVisible(false);
  };

  return (
    <div className="card flex justify-content-center">
      <Sidebar visible={visible} onHide={() => setVisible(false)}>
        <div>
          <div className="flex-auto" style={{ marginTop: "0.7rem" }}>
            <label htmlFor="fromDate" className="font-bold block mb-2">
              From Date
            </label>
            <Calendar
              id="fromDate"
              value={fromDate}
              onChange={(e) => setFromDate(e.value)}
              showIcon
              variant="outlined"
            />

            <label htmlFor="toDate" className="font-bold block mb-2">
              To Date
            </label>
            <Calendar
              id="toDate"
              value={toDate}
              onChange={(e) => setToDate(e.value)}
              showIcon
            />
          </div>

          <Divider sx={{ margin: "1rem 0rem" }}>
            <Chip label="View" size="small" />
          </Divider>

          <div style={{ display: "flex", justifyContent: "space-around" }}>
            <Button
              style={{ padding: "0.5rem 1rem", fontSize: "0.8rem" }}
              onClick={handleCardClick}
            >
              Card
            </Button>
            <Button
              style={{ padding: "0.5rem 1rem", fontSize: "0.8rem" }}
              onClick={handleTimelineClick}
            >
              Timeline
            </Button>
            <Button
              style={{ padding: "0.5rem 1rem", fontSize: "0.8rem" }}
              onClick={handleTabularClick}
            >
              Tabular
            </Button>
          </div>

          <Divider sx={{ margin: "1rem 0rem" }}>
            <Chip label="Additional Filter" size="small" />
          </Divider>

          <div>
            <FormControl fullWidth size="small">
              <InputLabel id="group-by-label">Group By</InputLabel>
              <Select
                labelId="group-by-label"
                id="group-by-select"
                value={groupBy}
                input={<OutlinedInput label="Group By" />}
                onChange={(e) => setGroupBy(e.target.value)}
              >
                <MenuItem value={"Task"}>Task</MenuItem>
                <MenuItem value={"Asset"}>Asset</MenuItem>
                <MenuItem value={"User"}>User</MenuItem>
                <MenuItem value={"Tag"}>Tag</MenuItem>
              </Select>
            </FormControl>
            <br />
            <br />

            <FormControl fullWidth size="small">
              <InputLabel id="logbook-label">Select Logbook</InputLabel>
              <Select
                labelId="logbook-label"
                id="logbook-select"
                multiple
                value={selectedLogbook}
                onChange={handleSelectLogbookChange}
                input={<OutlinedInput label="Select Logbook" />}
                renderValue={(selected) => selected.join(", ")}
              >
                <MenuItem>
                  <Checkbox
                    checked={selectAllLogbook}
                    onChange={handleSelectAllLogbookChange}
                  />
                  <ListItemText primary="Select All" />
                </MenuItem>

                {logbooks.map((option) => (
                  <MenuItem key={option} value={option}>
                    <Checkbox checked={selectedLogbook.indexOf(option) > -1} />
                    <ListItemText primary={option} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <br />
            <br />
            <FormControl fullWidth size="small">
              <InputLabel id="asset-label">Select Asset</InputLabel>
              <Select
                labelId="asset-label"
                id="asset-select"
                multiple
                value={selectedAsset}
                onChange={handleSelectAssetChange}
                input={<OutlinedInput label="Select Asset" />}
                renderValue={(selected) => selected.join(", ")}
              >
                <MenuItem>
                  <Checkbox
                    checked={selectAllAsset}
                    onChange={handleSelectAllAssetChange}
                  />
                  <ListItemText primary="Select All" />
                </MenuItem>

                {assets.map((option) => (
                  <MenuItem key={option} value={option}>
                    <Checkbox checked={selectedAsset.indexOf(option) > -1} />
                    <ListItemText primary={option} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <br />
            <br />
            <Button
              size="small"
              label="Submit"
              style={{ padding: "0.5rem 0.7rem", fontSize: "0.8rem" }}
              icon={
                <FontAwesomeIcon
                  style={{ marginRight: "0.2rem" }}
                  icon={faFilter}
                />
              }
            />
          </div>
        </div>
      </Sidebar>
      <div className="appbar">
        <Button
          icon="pi pi-search"
          rounded
          text
          raised
          severity="success"
          aria-label="Search"
          onClick={() => {
            console.log("visible ", visible);
            setVisible(true);
          }}
        />
      </div>
      <Container maxWidth="lg" sx={{ padding: "0 !important" }}>
        {loading ? ( // Conditionally render ProgressSpinner if loading is true
          <div className="spinner-container">
            <ProgressSpinner style={{ width: "175px", height: "175px" }} />
          </div>
        ) : (
          <>
            {isTabularClick && (
              <>
                {taskOrTagData && (
                  <div>
                    <ManufacturingTablesContainer
                      manufacturingData={taskOrTagData}
                      groupBy={groupBy}
                    />
                  </div>
                )}
                {assetOrUserData && (
                  <div>
                    <ManufacturingTablesContainer
                      manufacturingData={assetOrUserData}
                      groupBy={groupBy}
                    />
                  </div>
                )}
              </>
            )}
            {isCardClick && (
              <>
                {cardData && (
                  <div>
                    <AssetOrUserTableContainer
                      jsonData={cardData}
                    ></AssetOrUserTableContainer>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </Container>
    </div>
  );
}
