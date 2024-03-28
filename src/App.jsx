import './App.css';
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import Admin from '../src/Admin/Admin';
import NotFound from '../src/NotFound.component';
import UserHomeDashboard from '../src/userhome/UserHomeDashboard.component';
import TaskHome from '../src/taskmaster/TaskHome';
import Test from '../src/test/Test';
import Login from '../src/test/Login';


import "primereact/resources/themes/lara-light-cyan/theme.css";
import 'primeicons/primeicons.css';
import 'reactflow/dist/style.css';
        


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
      path: "/test",
      element: <Test/>,
    },
    
    {
      path: "/login",
      element: <Login/>,
    },

  ]);


  return (
    <RouterProvider router={router}></RouterProvider>
  )
}

export default App;
