import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Cpu,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Trash2,
  Zap,
  Save,
  RefreshCw,
} from 'lucide-react';
import { aiApi } from './ai.api.js';

const DEFAULT_MODEL_OPTIONS = [
  { id: 'gemini-2.5-flash', displayName: 'Gemini 2.5 Flash (Recomendado gratuito)' },
  { id: 'gemini-2.5-flash-lite', displayName: 'Gemini 2.5 Flash-Lite (Alta cuota gratuita)' },
  { id: 'gemini-2.0-flash', displayName: 'Gemini 2.0 Flash' },
];

export function AiSettingsView({ aiConfig, onConfigUpdated }) {
  const [provider, setProvider] = useState(aiConfig?.provider || 'local');
  const [model, setModel] = useState(aiConfig?.model || 'gemini-2.5-flash');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);

  const [freeTierOnly, setFreeTierOnly] = useState(true);
  const [liveModels, setLiveModels] = useState([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelsFeedback, setModelsFeedback] = useState(null);

  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [statusBanner, setStatusBanner] = useState(null);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    if (aiConfig) {
      setProvider(aiConfig.provider || 'local');
      setModel(aiConfig.model || 'gemini-2.5-flash');
    }
  }, [aiConfig]);

  const fetchLiveModels = async (explicitKey, nextFreeTierOnly = freeTierOnly) => {
    setLoadingModels(true);
    setModelsFeedback(null);
    setFieldErrors((prev) => ({ ...prev, apiKey: undefined }));

    try {
      const data = await aiApi.listModels({
        apiKey: explicitKey || undefined,
        freeTierOnly: nextFreeTierOnly,
      });

      if (data?.ok && Array.isArray(data.models) && data.models.length > 0) {
        setLiveModels(data.models);
        const currentExists = data.models.some((m) => m.id === model);
        if (!currentExists) {
          const preferred =
            data.models.find((m) => m.id.includes('flash-lite')) ||
            data.models.find((m) => m.id.includes('flash')) ||
            data.models[0];
          if (preferred) setModel(preferred.id);
        }
        setModelsFeedback({ type: 'success', text: data.detalle });
      } else {
        setLiveModels([]);
        setModelsFeedback({
          type: 'error',
          text: data?.detalle || 'No se encontraron modelos compatibles.',
        });
      }
    } catch (err) {
      if (err.campos) {
        setFieldErrors(err.campos);
      }
      setModelsFeedback({
        type: 'error',
        text: err.message || 'No fue posible consultar los modelos en Gemini.',
      });
    } finally {
      setLoadingModels(false);
    }
  };

  useEffect(() => {
    if (aiConfig?.hasApiKey) {
      fetchLiveModels(undefined, freeTierOnly);
    } else {
      setLiveModels([]);
      setModelsFeedback(null);
    }
  }, [aiConfig?.hasApiKey, aiConfig?.apiKeyMasked, freeTierOnly]);

  const modelOptions = useMemo(() => {
    const base = liveModels.length > 0 ? liveModels : DEFAULT_MODEL_OPTIONS;
    if (model && !base.some((m) => m.id === model)) {
      return [{ id: model, displayName: `${model} (Actual)` }, ...base];
    }
    return base;
  }, [liveModels, model]);

  const handleSave = async (e) => {
    e.preventDefault();
    setStatusBanner(null);
    setFieldErrors({});
    setIsSaving(true);

    try {
      const payload = {
        provider,
        model,
      };
      if (apiKeyInput.trim()) {
        payload.apiKey = apiKeyInput.trim();
      }

      const data = await aiApi.saveConfig(payload);
      if (data?.config) {
        onConfigUpdated(data.config);
      }
      setApiKeyInput('');
      setShowKey(false);
      setStatusBanner({
        type: 'success',
        text: data?.mensaje || 'Configuración de IA guardada correctamente.',
      });
    } catch (err) {
      if (err.campos) {
        setFieldErrors(err.campos);
      }
      setStatusBanner({
        type: 'error',
        text: err.message || 'No se pudo guardar la configuración.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTestResult(null);
    setStatusBanner(null);
    setFieldErrors({});
    setIsTesting(true);

    try {
      const result = await aiApi.testConnection({
        apiKey: apiKeyInput.trim() || undefined,
        model,
      });
      setTestResult(result);
    } catch (err) {
      if (err.campos) {
        setFieldErrors(err.campos);
      }
      setTestResult({
        ok: false,
        detalle: err.message || 'No fue posible probar la conexión con Gemini.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleClearKey = async () => {
    setIsClearing(true);
    setStatusBanner(null);
    setTestResult(null);
    setModelsFeedback(null);
    try {
      const data = await aiApi.clearKey();
      if (data?.config) {
        onConfigUpdated(data.config);
      }
      setConfirmDelete(false);
      setApiKeyInput('');
      setLiveModels([]);
      setStatusBanner({
        type: 'success',
        text: data?.mensaje || 'API Key eliminada. Se activó el modo local.',
      });
    } catch (err) {
      setStatusBanner({
        type: 'error',
        text: err.message || 'No se pudo eliminar la API Key.',
      });
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="ai-settings-grid">
      <section className="card" data-gsap-reveal aria-labelledby="ai-settings-title">
        <div className="section-header-row">
          <div>
            <h2 id="ai-settings-title" className="card-title">
              Configuración de Gemini IA
            </h2>
            <p className="card-description" style={{ marginBottom: 0 }}>
              Conecta tu API Key de Google Gemini directamente desde esta interfaz para clasificar tickets sin editar código ni archivos <code>.env</code>.
            </p>
          </div>
          <span
            className={`status-pill-badge ${
              aiConfig?.provider === 'gemini' && aiConfig?.hasApiKey ? 'is-gemini' : 'is-local'
            }`}
          >
            {aiConfig?.provider === 'gemini' && aiConfig?.hasApiKey
              ? 'Activo: Google Gemini'
              : 'Activo: Heurística local'}
          </span>
        </div>

        {statusBanner && (
          <div
            className={`alert ${statusBanner.type === 'error' ? 'alert-error' : 'alert-success'}`}
            role={statusBanner.type === 'error' ? 'alert' : 'status'}
            style={{ marginTop: '1rem' }}
          >
            {statusBanner.type === 'error' ? (
              <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
            ) : (
              <CheckCircle2 size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
            )}
            <span>{statusBanner.text}</span>
          </div>
        )}

        {testResult && (
          <div
            className={`alert ${testResult.ok ? 'alert-success' : 'alert-error'}`}
            role={testResult.ok ? 'status' : 'alert'}
            style={{ marginTop: '1rem' }}
          >
            {testResult.ok ? (
              <CheckCircle2 size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
            ) : (
              <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
            )}
            <span>{testResult.detalle}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="form-col" style={{ marginTop: '1.25rem' }} noValidate>
          <div className="form-group">
            <span className="form-label">Proveedor de clasificación</span>
            <div className="provider-selector-grid" role="radiogroup" aria-label="Proveedor de IA">
              <button
                type="button"
                role="radio"
                aria-checked={provider === 'gemini'}
                className={`provider-option-card ${provider === 'gemini' ? 'is-selected' : ''}`}
                onClick={() => setProvider('gemini')}
              >
                <div className="provider-option-head">
                  <Sparkles size={18} aria-hidden="true" />
                  <strong>Google Gemini</strong>
                </div>
                <p>Usa el modelo generativo de Google con tu propia API Key.</p>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={provider === 'local'}
                className={`provider-option-card ${provider === 'local' ? 'is-selected' : ''}`}
                onClick={() => setProvider('local')}
              >
                <div className="provider-option-head">
                  <Cpu size={18} aria-hidden="true" />
                  <strong>Heurística local</strong>
                </div>
                <p>Clasificación determinista sin conexión externa ni consumo de cuota.</p>
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="gemini-api-key" className="form-label">
              API Key de Google Gemini
            </label>
            <div className="input-with-action">
              <input
                id="gemini-api-key"
                type={showKey ? 'text' : 'password'}
                className={`form-input mono-input ${fieldErrors.apiKey ? 'is-invalid' : ''}`}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder={
                  aiConfig?.hasApiKey
                    ? `Clave guardada (${aiConfig.apiKeyMasked}) · escribe una nueva para reemplazarla`
                    : 'AIzaSy...'
                }
                autoComplete="off"
                spellCheck={false}
                disabled={isSaving || isTesting}
                aria-invalid={!!fieldErrors.apiKey}
                aria-describedby={fieldErrors.apiKey ? 'error-gemini-key' : 'hint-gemini-key'}
              />
              <button
                type="button"
                className="input-icon-btn"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Ocultar API Key' : 'Mostrar API Key'}
              >
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {fieldErrors.apiKey ? (
              <span id="error-gemini-key" className="form-error" role="alert">
                {fieldErrors.apiKey}
              </span>
            ) : (
              <span id="hint-gemini-key" className="form-hint">
                {aiConfig?.canStoreApiKey === false
                  ? 'Para guardar una clave desde aquí, configura AI_CONFIG_SECRET en el servidor.'
                  : aiConfig?.storedKeyUnavailable
                  ? 'La clave guardada requiere volver a ingresarse para usar el secreto actual.'
                  : aiConfig?.hasApiKey
                  ? `Clave actual en ${
                      aiConfig.keySource === 'database' ? 'base de datos cifrada' : 'entorno (.env)'
                    }: ${aiConfig.apiKeyMasked}. Déjalo vacío si solo deseas cambiar el modelo.`
                  : 'Obtén una clave en Google AI Studio (aistudio.google.com) y pégala aquí.'}
              </span>
            )}
          </div>

          <div className="form-group">
            <div className="field-meta-row" style={{ marginBottom: '0.15rem' }}>
              <label htmlFor="gemini-model" className="form-label" style={{ marginBottom: 0 }}>
                Modelo de Gemini
              </label>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => fetchLiveModels(apiKeyInput.trim(), freeTierOnly)}
                disabled={loadingModels || isSaving || isTesting}
              >
                <RefreshCw
                  size={13}
                  aria-hidden="true"
                  className={loadingModels ? 'spin-icon' : undefined}
                />
                <span>{loadingModels ? 'Consultando...' : 'Consultar modelos'}</span>
              </button>
            </div>
            <label className="checkbox-filter-row">
              <input
                type="checkbox"
                checked={freeTierOnly}
                onChange={(e) => {
                  const next = e.target.checked;
                  setFreeTierOnly(next);
                  if (apiKeyInput.trim()) {
                    fetchLiveModels(apiKeyInput.trim(), next);
                  }
                }}
                disabled={loadingModels || isSaving || isTesting}
              />
              <span>Solo modelos aptos para API gratuita (Flash, Flash-Lite y Gemma)</span>
            </label>
            <select
              id="gemini-model"
              className={`form-select ${fieldErrors.model ? 'is-invalid' : ''}`}
              value={model}
              onChange={(e) => setModel(e.target.value)}
              disabled={isSaving || isTesting || loadingModels}
            >
              {modelOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.displayName && opt.displayName !== opt.id
                    ? `${opt.displayName} (${opt.id})`
                    : opt.id}
                </option>
              ))}
            </select>
            {fieldErrors.model ? (
              <span className="form-error" role="alert">
                {fieldErrors.model}
              </span>
            ) : modelsFeedback ? (
              <span
                className={modelsFeedback.type === 'error' ? 'form-error' : 'form-hint'}
                role={modelsFeedback.type === 'error' ? 'alert' : 'status'}
              >
                {modelsFeedback.text}
              </span>
            ) : (
              <span className="form-hint">
                Pega tu API Key y pulsa <strong>Consultar modelos</strong> para cargar los modelos habilitados en tu cuenta.
              </span>
            )}
          </div>

          <div className="ai-actions-bar">
            <button
              type="submit"
              className="btn-primary"
              disabled={isSaving || isTesting || isClearing || (Boolean(apiKeyInput.trim()) && aiConfig?.canStoreApiKey === false)}
            >
              <Save size={16} aria-hidden="true" />
              <span>{isSaving ? 'Guardando...' : 'Guardar configuración'}</span>
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={handleTestConnection}
              disabled={isSaving || isTesting || isClearing}
            >
              <Zap size={16} aria-hidden="true" />
              <span>{isTesting ? 'Probando...' : 'Probar conexión'}</span>
            </button>

            {(aiConfig?.keySource === 'database' || aiConfig?.storedKeyUnavailable) && !confirmDelete && (
              <button
                type="button"
                className="btn-ghost-danger"
                onClick={() => setConfirmDelete(true)}
                disabled={isSaving || isTesting || isClearing}
              >
                <Trash2 size={16} aria-hidden="true" />
                <span>Eliminar clave guardada</span>
              </button>
            )}
          </div>

          {confirmDelete && (
            <div className="inline-confirm-box" role="alertdialog" aria-label="Confirmar eliminación de API Key">
              <span>¿Eliminar la API Key almacenada y volver a heurística local?</span>
              <div className="inline-confirm-actions">
                <button
                  type="button"
                  className="btn-danger btn-sm"
                  onClick={handleClearKey}
                  disabled={isClearing}
                >
                  {isClearing ? 'Eliminando...' : 'Sí, eliminar'}
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => setConfirmDelete(false)}
                  disabled={isClearing}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </form>
      </section>

      <aside className="card ai-security-card" data-gsap-reveal aria-label="Seguridad y funcionamiento">
        <div className="security-card-header">
          <ShieldCheck size={20} aria-hidden="true" />
          <h3>Seguridad de tu credencial</h3>
        </div>
        <ul className="security-checklist">
          <li>
            <KeyRound size={15} aria-hidden="true" />
            <span>
              La clave se cifra en servidor con <strong>AES-256-GCM</strong> antes de guardarse en PostgreSQL.
            </span>
          </li>
          <li>
            <ShieldCheck size={15} aria-hidden="true" />
            <span>
              El navegador nunca vuelve a recibir la clave en texto plano ni se almacena en <code>localStorage</code>.
            </span>
          </li>
          <li>
            <Sparkles size={15} aria-hidden="true" />
            <span>
              Al pedir sugerencia en un ticket, la IA solo propone la categoría; el agente siempre confirma manualmente.
            </span>
          </li>
        </ul>
      </aside>
    </div>
  );
}
