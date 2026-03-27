import { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Home from "./pages/Home";
import Detail from "./pages/Detail";
import Sidebar from "./components/Sidebar";
import "./App.css";

export type ActiveSection = "dashboard" | "citas" | "pacientes" | "doctores";

function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>("dashboard");

  return (
    <Router>
      <div className="app-layout">
        <Sidebar
          activeSection={activeSection}
          onChangeSection={setActiveSection}
        />

        <main className="main-content">
          <Routes>
            <Route
              path="/"
              element={<Home activeSection={activeSection} />}
            />
            <Route path="/appointment/:id" element={<Detail />} />
          </Routes>
        </main>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
      />
    </Router>
  );
}

export default App;