import React from 'react';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import MailIcon from '@mui/icons-material/Mail';

const iconMap = {
  menu: MenuIcon,
  chevronLeft: ChevronLeftIcon,
  chevronRight: ChevronRightIcon,
  inbox: InboxIcon,
  mail: MailIcon,
};
function renderIcon(icon){
  if(icon==='pipiuserplus')
      return <i className="pi pi-user-plus" />
  if(icon==='pipiusers')
      return <i className="pi pi-users" />
  if(icon==='pipicalendarplus')
    return <i className="pi pi-calendar-plus" />
  if(icon==='pipieye')
    return <i className="pi pi-eye" />
  if(icon==='pipisharealt')
    return <i className="pi pi-share-alt" />
  
}

export default function CustomMenuIcon({ iconname }) {
  console.log("MenuIcon invoked");
  
  const iconCheck = iconname&& (iconname.startsWith('pi'));
  const IconComponent = iconMap[iconname] || null; // Default to ChevronRightIcon if iconname is not found
  console.log("Check",iconname,iconCheck,"::: ",IconComponent!==null,"::::",(!(iconCheck && IconComponent!==null)))
  console.log("Iconname: ", iconname);

  return ((iconCheck===true || IconComponent!==null)? (iconCheck ?  renderIcon(iconname): <IconComponent />):<i className='fa fa-file-archive'></i>) ;
}

// Usage example with pi-pi icon
// <CustomMenuIcon iconname="pi pi-spin pi-spinner" />
