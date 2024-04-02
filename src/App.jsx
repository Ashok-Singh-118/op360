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


function App() {

  const router = createBrowserRouter([
    {
      path: "/",
      element: <NotFound/>,
    },

    {
      path: "/admin",
      element: <Admin/>,
    },

    {
      path: "/userprofile",
      element: <UserHomeDashboard/>,
    },

    {
      path: "/taskhome",
      element: <TaskHome/>,
    },
    {
      path: "/taskapprove",
      element: <TaskReviewer/>,
    },

    {
      path: "/test",
      element: <Test/>,
    },

    {
      path: "/login",
      element: <Login/>,
    },
    {
      path: "/logbook",
      element: <LogBookSelection/>,
    },
    {
      path: "/logbookView",
      element: <LogbookView/>,
    },
    {
      path: "/assetMaster",
      element: <AssetMaster/>,
    },
    {
      path: "/jobAssign",
      element: <JobAssign/>,
    },

  ]);

  return (
    <RouterProvider router={router}></RouterProvider>
  )
}

export default App;

