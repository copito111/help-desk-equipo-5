import React from 'react';
import { Sparkles, Check, Info } from 'lucide-react';

const CATEGORIAS = ['hardware', 'software', 'red', 'acceso', 'otro'];

export function CategorySuggestionPanel({
  selectedCategory,
  onSelectCategory,
  onRequestSuggestion,
  onConfirmCategory,
  loadingSuggestion,
  isSavingCategory,
  aiSuggestion,
}) {
  return (
    <div className="category-panel">
      <div className="category-panel-header">
        <label htmlFor="select-categoria" className="form-label" style={{ marginBottom: 0 }}>
          Categoría del ticket
        </label>
        <button
          type="button"
          className="btn-secondary btn-sm btn-with-icon"
          onClick={onRequestSuggestion}
          disabled={loadingSuggestion}
        >
          <Sparkles size={14} aria-hidden="true" />
          <span>{loadingSuggestion ? 'Analizando con IA...' : 'Sugerir categoría con IA'}</span>
        </button>
      </div>

      {aiSuggestion && (
        <div className="ai-suggestion-box" role="region" aria-label="Sugerencia de categoría">
          <div className="ai-suggestion-header">
            <span className="ai-suggestion-title">
              <Sparkles size={15} aria-hidden="true" />
              <span>Propuesta del asistente inteligente</span>
            </span>
            <span className="ai-suggestion-origin">
              {aiSuggestion.origen === 'local'
                ? 'Heurística local'
                : aiSuggestion.origen === 'gemini'
                ? 'Google Gemini'
                : 'Servicio de IA'}
            </span>
          </div>
          <p className="ai-suggestion-body">
            {aiSuggestion.categoria ? (
              <>
                Categoría sugerida: <strong>{aiSuggestion.categoria}</strong>.
                <span className="ai-suggestion-note">
                  No se guarda hasta que presiones el botón Confirmar categoría.
                </span>
              </>
            ) : (
              <span className="ai-suggestion-fallback">
                <Info size={15} aria-hidden="true" />
                <span>
                  {aiSuggestion.detalle ||
                    'No se detectó una categoría concluyente. Por favor elija manualmente.'}
                </span>
              </span>
            )}
          </p>
        </div>
      )}

      <div className="category-actions-row">
        <select
          id="select-categoria"
          className="form-select"
          value={selectedCategory}
          onChange={(e) => onSelectCategory(e.target.value)}
          style={{ maxWidth: '240px' }}
        >
          <option value="">-- Seleccionar categoría --</option>
          {CATEGORIAS.map((cat) => (
            <option key={cat} value={cat}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn-primary btn-sm btn-with-icon"
          onClick={onConfirmCategory}
          disabled={isSavingCategory || !selectedCategory}
        >
          <Check size={14} aria-hidden="true" />
          <span>{isSavingCategory ? 'Guardando...' : 'Confirmar categoría'}</span>
        </button>
      </div>
    </div>
  );
}
