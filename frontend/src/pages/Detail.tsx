import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import "../App.css";

interface Appointment {
  id: number;
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  status: "pendiente" | "confirmada" | "cancelada";
}

function Detail() {
  const { id } = useParams();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/appointments")
      .then((res) => {
        const found = res.data.find((a: Appointment) => a.id === Number(id));
        setAppointment(found || null);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="detail-page">
        <div className="detail-card">
          <div className="loading-block">
            <div className="spinner" />
            <p>Cargando detalle de la cita...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="detail-page">
        <div className="detail-card">
          <h2>Cita no encontrada</h2>
          <Link to="/" className="back-link">← Volver</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <div className="detail-card">
        <div className="detail-header">
          <div>
            <p className="detail-label-top">Detalle de cita</p>
            <h2>{appointment.patientName}</h2>
            <p className="detail-subtitle">Información completa de la cita médica</p>
          </div>

          <span className={`status-badge ${appointment.status}`}>
            {appointment.status}
          </span>
        </div>

        <div className="detail-grid">
          <div className="detail-item">
            <span className="detail-item-label">Paciente</span>
            <strong>{appointment.patientName}</strong>
          </div>

          <div className="detail-item">
            <span className="detail-item-label">Doctor</span>
            <strong>{appointment.doctorName}</strong>
          </div>

          <div className="detail-item">
            <span className="detail-item-label">Fecha</span>
            <strong>{appointment.appointmentDate}</strong>
          </div>

          <div className="detail-item">
            <span className="detail-item-label">Hora</span>
            <strong>{appointment.appointmentTime}</strong>
          </div>

          <div className="detail-item detail-item-full">
            <span className="detail-item-label">Motivo</span>
            <strong>{appointment.reason}</strong>
          </div>
        </div>

        <div className="detail-actions">
          <Link to="/" className="back-link">
            ← Volver al panel
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Detail;