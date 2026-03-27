import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import "../App.css";
import type { ActiveSection } from "../App";

interface Appointment {
  id: number;
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  status: "pendiente" | "confirmada" | "cancelada";
}

interface HomeProps {
  activeSection: ActiveSection;
}

type ActionType = "delete" | "confirm" | "cancel" | null;

function Home({ activeSection }: HomeProps) {
  const initialForm = {
    patientName: "",
    doctorName: "",
    appointmentDate: "",
    appointmentTime: "",
    reason: ""
  };

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [actionType, setActionType] = useState<ActionType>(null);

  const getAppointments = async () => {
    try {
      setIsLoading(true);
      const res = await api.get("/appointments");
      setAppointments(res.data);
    } catch {
      toast.error("No se pudieron cargar las citas.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getAppointments();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const validateForm = () => {
    if (
      !form.patientName.trim() ||
      !form.doctorName.trim() ||
      !form.appointmentDate.trim() ||
      !form.appointmentTime.trim() ||
      !form.reason.trim()
    ) {
      toast.error("Todos los campos son obligatorios.");
      return false;
    }

    if (form.patientName.trim().length < 3) {
      toast.error("El nombre del paciente debe tener al menos 3 caracteres.");
      return false;
    }

    if (form.doctorName.trim().length < 3) {
      toast.error("El nombre del doctor debe tener al menos 3 caracteres.");
      return false;
    }

    if (form.reason.trim().length < 5) {
      toast.error("El motivo debe tener al menos 5 caracteres.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setIsSubmitting(true);

      if (editingId) {
        await api.put(`/appointments/${editingId}`, form);
        toast.success("Cita actualizada correctamente.");
      } else {
        await api.post("/appointments", form);
        toast.success("Cita creada correctamente.");
      }

      resetForm();
      await getAppointments();
    } catch (error: any) {
      const backendMessage =
        error?.response?.data?.message || "Ocurrió un error al guardar la cita.";
      toast.error(backendMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (appointment: Appointment) => {
    setEditingId(appointment.id);
    setForm({
      patientName: appointment.patientName,
      doctorName: appointment.doctorName,
      appointmentDate: appointment.appointmentDate,
      appointmentTime: appointment.appointmentTime,
      reason: appointment.reason
    });
    toast.info("Modo edición activado.");
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm("¿Seguro que quieres eliminar esta cita?");
    if (!confirmed) return;

    try {
      setActionLoadingId(id);
      setActionType("delete");
      await api.delete(`/appointments/${id}`);
      toast.success("Cita eliminada correctamente.");
      await getAppointments();
    } catch (error: any) {
      const backendMessage =
        error?.response?.data?.message || "No se pudo eliminar la cita.";
      toast.error(backendMessage);
    } finally {
      setActionLoadingId(null);
      setActionType(null);
    }
  };

  const updateStatus = async (
    id: number,
    status: "pendiente" | "confirmada" | "cancelada"
  ) => {
    try {
      setActionLoadingId(id);
      setActionType(status === "confirmada" ? "confirm" : "cancel");
      await api.patch(`/appointments/${id}/status`, { status });
      toast.success(`Estado actualizado a ${status}.`);
      await getAppointments();
    } catch (error: any) {
      const backendMessage =
        error?.response?.data?.message || "No se pudo actualizar el estado.";
      toast.error(backendMessage);
    } finally {
      setActionLoadingId(null);
      setActionType(null);
    }
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      const text = search.toLowerCase();
      return (
        a.patientName.toLowerCase().includes(text) ||
        a.doctorName.toLowerCase().includes(text)
      );
    });
  }, [appointments, search]);

  const patientList = useMemo(() => {
    const map = new Map<string, number>();
    appointments.forEach((a) => {
      map.set(a.patientName, (map.get(a.patientName) || 0) + 1);
    });

    return Array.from(map.entries()).map(([name, count]) => ({
      name,
      count
    }));
  }, [appointments]);

  const doctorList = useMemo(() => {
    const map = new Map<string, number>();
    appointments.forEach((a) => {
      map.set(a.doctorName, (map.get(a.doctorName) || 0) + 1);
    });

    return Array.from(map.entries()).map(([name, count]) => ({
      name,
      count
    }));
  }, [appointments]);

  const stats = useMemo(() => {
    return {
      total: appointments.length,
      pendientes: appointments.filter((a) => a.status === "pendiente").length,
      confirmadas: appointments.filter((a) => a.status === "confirmada").length,
      canceladas: appointments.filter((a) => a.status === "cancelada").length
    };
  }, [appointments]);

  const renderLoadingBlock = (text: string) => (
    <div className="loading-block">
      <div className="spinner" />
      <p>{text}</p>
    </div>
  );

  const renderDashboard = () => (
    <>
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue-icon">📅</div>
          <div>
            <span className="stat-label">Total de citas</span>
            <h2 className="stat-number">{stats.total}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon yellow-icon">⏰</div>
          <div>
            <span className="stat-label">Pendientes</span>
            <h2 className="stat-number">{stats.pendientes}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green-icon">✔</div>
          <div>
            <span className="stat-label">Confirmadas</span>
            <h2 className="stat-number">{stats.confirmadas}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red-icon">✖</div>
          <div>
            <span className="stat-label">Canceladas</span>
            <h2 className="stat-number">{stats.canceladas}</h2>
          </div>
        </div>
      </section>

      <div className="content-grid dashboard-grid">
        <section className="left-column">
          <div className="panel search-panel">
            <h2>Buscar cita</h2>
            <div className="search-wrapper">
              <span className="search-icon">🔍</span>
              <input
                className="search-input"
                placeholder="Buscar cliente o doctor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="panel">
            <h2>{editingId ? "Editar Cita" : "Crear / Editar Cita"}</h2>

            <form onSubmit={handleSubmit} className="form">
              <input
                name="patientName"
                placeholder="Paciente"
                value={form.patientName}
                onChange={handleChange}
                disabled={isSubmitting}
              />

              <input
                name="doctorName"
                placeholder="Doctor"
                value={form.doctorName}
                onChange={handleChange}
                disabled={isSubmitting}
              />

              <input
                type="date"
                name="appointmentDate"
                value={form.appointmentDate}
                onChange={handleChange}
                disabled={isSubmitting}
              />

              <select
                name="appointmentTime"
                value={form.appointmentTime}
                onChange={handleChange}
                disabled={isSubmitting}
              >
                <option value="">Seleccione una hora</option>
                <option value="08:00">08:00</option>
                <option value="09:00">09:00</option>
                <option value="10:00">10:00</option>
                <option value="11:00">11:00</option>
                <option value="12:00">12:00</option>
                <option value="13:00">13:00</option>
                <option value="14:00">14:00</option>
                <option value="15:00">15:00</option>
                <option value="16:00">16:00</option>
                <option value="17:00">17:00</option>
              </select>

              <input
                name="reason"
                placeholder="Motivo"
                value={form.reason}
                onChange={handleChange}
                disabled={isSubmitting}
              />

              <div className="form-buttons">
                <button type="submit" className="primary-btn" disabled={isSubmitting}>
                  {isSubmitting
                    ? editingId
                      ? "Actualizando..."
                      : "Guardando..."
                    : editingId
                    ? "Actualizar Cita"
                    : "Guardar Cita"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={resetForm}
                    disabled={isSubmitting}
                  >
                    Cancelar edición
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>

        <section className="right-column">
          <div className="panel">
            <div className="cards-header">
              <h2>Últimas Citas</h2>
            </div>

            {isLoading ? (
              renderLoadingBlock("Cargando citas...")
            ) : (
              <div className="table-wrapper">
                <table className="appointments-table">
                  <thead>
                    <tr>
                      <th>Paciente</th>
                      <th>Doctor</th>
                      <th>Fecha</th>
                      <th>Hora</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAppointments.slice(0, 4).map((a) => (
                      <tr key={a.id}>
                        <td>{a.patientName}</td>
                        <td>{a.doctorName}</td>
                        <td>{a.appointmentDate}</td>
                        <td>{a.appointmentTime}</td>
                        <td>
                          <span className={`status-badge ${a.status}`}>
                            {a.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="icon-btn"
                              onClick={() => handleEdit(a)}
                              type="button"
                              title="Editar"
                              disabled={actionLoadingId === a.id}
                            >
                              ✏
                            </button>
                            <button
                              className="icon-btn"
                              onClick={() => handleDelete(a.id)}
                              type="button"
                              title="Eliminar"
                              disabled={actionLoadingId === a.id}
                            >
                              {actionLoadingId === a.id && actionType === "delete" ? "..." : "🗑"}
                            </button>
                            <button
                              className="icon-btn success-btn"
                              onClick={() => updateStatus(a.id, "confirmada")}
                              type="button"
                              title="Confirmar"
                              disabled={actionLoadingId === a.id}
                            >
                              {actionLoadingId === a.id && actionType === "confirm" ? "..." : "✔"}
                            </button>
                            <button
                              className="icon-btn danger-btn"
                              onClick={() => updateStatus(a.id, "cancelada")}
                              type="button"
                              title="Cancelar"
                              disabled={actionLoadingId === a.id}
                            >
                              {actionLoadingId === a.id && actionType === "cancel" ? "..." : "✖"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {filteredAppointments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="empty-state">
                          No hay citas para mostrar
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );

  const renderCitas = () => (
    <section className="section-view">
      <div className="panel search-panel">
        <h2>Todas las Citas</h2>
        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Buscar cliente o doctor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="panel">
        {isLoading ? (
          renderLoadingBlock("Cargando todas las citas...")
        ) : (
          <div className="table-wrapper">
            <table className="appointments-table">
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>Doctor</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filteredAppointments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="empty-state">
                      No hay citas para mostrar
                    </td>
                  </tr>
                )}

                {filteredAppointments.map((a) => (
                  <tr key={a.id}>
                    <td>{a.patientName}</td>
                    <td>{a.doctorName}</td>
                    <td>{a.appointmentDate}</td>
                    <td>{a.appointmentTime}</td>
                    <td>
                      <span className={`status-badge ${a.status}`}>
                        {a.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="icon-btn"
                          onClick={() => handleEdit(a)}
                          type="button"
                          title="Editar"
                          disabled={actionLoadingId === a.id}
                        >
                          ✏
                        </button>

                        <button
                          className="icon-btn"
                          onClick={() => handleDelete(a.id)}
                          type="button"
                          title="Eliminar"
                          disabled={actionLoadingId === a.id}
                        >
                          {actionLoadingId === a.id && actionType === "delete" ? "..." : "🗑"}
                        </button>

                        <button
                          className="icon-btn success-btn"
                          onClick={() => updateStatus(a.id, "confirmada")}
                          type="button"
                          title="Confirmar"
                          disabled={actionLoadingId === a.id}
                        >
                          {actionLoadingId === a.id && actionType === "confirm" ? "..." : "✔"}
                        </button>

                        <button
                          className="icon-btn danger-btn"
                          onClick={() => updateStatus(a.id, "cancelada")}
                          type="button"
                          title="Cancelar"
                          disabled={actionLoadingId === a.id}
                        >
                          {actionLoadingId === a.id && actionType === "cancel" ? "..." : "✖"}
                        </button>

                        <Link to={`/appointment/${a.id}`} className="detail-mini-btn">
                          Ver detalle
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );

  const renderPacientes = () => (
    <section className="section-view">
      <div className="panel">
        <h2>Pacientes registrados</h2>
        {isLoading ? (
          renderLoadingBlock("Cargando pacientes...")
        ) : (
          <div className="simple-list">
            {patientList.map((patient) => (
              <div key={patient.name} className="simple-card">
                <h3>{patient.name}</h3>
                <p>Citas registradas: {patient.count}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );

  const renderDoctores = () => (
    <section className="section-view">
      <div className="panel">
        <h2>Doctores registrados</h2>
        {isLoading ? (
          renderLoadingBlock("Cargando doctores...")
        ) : (
          <div className="simple-list">
            {doctorList.map((doctor) => (
              <div key={doctor.name} className="simple-card">
                <h3>{doctor.name}</h3>
                <p>Citas asignadas: {doctor.count}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );

  return (
    <div className="dashboard-page">
      <header className="page-header">
        <div>
          <h1>
            {activeSection === "dashboard" && "Panel de Control"}
            {activeSection === "citas" && "Citas"}
            {activeSection === "pacientes" && "Pacientes"}
            {activeSection === "doctores" && "Doctores"}
          </h1>
          <p>Gestiona tu sistema de citas de forma rápida y ordenada.</p>
        </div>
      </header>

      {activeSection === "dashboard" && renderDashboard()}
      {activeSection === "citas" && renderCitas()}
      {activeSection === "pacientes" && renderPacientes()}
      {activeSection === "doctores" && renderDoctores()}
    </div>
  );
}

export default Home;