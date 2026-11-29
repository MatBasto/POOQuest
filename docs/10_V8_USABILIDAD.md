# POOQuest v8 — refinamiento de usabilidad

Fuente: inspección técnica INS-01 y diez perfiles simulados del documento PRUEBA USABILIDAD. No representan diez estudiantes reales. La validación con estudiantes queda pendiente.

- Java: veredicto educativo en español, consola y comparación de salida, historial separado del intento actual, edición bloqueada durante ejecución y estado reiniciado al modificar código. La API expone stdout y outputMatches sin modificar las condiciones de aprobación, cuotas, permisos ni RPC.
- Misiones: primer paso incorrecto en secuencias, cantidades de selecciones/asignaciones a revisar, modalidad visible y ayudas sin penalización explícitas.
- Territorios y Progreso: estrellas de level_scores, puntuación textual, XP faltante y acceso por levelUnlocked. No se infiere dominio de un porcentaje.
- Bienvenida: corregido desacuerdo de claves v2/v7; preferencia por usuario en Auth user_metadata con respaldo local por cuenta (no interviene en autorización); reapertura desde Cómo jugar.
- Laboratorio Libro: atributos reales en las tarjetas; límite de 12 objetos por simulación. Ayuda general con nombre consistente.

Validar manualmente: código vacío de salida, salida correcta sin POO, solución correcta, repaso sin XP, editar después de ejecutar, secuencia incorrecta y corrección, dos estrellas en mapa/progreso, nivel bloqueado a 420/450 XP, bienvenida tras cerrar sesión y en otro navegador, reapertura, ayuda P00, dos objetos con atributos distintos. No requiere cambios SQL ni nuevos secretos. Las pruebas unitarias no sustituyen esta validación autenticada.
