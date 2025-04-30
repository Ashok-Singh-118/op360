import "./App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Admin from "./Admin/Admin";
import NotFound from "./NotFound.component";
import UserHomeDashboard from "./userhome/UserHomeDashboard.component";
import TaskHome from "./taskmaster/TaskHome";
import Test from "./test/Test";
// import Login from "./test/Login";
import LogbookView from "./Logbook/View/LogBookView";
import LogBookSelection from "./Logbook/View/LogBookSelection";
import LogbookForm from "./Logbook/View/LogbookForm";
import LogbookAsset from "./Logbook Asset/LogbookAsset";
import AssetMaster from "./Logbook Asset/AssetMaster";
import JobAssign from "./JobAssign/JobAssign";
import TaskReviewer from "./taskreviewer/taskReviewer";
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
import Menubar from "./MenuBar/Menubar";
import Login from "./Login/Login";
// import "font-awesome/css/font-awesome.min.css";

import "primereact/resources/themes/lara-light-cyan/theme.css";
import "primeicons/primeicons.css";
import "reactflow/dist/style.css";
import "react-toastify/dist/ReactToastify.css";
// import DemoMenu from "./MenuBar/demoMenu";
import Dashboard from "./Dashboard/FilterSidebar";
import WrappedRoutes from "./WrappedRoutes";
import AdminRoutes from "./AdminRoutes";
import AssetCreation from "./Asset/AssetCreation";
import Restricted from "./Restricted/Restricted";
import AddOrUpdateUser from "./UserModuleUpdated/AddOrUpdateUser";
import UserOverview from "./UserModuleUpdated/UserOverview";
import Tenant from "./Tenant/Tenant";
import PlantPage from "./Tenant/PlantPage";


import EmailJobAssign from "./Email Template/EmailActivityReview";
import AdhocJob from "./AdhocJob/AdhocJobTable";
// import UserProfile from "./UserProfile/UserProfile";

function App() {
  return (
    <div>
      {/* <Router> */}
        <Routes>
          <Route path="/workflow/*" element={<WrappedRoutes />} />
          <Route path="/admin/*" element={<AdminRoutes />} />
          <Route path="/" element={<Login />} />
          <Route path="*" element={<NotFound />} />
          <Route path="Asset" element={<AssetCreation />} />
          <Route path="restricted" element={<Restricted />} />
          <Route path="/tenant" element={<Tenant />} />
          <Route path="/plant" element={<PlantPage />} />
          <Route path="/emailTemp" element={<EmailJobAssign />} />
          {/* <Route path="/adhocJob" element={<AdhocJob />} /> */}
          {/* <Route path="/userProfile" element={<UserProfile />} /> */}
         
          {/* <Route path="usersoverview" element={<UserOverview />} /> */}
        </Routes>
      {/* </Router>  */}
    </div>
  );
}

export default App;
