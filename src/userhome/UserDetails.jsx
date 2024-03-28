import { useEffect, useState } from "react";
import { Tag } from 'primereact/tag';
import LogButton from "../components/shared/button/MyButton";

export default function UserDetails(props) {

  const [user, setUser] = useState(props.user);
  const [logDialogVisibile,setLogDialogVisibile] = useState(false);
//   const [transactions,setTransactions] = useState(props.transactions);

  console.log(props);

  useEffect(() => {

    setUser(props.user);

    // setTransactions(props.transactions);

    console.log(props.transactions);

  },[props]);

  return (
    <div style={{ textAlign: "center"}}>
     
      <p className="header">User Details</p>

      <div className="grid">
       
        <div className="col-6">
        
          <div className="text-center p-1 border-round-sm bg-primary font-bold">
            <h3>User Name</h3>
          </div>

        </div>

        <div className="col-6">
          <div className="text-center p-4 border-round-sm bg-primary font-bold">
            {user ? user.userName : ""}
          </div>
        </div>
      </div>

      
      <div className="grid">
       
        <div className="col-6">
        
          <div className="text-center p-1 border-round-sm bg-primary font-bold">
            <h3>User Email</h3>
          </div>

        </div>

        <div className="col-6">
          <div className="text-center p-4 border-round-sm bg-primary font-bold">
            {user ? user.userId : ""}
          </div>
        </div>
      </div>


      <div className="grid">
       
        <div className="col-6">
        
          <div className="text-center p-1 border-round-sm bg-primary font-bold">
            <h3>WorkFlow Home Page</h3>
          </div>

        </div>

        <div className="col-6">
          <div className="text-center p-4 border-round-sm bg-primary font-bold">
            {user ? user.workFlowHomePage : ""}
          </div>
        </div>
      </div>


      <div className="grid">
       
        <div className="col-6">
        
          <div className="text-center p-1 border-round-sm bg-primary font-bold">
            <h3>G360 Home Page</h3>
          </div>

        </div>

        <div className="col-6">
          <div className="text-center p-4 border-round-sm bg-primary font-bold">
            {user ? user.g360HomePage : ""}
          </div>
        </div>
      </div>



      <div className="grid">
       
        <div className="col-6">
        
          <div className="text-center p-1 border-round-sm bg-primary font-bold">
            <h3>Alloted Pages</h3>
          </div>

        </div>

        <div className="col-6">
          <div className="text-center p-4 border-round-sm bg-primary font-bold">
            {user.allotedPages ? user.allotedPages.map(page => <Tag value={page}></Tag>) : ""}
          </div>
        </div>
      </div>



      <div className="grid">
       
        <div className="col-6">
        
          <div className="text-center p-1 border-round-sm bg-primary font-bold">
            <h3>Phone Number</h3>
          </div>

        </div>

        <div className="col-6">
          <div className="text-center p-4 border-round-sm bg-primary font-bold">
            {user ? user.phone : ""}
          </div>
        </div>

      </div>



      <div className="grid">
       
       <div className="col-6">
       
         <div className="text-center p-1 border-round-sm bg-primary font-bold">
           <h3>Created On</h3>
         </div>

       </div>

       <div className="col-6">
         <div className="text-center p-4 border-round-sm bg-primary font-bold">
           {user ? user.createdOn : ""}
         </div>
       </div>
     </div>


     <div className="grid">
       
       <div className="col-6">
       
         <div className="text-center p-1 border-round-sm bg-primary font-bold">
           <h3>Modified On</h3>
         </div>

       </div>

       <div className="col-6">
         <div className="text-center p-4 border-round-sm bg-primary font-bold">
           {user ? user.modifiedOn : ""}
         </div>
       </div>
     </div>


     <div className="grid">
       
       <div className="col-6">
       
         <div className="text-center p-1 border-round-sm bg-primary font-bold">
           <h3>Created By</h3>
         </div>

       </div>

       <div className="col-6">
         <div className="text-center p-4 border-round-sm bg-primary font-bold">
           {user ? user.createdBy : ""}
         </div>
       </div>
     </div>
     
     
     <div className="grid">
       
       <div className="col-6">
       
         <div className="text-center p-1 border-round-sm bg-primary font-bold">
           <h3>Modified By</h3>
         </div>

       </div>

       <div className="col-6">
         <div className="text-center p-4 border-round-sm bg-primary font-bold">
           {user ? user.modifiedBy : ""}
         </div>
       </div>
     </div>


     <div className="grid">
       
       <div className="col-6">
       
         <div className="text-center p-3 border-round-sm bg-primary font-bold">
           <h3>Last login</h3>
         </div>

       </div>

       <div className="col-6">
         <div className="text-center p-3 border-round-sm bg-primary font-bold">
           {user ? user.lastLogIn : ""}
         </div>
       </div>
     </div>


     <div className="grid">
       
       <div className="col-6">
       
         <div className="text-center p-3 border-round-sm bg-primary font-bold">
           <h3>Password Expiry Date</h3>
         </div>

       </div>

       <div className="col-6">
         <div className="text-center p-3 border-round-sm bg-primary font-bold">
           {user ? user.passwordExpiryDate : ""}
         </div>
       </div>
     </div>



     <div className="grid">
       
       <div className="col-6">
       
         <div className="text-center p-3 border-round-sm bg-primary font-bold">
           <h3>Logs</h3>
         </div>

       </div>

       <div className="col-6">
            
             <div className="text-center p-3 border-round-sm bg-primary font-bold">
                
             <LogButton trData={props.transactions} onClickHandler={() => setLogDialogVisibile(true)} onHideHandler={() => setLogDialogVisibile(false)} visible={logDialogVisibile}></LogButton>

         </div>
       </div>
     </div>


    </div>
  );
}
