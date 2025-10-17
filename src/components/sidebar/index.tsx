// src/components/Sidebar.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
import { RiSpeedUpLine } from "react-icons/ri";
import { FiUsers } from "react-icons/fi";
import { MdOutlineCreditCard } from "react-icons/md";
import { BsExclamationTriangle } from "react-icons/bs";
import { useState, useRef } from "react";
import "./sidebar.css";
import { motion, AnimatePresence } from "framer-motion";

const Sidebar = ({ onMenuItemClick, onToggle, disabled ,setPoints}: any) => {
  const [active, setActive] = useState("Speed Detection");
  const [open, setOpen] = useState(true);
  const justClicked = useRef(false); // prevents hover-triggered open right after click

  const menuItems = [
    {
      name: "Speed Detection",
      icon: <RiSpeedUpLine />,
      description:
        "Detect and measure vehicle speeds in real-time using advanced traffic sense algorithms. Upload a video or image to analyze traffic patterns and identify speed violations.",
    },
    {
      name: "In/Out Count",
      icon: <FiUsers />,
      description:
        "Track and count objects entering and exiting designated areas. Perfect for monitoring traffic, occupancy levels, and flow analysis.",
    },
    {
      name: "Number Plate",
      icon: <MdOutlineCreditCard />,
      description:
        "Automatically detect and recognize license plate numbers from images and videos. ",
    },
    {
      name: "Wrong-Way",
      icon: <BsExclamationTriangle />,
      description:
        "Identify vehicles traveling in the wrong direction on roads, parking lots, or restricted areas. Real-time alerts help prevent accidents and security breaches.",
    },
  ];

  const handleItemClick = (name: any, description: any) => {
    if (disabled) return;
    setPoints([]);
    setActive(name);
    onMenuItemClick({ name, description });
  };

  const handleToggle = () => {
    justClicked.current = true; // mark that a click just happened
    setTimeout(() => (justClicked.current = false), 1000); // reset shortly
    const newOpen = !open;
    setOpen(newOpen);
    onToggle(newOpen);
  };

  const handleMouseEnter = () => {
    if (disabled) return;
    // Ignore if recent click caused mouse enter
    if (!open && !justClicked.current) {
      setOpen(true);
      onToggle(true);
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="sidebar-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            // onClick={handleToggle} // clicking the overlay closes sidebar
          />
        )}
      </AnimatePresence>
      <div className="sidebar-toggle" onClick={handleToggle}>
        ☰
      </div>
      <motion.div
        onMouseEnter={handleMouseEnter}
        animate={{
          transition: { duration: 0.3, type: "spring", damping: 20 },
        }}
        className={`sidebar ${open ? "open" : "closed"}`}
      >
        <div className="sidebar-logo" >
          <div>
            <img src="./assets/logo/logo2.png" alt="" />
          </div>
          <AnimatePresence>
            {open && (
              <motion.span
                className="inter-v1 sidebar-logo-text"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                Traffic Sense
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => handleItemClick(item.name, item.description)}
              className={`sidebar-menu-item ${
                active === item.name ? "active" : ""
              }`}
            >
              {item.icon}
              <AnimatePresence>
                {open && (
                  <motion.span
                    className="inter-v1"
                    initial={{ opacity: 1, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 1, x: -10 }}
                    transition={{ duration: 0.3 }}
                  >
                    {item.name}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          ))}
        </nav>
      </motion.div>
    </>
  );
};

export default Sidebar;
