import "./App.css";
import {
  createBrowserRouter,
  Navigate,
  Route,
  RouterProvider,
  Routes,
} from "react-router-dom";
import Admin from "../src/Admin/Admin";
import NotFound from "../src/NotFound.component";
import UserHomeDashboard from "../src/userhome/UserHomeDashboard.component";
import TaskHome from "../src/taskmaster/TaskHome";
import Test from "../src/test/Test";
import Login from "../src/test/Login";
import LogbookView from "./Logbook/View/LogBookView";
import LogBookSelection from "./Logbook/View/LogBookSelection";
import LogbookForm from "./Logbook/View/LogbookForm";
import LogbookAsset from "./Logbook Asset/LogbookAsset";
import AssetMaster from "./Logbook Asset/AssetMaster";
import JobAssign from "./JobAssign/JobAssign";
import TaskReviewer from "./taskreviewer/taskReviewer";

import "primereact/resources/themes/lara-light-cyan/theme.css";
import "primeicons/primeicons.css";
import "reactflow/dist/style.css";
import "react-toastify/dist/ReactToastify.css";

// import 'bootstrap/dist/css/bootstrap.min.css';

import OnDemandjobAssignHome from "./OnDemandJobAssign/OnDemandJobAssignHome";
import TaskFormDialog from "./taskmaster/TaskFormDialog";
import AddTaskFormDialog from "./taskmaster/AddTaskFormDialog";
import ReportConfigurator from "./LogbookReports/ReportConfigurator";
import ReportView from "./LogbookReports/ReportView";
import JobPerformer from "./JobPerformer/JobPerformer";
import JobReviewer from "./JobReviewer/JobReviewer";
import ActivityReviewer from "./ActivityReviewer/ActivityReviewer";
import SelfJobCreation from "./SelfJobCreation/SelfJobCreation";
import LogbookReportView from "./Logbook/View/LogbookReportView";
import LView from "./Logbook/View/LView";

function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <NotFound />,
    },

    {
      path: "/admin",
      element: <Admin />,
    },

    {
      path: "/userprofile",
      element: <UserHomeDashboard />,
    },

    {
      path: "/taskhome",
      element: <TaskHome />,
    },
    {
      path: "/taskapprove",
      element: <TaskReviewer />,
    },

    {
      path: "/test",
      element: <Test />,
    },

    {
      path: "/login",
      element: <Login />,
    },
    {
      path: "/logbook",
      element: <LogBookSelection />,
    },
    {
      path: "/logbookView",
      element: <LogbookView />,
    },
    {
      path: "/assetMaster",
      element: <AssetMaster />,
    },
    {
      path: "/jobAssign",
      element: <JobAssign />,
    },
    {
      path: "/onDemandjobAssign",
      element: <OnDemandjobAssignHome />,
    },
    {
      path: "/editTask",
      element: <TaskFormDialog />,
    },
    {
      path: "/addTask",
      element: <AddTaskFormDialog />,
    },
    {
      path: "/reportConfig",
      element: <ReportConfigurator />,
    },
    {
      path: "/reportView",
      element: <ReportView />,
    },
    {
      path: "/jobPerformer",
      element: <JobPerformer />,
    },
    
    {
      path: "/activityReviewer",
      element: <ActivityReviewer />,
    },
    {
      path: "/selfJobCreation",
      element: <SelfJobCreation />,
    },
    {
      path: "/jobReviewer",
      element: <JobReviewer />,
    },
    {
      path: "/logbookReportView",
      element: <LogbookReportView/>,
    },
    {
      path: "/logbookForm",
      element: <LogbookForm />,
      //<Route exact path="/" element={<LogBookSelection />} />
      //<Route path="/LogbookView" element={<LogbookForm />} />
    },
    {
      path: "/lView",
      element: <LView/>,
    },
  ]);

  return (
    <div>
      <p style={{ textAlign: "center", background: "blue", margin: 0 }}>
        Operations 360
      </p>
      <RouterProvider router={router}></RouterProvider>
    </div>
  );
}

export default App;
