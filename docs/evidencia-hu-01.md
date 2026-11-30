# Evidencia de HU-01 · Sprint 1

Ficha de contexto v0.1 y borrador de HU-01 del commit `0cde991`. Los hallazgos y el prototipo son insumos para la revisión del Equipo 5. [Prompts ejecutados](prompts-hu-01.md) · [Borrador de HU-01](sprint-1.md#hu-01--registrar-una-solicitud-de-soporte)

## Google AI Studio

Se ejecutó el modo **REVISIÓN** en el Playground con las instrucciones de sistema y la ficha v0.1. Gemini devolvió tres hallazgos. Esta síntesis conserva el resultado en el repositorio porque el historial de Drive requiere habilitar acceso.

| Referencia | Hallazgo y propuesta | Cómo verificarlo |
| --- | --- | --- |
| CA-01 y CA-03 | Acordar si una cuenta sin permiso ve el formulario y recibe el aviso al enviar, o si se restringe el acceso al formulario. Definir también el comportamiento sin sesión. | Revisar el comportamiento visible en el prototipo. En el Sprint 2, comprobar en la API el rechazo y la ausencia de un ticket registrado. |
| CA-01 y CA-02 | Hacer explícita la confirmación visible con número y estado. Al enviar, identificar cada campo vacío o con solo espacios junto a ese campo y conservar el texto válido ya ingresado. | Recorrer el caso válido y el de campos vacíos en el prototipo. En el Sprint 2, comprobar persistencia, asociación y unicidad del número. |
| Ficha v0.1 y RF-01 | Validar el canal de soporte, el usuario principal, los campos obligatorios y el estado inicial. Acordar si la consulta posterior requiere otra historia. | Contrastar el borrador con una persona del proceso y registrar la decisión en la ficha y el backlog. |

**Resultado observado** · Una respuesta de revisión de requisitos. Las verificaciones de API y PostgreSQL están previstas para el Sprint 2.

## Google Stitch

Se generó un sistema visual y ocho vistas en el proyecto del Equipo 5, con acceso limitado a las personas invitadas. Las cuatro variantes se pueden inspeccionar en escritorio y móvil. [Proyecto en Stitch](https://stitch.google.com/projects/10975412499487700399)

| Vista | Evidencia en el lienzo |
| --- | --- |
| Nueva solicitud | Formulario con Asunto y Descripción vacíos y botón Enviar solicitud. El inicio quedó sin avisos de validación ni de confirmación. |
| CA-01 | Confirmación con el número ficticio `HD-0001` y el estado `Abierto`. |
| CA-02 | Variante con mensajes de campo requerido y un ejemplo de texto conservado. |
| CA-03 | Variante con aviso de acceso denegado y formulario deshabilitado. |

La revisión inicial detectó avisos de error y éxito en el formulario antes del envío. Stitch aplicó el [ajuste](prompts-hu-01.md#ajuste-después-de-revisar-el-lienzo) a las dos pantallas iniciales. Se verificó el contenido del formulario corregido en escritorio y móvil y la presencia de las seis variantes.

**Alcance en Stitch.** La evidencia corresponde a las ocho pantallas renderizadas. El proyecto del equipo cargó en la revisión del 30 de noviembre de 2026. El enlace directo volvió a devolver HTTP 502, el formulario incrustado no recibió clics ni foco de teclado desde el lienzo y no se pudo confirmar la descarga ZIP. En una comprobación posterior en entorno local (30 de noviembre de 2026), la URL pública solo devuelve la carcasa de inicio de sesión de Google/Stitch sin exportación local disponible en el equipo, por lo que el recorrido interactivo dentro de Stitch sigue bloqueado y requiere una sesión autenticada con acceso al proyecto.

## Verificación del flujo en la aplicación local

El recorrido interactivo se ejecutó el 30 de noviembre de 2026 sobre React, Express y PostgreSQL local con datos ficticios. Al enviar sin descripción se mostró el error junto al campo y el asunto quedó intacto (CA-02). Al completar ambos datos se registró `HD-0005` con estado Abierto (CA-01). La colección de Postman verificó que la cuenta agente recibe `403` al intentar crear un ticket (CA-03). En pantalla móvil de 390 px se observaron ambos campos con etiquetas asociadas, con un ancho del documento de 390 px.

Esta evidencia se incorpora al cierre técnico y al [diseño y evidencias en Word](../Entregables/Sprint-1/03-Diseno-y-evidencias.docx). La participación de una persona del proceso requiere una sesión separada de validación de campo.
