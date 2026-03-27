import { useState } from "react";
import "../App.css";
import type { ActiveSection } from "../App";

interface SidebarProps {
  activeSection: ActiveSection;
  onChangeSection: (section: ActiveSection) => void;
}

function Sidebar({ activeSection, onChangeSection }: SidebarProps) {
  const [adminName, setAdminName] = useState("Carlos Mero");

  return (
    <aside className="sidebar">
      <div>
        <div className="logo">
          <div className="logo-icon">✚</div>
          <div className="logo-text">
            <h2>Gestión de Citas</h2>
          </div>
        </div>

        <nav className="menu">
          <button
            className={`menu-item ${activeSection === "dashboard" ? "active" : ""}`}
            onClick={() => onChangeSection("dashboard")}
          >
            Panel
          </button>

          <button
            className={`menu-item ${activeSection === "citas" ? "active" : ""}`}
            onClick={() => onChangeSection("citas")}
          >
            Citas
          </button>

          <button
            className={`menu-item ${activeSection === "pacientes" ? "active" : ""}`}
            onClick={() => onChangeSection("pacientes")}
          >
            Pacientes
          </button>

          <button
            className={`menu-item ${activeSection === "doctores" ? "active" : ""}`}
            onClick={() => onChangeSection("doctores")}
          >
            Doctores
          </button>
        </nav>
      </div>

      <div className="admin-box">
        <div className="admin-avatar">✚</div>
        <input
          className="admin-input"
          value={adminName}
          onChange={(e) => setAdminName(e.target.value)}
        />
        <p className="admin-role">Administrador</p>
      </div>
    </aside>
  );
}

export default Sidebar;