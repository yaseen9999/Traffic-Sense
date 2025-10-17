/* eslint-disable @typescript-eslint/no-explicit-any */

import "./header.css";
const Header = ({ title }: any) => {
  return (
    <div className="header-container">
      <div className="header-content">

        <div className="header-left-content">
          
          <div className="inter-v1 header-title">{title}</div>
          <div className="inter-v1 header-description">
            AI-powered analytics
          </div>
        </div>
        <div className="header-user-info">
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div className="inter-v1  header-username">User Name</div>
            <div className="inter-v1 header-email">user@trafficsense.com</div>
          </div>
          <div className="header-user-icon">
            <img src="./assets/home/user.png" alt="usericon" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
