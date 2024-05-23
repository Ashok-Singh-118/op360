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

export default function CustomMenuIcon({ iconname }) {
  console.log("MenuIcon invoked")
  const IconComponent = iconMap[iconname] || ChevronRightIcon; // Default to MenuIcon if iconname is not found
  console.log("Iconname: ",iconname)
  return (
      <IconComponent />
  );
}
