import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { FormSubmission, SubmissionStatus } from "@app/shared";
import { ApiError } from "../api/client";
import {
  deleteSubmission,
  listSubmissions,
  markSubmissionCompleted,
} from "../api/submissions";

const STATUS_LABELS: Record<SubmissionStatus, string> = {
  in_progress: "En progreso",
  completed: "Completado",
};

const SEARCH_DEBOUNCE_MS = 300;

export function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const loadSubmissions = useCallback(async (query?: string) => {
    setError("");
    const data = await listSubmissions(query);
    return data.submissions;
  }, []);

  useEffect(() => {
    let cancelled = false;

    const timeout = setTimeout(async () => {
      const query = searchInput.trim();
      setAppliedSearch(query);
      setSearching(true);
      try {
        const results = await loadSubmissions(query || undefined);
        if (!cancelled) {
          setSubmissions(results);
        }
      } catch {
        if (!cancelled) {
          setError("No se pudieron cargar los envíos");
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
          setLoading(false);
        }
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [searchInput, loadSubmissions]);

  async function handleComplete(id: string) {
    setActionId(id);
    setError("");
    try {
      const { submission } = await markSubmissionCompleted(id);
      setSubmissions((prev) =>
        prev.map((s) => (s.id === id ? submission : s))
      );
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Error al completar el envío"
      );
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(id: string) {
    if (
      !window.confirm(
        "¿Eliminar este envío? Esta acción no se puede deshacer."
      )
    ) {
      return;
    }
    setActionId(id);
    setError("");
    try {
      await deleteSubmission(id);
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Error al eliminar el envío"
      );
    } finally {
      setActionId(null);
    }
  }

  const showEmpty =
    !loading &&
    !error &&
    submissions.length === 0 &&
    !appliedSearch;

  const showNoResults =
    !loading &&
    !error &&
    submissions.length === 0 &&
    appliedSearch.length > 0;

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          maxWidth: 1000,
          width: "100%",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <h1 className="page-title" style={{ marginBottom: 0 }}>
          Envíos del tenant
        </h1>
        <Link to="/form">
          <button type="button">Nuevo envío</button>
        </Link>
      </div>

      <div
        className="search-bar"
        style={{ maxWidth: 1000, width: "100%", marginBottom: "1.5rem" }}
      >
        <input
          type="search"
          placeholder="Buscar por ID, nombre o apellidos…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Buscar envíos"
          aria-busy={searching}
        />
        {searching && (
          <span
            style={{ alignSelf: "center", color: "var(--text-muted)", fontSize: "0.875rem" }}
            aria-live="polite"
          >
            Buscando…
          </span>
        )}
      </div>

      {loading && <p>Cargando envíos...</p>}
      {error && <p className="error-message">{error}</p>}

      {showEmpty && (
        <p style={{ color: "var(--text-muted)" }}>
          No hay envíos todavía.{" "}
          <Link to="/form">Crear el primero</Link>
        </p>
      )}

      {showNoResults && (
        <p style={{ color: "var(--text-muted)" }}>
          No hay resultados para «{appliedSearch}».
        </p>
      )}

      {!loading && submissions.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Apellidos</th>
                <th>Lugar</th>
                <th>Intervención</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => {
                const isBusy = actionId === s.id;
                const isCompleted = s.status === "completed";

                return (
                  <tr key={s.id}>
                    <td>
                      <code className="submission-id">{s.referenceId}</code>
                    </td>
                    <td>{s.nombre}</td>
                    <td>{s.apellidos}</td>
                    <td>{s.lugar}</td>
                    <td>{s.interventionOption?.label ?? "—"}</td>
                    <td>
                      <span className={`status-badge ${s.status}`}>
                        {STATUS_LABELS[s.status]}
                      </span>
                    </td>
                    <td>{new Date(s.createdAt).toLocaleString("es-ES")}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          disabled={isBusy || isCompleted}
                          onClick={() => handleComplete(s.id)}
                        >
                          Completar
                        </button>
                        <button
                          type="button"
                          className="danger"
                          disabled={isBusy}
                          onClick={() => handleDelete(s.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
