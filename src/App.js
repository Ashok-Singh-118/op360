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
import "font-awesome/css/font-awesome.min.css";

import "primereact/resources/themes/lara-light-cyan/theme.css";
import "primeicons/primeicons.css";
import "reactflow/dist/style.css";
import "react-toastify/dist/ReactToastify.css";
import FilterSidebar from "./Dashboard/FilterSidebar";
import DemoMenu from "./MenuBar/demoMenu";

function App() {
  return (
    <div>
      <Router>
        <Menubar>
          <Routes>
            <Route path="/" element={<NotFound />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/userprofile" element={<UserHomeDashboard />} />
            <Route path="/taskhome" element={<TaskHome />} />
            <Route path="/taskapprove" element={<TaskReviewer />} />
            {/* <Route path="/login" element={<Login />} /> */}
            <Route path="/logbook" element={<LogBookSelection />} />
            <Route path="/logbookView" element={<LogbookView />} />
            <Route path="/assetMaster" element={<AssetMaster />} />
            <Route path="/jobAssign" element={<JobAssign />} />
            <Route
              path="/onDemandjobAssign"
              element={<OnDemandjobAssignHome />}
            />
            <Route path="/editTask" element={<TaskFormDialog />} />
            <Route path="/addTask" element={<AddTaskFormDialog />} />
            <Route path="/reportConfig" element={<ReportConfigurator />} />
            <Route path="/reportView" element={<ReportView />} />
            <Route path="/Performer" element={<JobPerformer />} />
            <Route path="/activityReviewer" element={<ActivityReviewer />} />
            <Route path="/selfJobCreation" element={<SelfJobCreation />} />
            <Route path="/jobReviewer" element={<JobReviewer />} />
            <Route path="/logbookReportView" element={<LogbookReportView />} />
            <Route path="/logbookForm" element={<LogbookForm />} />
            <Route path="/lView" element={<LView />} />
            <Route path="/dashboard" element={<FilterSidebar />} />
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Menubar>
      </Router>
    </div>
  );
}

export default App;
