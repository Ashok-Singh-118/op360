import "./App.css";
import {
  // createBrowserRouter,
  Navigate,
  Route,
  // RouterProvider,
  Routes,
} from "react-router-dom";
import Admin from "../src/Admin/Admin";
import NotFound from "../src/NotFound.component";
import UserHomeDashboard from "../src/userhome/UserHomeDashboard.component";
import TaskHome from "../src/taskmaster/TaskHome";
import Test from "../src/test/Test";
import Login from "../src/test/Login";

import "primereact/resources/themes/lara-light-cyan/theme.css";
import "primeicons/primeicons.css";
import "reactflow/dist/style.css";

import LogbookView from "./Logbook/View/LogBookView";
import LogBookSelection from "./Logbook/View/LogBookSelection";
import LogbookForm from "./Logbook/View/LogbookForm";
import LogbookAsset from "./Logbook Asset/LogbookAsset";
import AssetMaster from "./Logbook Asset/AssetMaster";
import JobAssign from "./JobAssign/JobAssign";

// function App() {

//   const router = createBrowserRouter([
//     {
//       path: "/",
//       element: <NotFound/>,
//     },

//     {
//       path: "/admin",
//       element: <Admin/>,
//     },

//     {
//       path: "/userprofile",
//       element: <UserHomeDashboard/>,
//     },

//     {
//       path: "/taskhome",
//       element: <TaskHome/>,
//     },

//     {
//       path: "/test",
//       element: <Test/>,
//     },

//     {
//       path: "/login",
//       element: <Login/>,
//     },

//   ]);

//   return (
//     <RouterProvider router={router}></RouterProvider>
//   )
// }

// export default App;

function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/admin" element={<Admin />} />
        {/* <Route exact path="/" element={<LogBookSelection />} />
        <Route path="/LogbookView" element={<LogbookForm />} /> */}
        <Route path="/LogbookAsset" element={<LogbookAsset />} />
        <Route path="/AssetMaster" element={<AssetMaster />} />
        <Route path="/JobAssign" element={<JobAssign />} />
        {/* <Route path="/Test" element={<Test />} /> */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

export default App;
