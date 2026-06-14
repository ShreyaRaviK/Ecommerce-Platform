import React from "react";
import "./About.css"; 

function About() {
  return (
    <div className="about-page">
      <h1>About IntelliCart</h1>

      {/* 1. MOVED FROM HERE */}

      <p>
        IntelliCart is a dynamic e-commerce platform designed to overcome the
        limitations of static online retail systems. It applies Finite State
        Machines and real-time networking to automate product and order
        state transitions, ensuring accuracy and consistency across all users.
        Built with a React–Flask–Firebase architecture, IntelliCart enables
        instant synchronization and intelligent lifecycle management,
        showcasing how computational models and network technologies can be
        integrated to create efficient, adaptive e-commerce solutions.
      </p>

      {/* 2. PASTED HERE */}
      <div className="mission-statement">
        "Our mission is to create a seamless and intelligent shopping 
        experience. We believe that by using modern technology, we can 
        make e-commerce smarter, faster, and more reliable for everyone."
      </div>

      <div className="team-section">
        <h2 className="team-heading">Our Team</h2>
        <div className="team-members">
          <div className="team-member">
            <div className="profile-icon"></div>
            <div className="member-name">Shreya Ravi K</div>
            <div className="member-reg-num">RA2311003050020</div>
          </div>
          <div className="team-member">
            <div className="profile-icon"></div>
            <div className="member-name">Kirubaa V</div>
            <div className="member-reg-num">RA2311003050440</div>
          </div>
          <div className="team-member">
            <div className="profile-icon"></div>
            <div className="member-name">Janice Shirley L</div>
            <div className="member-reg-num">RA2311003050057</div>
          </div>
        </div>
      </div>

    </div>
  );
}

export default About;