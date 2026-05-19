import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { InterventionOption } from "@app/shared";
import { ApiError } from "../api/client";
import {
  createSubmission,
  getInterventionOptions,
  updateSubmissionStep1,
  updateSubmissionStep2,
} from "../api/submissions";

export function FormPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submissionId, setSubmissionId] = useState<string | null>(null);

  const [nombre, setNombre] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [lugar, setLugar] = useState("");

  const [options, setOptions] = useState<InterventionOption[]>([]);
  const [selectedOption, setSelectedOption] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (step === 2) {
      getInterventionOptions()
        .then((data) => setOptions(data.options))
        .catch(() => setError("No se pudieron cargar las opciones"));
    }
  }, [step]);

  async function handleStep1(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (submissionId) {
        await updateSubmissionStep1(submissionId, {
          nombre,
          apellidos,
          lugar,
        });
      } else {
        const { submission } = await createSubmission({
          nombre,
          apellidos,
          lugar,
        });
        setSubmissionId(submission.id);
      }
      setStep(2);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Error al guardar el paso 1"
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleStep2(e: FormEvent) {
    e.preventDefault();
    if (!submissionId) return;
    setError("");
    setLoading(true);
    try {
      await updateSubmissionStep2(submissionId, {
        interventionOptionId: selectedOption,
      });
      navigate("/submissions");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Error al guardar el paso 2"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
  <>
      <h1 className="page-title">Registrar nueva incidencia</h1>
      <div className="card">
        <div className="step-indicator">
          <div className={`step ${step >= 1 ? "active" : ""} ${step > 1 ? "completed" : ""}`} />
          <div className={`step ${step >= 2 ? "active" : ""}`} />
        </div>

        {step === 1 && (
          <form onSubmit={handleStep1}>
            <h2 style={{ marginBottom: "1rem", fontSize: "1.125rem" }}>
              Paso 1: Datos personales
            </h2>
            <div className="form-group">
              <label htmlFor="nombre">Nombre</label>
              <input
                id="nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="apellidos">Apellidos</label>
              <input
                id="apellidos"
                value={apellidos}
                onChange={(e) => setApellidos(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="lugar">Lugar</label>
              <input
                id="lugar"
                value={lugar}
                onChange={(e) => setLugar(e.target.value)}
                required
              />
            </div>
            {error && <p className="error-message">{error}</p>}
            <div className="form-actions">
              <button type="submit" disabled={loading}>
                {loading ? "Guardando..." : "Siguiente"}
              </button>
            </div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleStep2}>
            <h2 style={{ marginBottom: "1rem", fontSize: "1.125rem" }}>
              Paso 2: Tipo de intervención
            </h2>
            <div className="form-group">
              <label htmlFor="intervention">Selecciona una opción</label>
              <select
                id="intervention"
                value={selectedOption}
                onChange={(e) => setSelectedOption(e.target.value)}
                required
              >
                <option value="">— Seleccionar —</option>
                {options.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            {error && <p className="error-message">{error}</p>}
            <div className="form-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setStep(1)}
                disabled={loading}
              >
                Anterior
              </button>
              <button type="submit" disabled={loading || !selectedOption}>
                {loading ? "Guardando..." : "Guardar y continuar"}
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
