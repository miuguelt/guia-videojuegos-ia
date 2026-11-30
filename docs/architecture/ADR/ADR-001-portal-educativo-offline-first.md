# ADR-001: Adopción de Portal Educativo Offline-First

- **Fecha:** 2026-11-21
- **Estado:** Aceptado
- **Contexto:**
  El portal formativo debe ejecutarse con total autonomía en cualquier equipo o sala de cómputo institucional, superando restricciones de red, firewalls o la ausencia de entornos de compilación Node.js/Vite.
- **Decisión:**
  Adoptar una arquitectura estática offline-first pura, con recursos locales, sin CDNs remotas y navegable 100% bajo el protocolo file://, de conformidad con la Regla 10.3 del estándar DevBrain v8.10.
- **Consecuencias:**
  - *Positivas:* Acceso instantáneo, cero dependencias frágiles, máxima portabilidad y resiliencia en centros de formación SENA.
  - *Negativas:* Requiere mantener y auditar de forma determinista la integridad de recursos y enlaces mediante pruebas estáticas.
