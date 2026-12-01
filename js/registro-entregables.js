/* Archivo generado por Publish-GuideEvidenceRegistry.ps1. No editar a mano.
 *
 * Fuente única: deliverables.registry.json, en la raíz de esta guía. Esta copia
 * existe solo para que las estaciones de evidencia funcionen cuando la guía se
 * abre con file:// desde un USB, donde fetch está bloqueado. Si editas el JSON,
 * vuelve a ejecutar el script; el validador reporta la deriva.
 */
window.DevBrainRegistroEntregables = {
  "version": "2.5.0",
  "standard": "devbrain.educational-guide",
  "guideId": "guia-videojuegos-ia-2026",
  "status": "active",
  "sourceStatus": "Ruta técnica abierta y autoguiada para desarrolladores web que inician en videojuegos desde cero (sin marco formal institucional SENA). Nota sobre materiales de práctica: todos los escenarios, ejemplos, activos locales y datos de partida incluidos en esta guía se prepararon exclusivamente para aprender y no contienen secretos ni información real.",
  "submission": {
    "packageName": "CENTINELA-DEL-FARO-V1",
    "format": "Repositorio Git local verificable con el proyecto propio del aprendiz construido por micro-hitos en Godot 4, el proyecto de referencia centinela-del-faro/ y el Portafolio de Evidencias exportado en Markdown desde el portal.",
    "where": "Repositorio local de trabajo y flujo de verificación en GitHub Actions.",
    "whatIsGraded": "Comprensión del bucle en tiempo real, elección fundamentada de motor, GDD acotado, coherencia audiovisual, uso gobernado de IA con CRTT+L y V.E.R.A., construcción propia y verificada del juego base por micro-hitos en Godot 4, balanceo jugable, proyección a 3D y plano de publicación y transferencia.",
    "competencyMap": [
      {
        "evidenceType": "conocimiento",
        "artifacts": [
          "H01",
          "H02",
          "H08"
        ],
        "criterion": "Traduce conceptos web/CRUD a bucle en tiempo real, fundamenta la elección entre 8 motores y mapea arquitectura 2D a 3D optimizada.",
        "instrument": "Simuladores 1, 2 y 8 + listas de chequeo V.E.R.A.",
        "learningResult": "RAP-01"
      },
      {
        "evidenceType": "desempeño",
        "artifacts": [
          "H03",
          "H04",
          "H05",
          "H07",
          "H10"
        ],
        "criterion": "Acota un GDD a corte vertical, define arte y audio coherentes, configura entorno con CRTT+L y Git, y depura balanceo y errores de consola.",
        "instrument": "Simuladores 3, 4, 5 y 7 + comprobaciones V.E.R.A.",
        "learningResult": "RAP-02"
      },
      {
        "evidenceType": "producto",
        "artifacts": [
          "H06",
          "H09",
          "H11"
        ],
        "criterion": "Consolida el proyecto ejecutable Centinela del Faro en Godot 4 y completa la lista de publicación y transferencia a otros motores o géneros.",
        "instrument": "Simuladores 6 y 9 + validación estructural de centinela-del-faro/ y Portafolio de Evidencias",
        "learningResult": "RAP-04"
      }
    ]
  },
  "artifacts": [
    {
      "id": "H01",
      "code": "GMV-MOD-01",
      "name": "Hito 1 · Puente Mental CRUD hacia Game Loop y deltaTime",
      "purpose": "Identificar qué ocurre en un bucle de 60 fotogramas por segundo frente a un endpoint HTTP y validar la independencia de la velocidad respecto a la tasa de refresco.",
      "inputs": [
        "Módulo 1 del portal",
        "Simulador 1 (Game Loop y deltaTime)"
      ],
      "instructions": "Compara tu experiencia web con las 4 fases del bucle de juego y comprueba en el Simulador 1 la diferencia entre mover con y sin deltaTime.",
      "example": "Personaje desplazándose a 210 px/s logra exactamente 420 px en 2 segundos tanto a 30 FPS como a 144 FPS cuando multiplica por delta.",
      "fields": [
        {
          "key": "mapa_crud_juego",
          "label": "Equivalencias clave de tu stack web al juego",
          "type": "area"
        }
      ],
      "checklist": [
        "Diferencia entre HTTP y 60 FPS documentada",
        "Simulador 1 validado en 4 estados"
      ],
      "criterion": "Multiplica todo movimiento continuo por delta en lugar de sumar píxeles fijos por cuadro.",
      "instrument": "Simulador 1 + lista V.E.R.A.",
      "evidence": "Notas del puente mental CRUD → Videojuegos",
      "nextStep": "Evaluar los 8 motores en el Módulo 2",
      "evidenceType": "conocimiento",
      "station": {
        "sectionId": "m1-fase-4",
        "order": 1
      },
      "aiAssist": {
        "prompt": "Contexto: Soy desarrollador web con experiencia en APIs REST, SQL y CRUD que empieza desde cero en videojuegos. Rol: Actúa como mentor técnico de arquitectura de videojuegos. Tarea: Explica con una tabla comparativa de 6 filas cómo cambian el estado en memoria, la lectura de teclado, las colisiones y el guardado local frente a una aplicación web clásica. Tono: Claro, cercano y redactado en español de Colombia (es-CO). Límites: No asumas conocimientos previos de matemáticas vectoriales avanzadas ni uses ejemplos en código complejo todavía.",
        "verify": "Confirmar que el asistente explique que el estado vive en memoria durante la partida y que el movimiento usa deltaTime."
      }
    },
    {
      "id": "H02",
      "code": "GMV-MOD-02",
      "name": "Hito 2 · Elección Razonada entre Motores Libres y Privativos",
      "purpose": "Comparar los 8 motores principales del mercado (4 libres y 4 privativos) considerando licencias, hardware disponible y facilidad real de trabajo con IA.",
      "inputs": [
        "Módulo 2 del portal",
        "Matriz de 8 motores",
        "Simulador 2"
      ],
      "instructions": "Analiza las fortalezas y debilidades de cada motor y ejecuta el Selector del Simulador 2 para emitir tu ADR de decisión.",
      "example": "Elección de Godot 4 (MIT, texto plano en .tscn y .gd, liviano) frente a Unreal Engine 5 por tratarse de un primer juego 2D en equipo estándar.",
      "fields": [
        {
          "key": "adr_motor",
          "label": "Justificación de motor elegido y descartes",
          "type": "area"
        }
      ],
      "checklist": [
        "Ventajas y debilidades comparadas",
        "Simulador 2 validado en 4 estados"
      ],
      "criterion": "Justifica licencia, peso técnico y compatibilidad de archivos con asistentes de IA sin elegir motores sobredimensionados.",
      "instrument": "Simulador 2 + matriz comparativa",
      "evidence": "Decisión de motor documentada",
      "nextStep": "Acotar tu idea en el GDD mínimo del Módulo 3",
      "evidenceType": "conocimiento",
      "station": {
        "sectionId": "m2-fase-4",
        "order": 2
      },
      "aiAssist": {
        "prompt": "Contexto: Quiero construir mi primer videojuego 2D guiado por IA en un computador estándar con Windows. Rol: Actúa como director técnico multiplataforma de videojuegos. Tarea: Compara Godot 4, Phaser 3, Unity y GDevelop evaluando costo de licencia, formato de escenas frente a la IA y curva para alguien que viene de desarrollo web. Tono: Objetivo, claro y en español de Colombia (es-CO). Límites: No inventes porcentajes de regalías exactos que cambien según ingresos anuales sin marcar [POR CONFIRMAR].",
        "verify": "Verificar que la comparativa distinga licencias libres (MIT) de términos comerciales y no recomiende Unreal 5 para un 2D sencillo."
      }
    },
    {
      "id": "H03",
      "code": "GMV-MOD-03",
      "name": "Hito 3 · GDD de 1 Página y Corte Vertical Acotado",
      "purpose": "Definir reglas concretas de jugabilidad, condiciones de victoria y derrota y alcance realista antes de generar la primera escena o script.",
      "inputs": [
        "Módulo 3 del portal",
        "Simulador 3 (Auditor de GDD)"
      ],
      "instructions": "Redacta el GDD mínimo de tu proyecto o de la adaptación de Centinela del Faro y valida en el Simulador 3 que no sufra desbordamiento de alcance.",
      "example": "Bucle central: mover a la guardiana, recoger 3 a 5 cristales esquivando drones y alcanzar la baliza con 3 vidas máximo en 2 zonas.",
      "fields": [
        {
          "key": "gdd_minimo",
          "label": "Ficha GDD de 1 página validada",
          "type": "area"
        }
      ],
      "checklist": [
        "Bucle central y fin de partida definidos",
        "Simulador 3 aprobado sin exceso de alcance"
      ],
      "criterion": "Evita prometer mundos abiertos o multijugador masivo en el primer corte vertical jugable.",
      "instrument": "Simulador 3 + lista V.E.R.A.",
      "evidence": "Ficha GDD de 1 página",
      "nextStep": "Definir estilo visual y audio en el Módulo 4",
      "evidenceType": "desempeño",
      "station": {
        "sectionId": "m3-fase-4",
        "order": 3
      },
      "aiAssist": {
        "prompt": "Contexto: Tengo una idea de juego inspirada en aventuras de acción 2D vista superior y necesito aterrizarla antes de abrir Godot 4. Rol: Actúa como diseñador de videojuegos especialista en prototipos rápidos. Tarea: Convierte esta mecánica en un GDD de máximo una página con bucle central de 30 segundos, objetivo de victoria, condición de derrota y lista de 5 micro-hitos. Tono: Concreto y en español de Colombia (es-CO). Límites: Rechaza cualquier mecánica multijugador en red o más de 2 niveles para esta primera versión.",
        "verify": "Confirmar que exista una condición clara de victoria, una de derrota y un corte vertical completable en pocos días."
      }
    },
    {
      "id": "H04",
      "code": "GMV-MOD-04",
      "name": "Hito 4 · Guía de Estilo Audiovisual Híbrida y Licencias",
      "purpose": "Establecer una paleta unificada, cuadrícula coherente de sprites, fuentes de audio libre y verificación de licencias sin mezcla inconsistente de estilos.",
      "inputs": [
        "Módulo 4 del portal",
        "Simulador 4 (Coherencia de Activos)"
      ],
      "instructions": "Documenta la combinación de activos propios/IA y bibliotecas CC0 (Kenney, Freesound) y audítala en el Simulador 4.",
      "example": "Sprites 32x32 en estilo plano costero Verde Salvia, baldosas 48x48 y efectos WAV mono a 22050 Hz con origen propio o CC0.",
      "fields": [
        {
          "key": "guia_arte_audio",
          "label": "Especificación de arte, UI y audio",
          "type": "area"
        }
      ],
      "checklist": [
        "Cuadrícula y paleta unificadas",
        "Licencias verificadas sin material con derechos restringidos"
      ],
      "criterion": "Mantiene un único estilo visual, dimensiones consistentes y licencias legales documentadas.",
      "instrument": "Simulador 4 + inventario de activos",
      "evidence": "Ficha de dirección audiovisual y licencias",
      "nextStep": "Configurar Godot 4, Git y PROJECT_CONTEXT.md en el Módulo 5",
      "evidenceType": "desempeño",
      "station": {
        "sectionId": "m4-fase-4",
        "order": 4
      },
      "aiAssist": {
        "prompt": "Contexto: Estoy preparando los gráficos 2D y efectos de sonido de Centinela del Faro en Godot 4 sin saber dibujar ni componer música. Rol: Actúa como director de arte y audio para juegos independientes. Tarea: Entrega una especificación de paleta de 5 colores hexadecimales, tamaños estándar en píxeles para personaje/enemigos/baldosas y una guía para generar o buscar 3 efectos WAV consistentes. Tono: Didáctico y en español de Colombia (es-CO). Límites: Prohíbe mezclar pixel art con render 3D realista y exige registrar la licencia de cada recurso.",
        "verify": "Comprobar que todas las resoluciones compartan escala coherente y las fuentes citadas permitan uso libre."
      }
    },
    {
      "id": "H05",
      "code": "GMV-MOD-05",
      "name": "Hito 5 · Entorno Godot 4, Puntos de Guardado Git y CRTT+L",
      "purpose": "Estructurar el proyecto con control de versiones Git, contexto estable para la IA (PROJECT_CONTEXT.md) e instrucciones redactadas con CRTT+L.",
      "inputs": [
        "Módulo 5 del portal",
        "centinela-del-faro/PROJECT_CONTEXT.md",
        "Simulador 5"
      ],
      "instructions": "Prepara tu carpeta con .gitignore para Godot 4, haz tu commit base y valida un prompt CRTT+L completo en el Simulador 5.",
      "example": "Prompt que especifica Godot 4.7, archivo destino res://scripts/jugador.gd y prohibición de sintaxis de Godot 3 como KinematicBody2D.",
      "fields": [
        {
          "key": "prompt_crttl_entorno",
          "label": "Prompt CRTT+L validado y commit base",
          "type": "area"
        }
      ],
      "checklist": [
        ".gitignore excluye .godot/",
        "Simulador 5 aprueba los 5 pilares CRTT+L en orden"
      ],
      "criterion": "Cada instrucción a la IA respeta Contexto, Rol, Tarea, Tono y Límites e incluye versión exacta de Godot 4.",
      "instrument": "Simulador 5 + git log",
      "evidence": "Repositorio base con PROJECT_CONTEXT.md y prompt validado",
      "nextStep": "Construir las escenas y sistemas de Centinela del Faro en el Módulo 6",
      "evidenceType": "desempeño",
      "station": {
        "sectionId": "m5-fase-4",
        "order": 5
      },
      "aiAssist": {
        "prompt": "Contexto: Acabo de crear el proyecto Centinela del Faro en Godot 4.7 usando el renderizador GL Compatibility en Windows. Rol: Actúa como ingeniero líder de herramientas en Godot 4. Tarea: Redacta el contenido completo de PROJECT_CONTEXT.md con reglas de arquitectura modular, tipado estático en GDScript 4 y manejo de señales. Tono: Preciso y en español de Colombia (es-CO). Límites: Prohíbe APIs obsoletas de Godot 3 como export var, onready var o KinematicBody2D y no incluyas claves ni rutas personales.",
        "verify": "Aplicar V.E.R.A. comprobando que PROJECT_CONTEXT.md prohíba sintaxis Godot 3 y declare los nombres reales de carpetas."
      }
    },
    {
      "id": "H06",
      "code": "GMV-MOD-06",
      "name": "Hito 6 · Juego base construido por micro-hitos verificados",
      "purpose": "Construir en el proyecto propio del aprendiz, y no solo inspeccionar en el de referencia, el jugador con colisiones, el escenario con muros, los recolectables por señal, un enemigo con máquina de estados, el HUD con pausa, la baliza condicional y el guardado en JSON, comprobando cada hito antes de pasar al siguiente.",
      "inputs": [
        "Módulo 6 del portal, Fase 3 completa (Hito 0 al Hito 8)",
        "Carpeta plantilla-juego-propio/ o un proyecto propio con el Hito 0 resuelto",
        "Carpeta centinela-del-faro/ únicamente como solución de referencia",
        "Suite centinela-del-faro/tests/test_jugabilidad.gd (npm run test:godot)",
        "Simulador 6"
      ],
      "instructions": "Construye los hitos 0 a 8 en tu propia carpeta, con la carpeta de referencia cerrada mientras intentas cada uno. Después de cada hito, ejecuta la comprobación que indica el módulo con F6 o F5, confirma el comportamiento esperado y guarda un commit nombrando el hito. Abre la referencia solo para comparar cuando algo no coincida. Al cerrar, ejecuta npm run test:godot y valida tu esquema de guardado en el Simulador 6.",
      "example": "Proyecto propio en D:\\juegos\\centinela-mio que corre con F5 desde el menú hasta terminar la Zona 2 sin errores en el panel Salida, con 9 commits (hito 0 a hito 8), tres capturas del juego propio y la salida GODOT_TESTS_PASSED de la suite de referencia.",
      "fields": [
        {
          "key": "ruta_proyecto_propio",
          "label": "Ruta de tu carpeta de proyecto y nombre de la escena principal que fijaste",
          "type": "text"
        },
        {
          "key": "resultado_pruebas",
          "label": "Resultado de npm run test:godot y qué comprobó (o el error exacto si falló)",
          "type": "text"
        },
        {
          "key": "capturas_propias",
          "label": "Las tres capturas de tu juego: Zona 1 en marcha, HUD con el objetivo completo y baliza desbloqueada",
          "type": "area"
        },
        {
          "key": "registro_hitos_godot",
          "label": "Un commit por hito, y qué hito te costó más y por qué",
          "type": "area"
        }
      ],
      "checklist": [
        "El proyecto propio abre en Godot 4.7 y corre con F5 del menú al fin de la Zona 2 sin errores en rojo",
        "Existen las tres capturas del juego propio (Zona 1 en marcha, HUD completo y baliza desbloqueada)",
        "npm run test:godot se ejecutó y el aprendiz puede explicar qué verifica cada grupo de aserciones",
        "El historial de Git muestra un commit por hito, del Hito 0 al Hito 8",
        "El Simulador 6 valida el esquema de guardado en los 4 estados (válido, inválido, vacío y reinicio)"
      ],
      "criterion": "El juego propio se juega de principio a fin: el jugador se detiene en los muros, cada recolectable descuenta una sola vez mediante señal, el enemigo persigue más despacio que el jugador y regresa a su ruta, la pausa deja los botones operativos, la baliza solo se desbloquea al completar el objetivo y un save.json corrupto no cierra el juego. Todas las rutas res:// apuntan a archivos que existen.",
      "instrument": "Ejecución en Godot 4 del proyecto propio + npm run test:godot sobre el proyecto de referencia + Simulador 6",
      "evidence": "Proyecto propio jugable construido por micro-hitos, con un commit por hito",
      "nextStep": "Calibrar balanceo y depurar con IA en el Módulo 7, sobre el juego propio",
      "evidenceType": "producto",
      "station": {
        "sectionId": "m6-fase-4",
        "order": 6
      },
      "aiAssist": {
        "prompt": "Contexto: Trabajo en Centinela del Faro en Godot 4.7 con el autoload res://scripts/autoload/estado_juego.gd ya creado. Rol: Actúa como programador experto en GDScript 4 y persistencia local. Tarea: Escribe las funciones guardar_partida() y cargar_partida() usando FileAccess y JSON en user://save.json con valores por defecto seguros si el archivo está corrupto. Tono: Limpio, comentado y en español de Colombia (es-CO). Límites: No uses la clase File de Godot 3 ni cierres el juego si falta el archivo.",
        "verify": "Verificar uso de FileAccess.open y validación explícita de diccionario antes de asignar vida o nivel."
      }
    },
    {
      "id": "H07",
      "code": "GMV-MOD-07",
      "name": "Hito 7 · Game Feel, Balanceo Jugable y Depuración con IA",
      "purpose": "Aplicar mejoras de sensación de juego, probar escenarios de borde y corregir fallos leyendo la consola de Godot junto a la IA.",
      "inputs": [
        "Módulo 7 del portal",
        "Simulador 7 (Balanceo y Depuración)"
      ],
      "instructions": "Ajusta velocidades y ventana de invulnerabilidad y diagnostica un fallo real de consola en el Simulador 7.",
      "example": "Jugador a 210 px/s frente a dron en persecución a 135 px/s con 1.1 s de invulnerabilidad para evitar muertes instantáneas injustas.",
      "fields": [
        {
          "key": "bitacora_playtesting",
          "label": "Ajustes de balanceo y fallo diagnosticado",
          "type": "area"
        }
      ],
      "checklist": [
        "Velocidad del jugador supera al dron",
        "Simulador 7 diagnostica error sin parches ciegos"
      ],
      "criterion": "Las reglas numéricas garantizan jugabilidad justa y cada error de consola se corrige desde su causa raíz.",
      "instrument": "Simulador 7 + lista V.E.R.A.",
      "evidence": "Bitácora de balanceo y depuración",
      "nextStep": "Planear la evolución hacia 3D en el Módulo 8",
      "evidenceType": "desempeño",
      "station": {
        "sectionId": "m7-fase-4",
        "order": 7
      },
      "aiAssist": {
        "prompt": "Contexto: Al ejecutar zona_muelle.tscn en Godot 4.7 aparece el error 'Invalid call. Nonexistent function move_and_slide in base Node2D' en jugador.gd. Rol: Actúa como ingeniero de depuración en Godot 4. Tarea: Explica la causa exacta del error en la jerarquía de nodos, indica qué tipo de nodo debe heredar el script y entrega un parche mínimo verificado. Tono: Didáctico y en español de Colombia (es-CO). Límites: No reescribas otros archivos del proyecto ni uses sintaxis obsoleta de Godot 3.",
        "verify": "Confirmar que el nodo raíz de jugador.tscn sea CharacterBody2D y el script extienda CharacterBody2D."
      }
    },
    {
      "id": "H08",
      "code": "GMV-MOD-08",
      "name": "Hito 8 · Proyección Medida del Proyecto Base de 2D a 3D",
      "purpose": "Traducir las mecánicas de Centinela del Faro a un escenario tridimensional con movimiento relativo a la cámara, modelos .glb y un presupuesto de fotograma medido en el editor, dejando constancia del origen y la licencia de cada activo 3D.",
      "inputs": [
        "Módulo 8 del portal",
        "Simulador 8 (presupuesto de fotograma y transición 2D → 3D)",
        "Escena prototipo_3d.tscn del repositorio",
        "Monitores de rendimiento del editor de Godot 4"
      ],
      "instructions": "Ejecuta el prototipo 3D, gira la cámara para comprobar que avanzar lleva hacia donde ella apunta y anota del editor tres cifras: triángulos dibujados, llamadas de dibujo y tiempo de fotograma en milisegundos. Valida esas cifras contra tu plataforma objetivo en el Simulador 8 y registra el origen y la licencia de cada malla, textura o animación que uses.",
      "example": "Objetivo portátil sin tarjeta dedicada. Medido en el editor: 38k triángulos, 280 llamadas de dibujo y 7,4 ms por fotograma con una luz con sombra (con dos subía a 11,9 ms). Nodos: CharacterBody3D + SpringArm3D + Camera3D con movimiento relativo a la cámara. Activos: faro propio en Blender y roca de Kenney (CC0, consultada el 30/11/2026).",
      "fields": [
        {
          "key": "plano_salto_3d",
          "label": "Equivalencias 2D → 3D y plataforma objetivo",
          "type": "area"
        },
        {
          "key": "presupuesto_medido_3d",
          "label": "Cifras medidas en el editor: triángulos, llamadas de dibujo y ms por fotograma",
          "type": "area"
        },
        {
          "key": "origen_licencia_activos_3d",
          "label": "Origen, licencia y fecha de consulta de cada activo 3D",
          "type": "area"
        }
      ],
      "checklist": [
        "Usa formato abierto .glb y el movimiento es relativo a la cámara",
        "Las tres cifras del fotograma se midieron en el editor, no se estimaron",
        "Cada activo 3D declara origen, licencia y fecha de consulta"
      ],
      "criterion": "Selecciona formatos estándar abiertos (.glb), calcula el movimiento respecto a la cámara, sustenta el presupuesto gráfico con cifras medidas para su plataforma objetivo y documenta la licencia de uso de cada activo, incluidos los generados con IA.",
      "instrument": "Simulador 8 + monitores de rendimiento de Godot 4 + lista V.E.R.A.",
      "evidence": "Plano medido de transición 2D a 3D con registro de licencias",
      "nextStep": "Preparar exportación y transferencia multimotor en el Módulo 9",
      "evidenceType": "desempeño",
      "station": {
        "sectionId": "m8-fase-4",
        "order": 8
      },
      "aiAssist": {
        "prompt": "Contexto: Quiero adaptar la escena del jugador de Centinela del Faro de 2D a una vista en tercera persona 3D en Godot 4.7, con un modelo exportado desde Blender. Rol: Actúa como arquitecto de videojuegos 3D en Godot 4. Tarea: Lista los nodos equivalentes para cuerpo, colisión, malla, cámara suavizada, animación e iluminación básica, explica cómo calcular el movimiento respecto a la orientación de la cámara e indica la configuración de exportación recomendada en Blender. Tono: Claro y en español de Colombia (es-CO). Límites: Usa formato .glb (glTF 2.0), no propongas más de dos luces dinámicas con sombra para un portátil sin tarjeta gráfica dedicada y advierte que cada luz con sombra agrega un pase de render completo.",
        "verify": "Comprobar que la lista cite CharacterBody3D, CollisionShape3D, SpringArm3D, Camera3D, AnimationTree y exportación glTF 2.0 (.glb), y que el movimiento se calcule a partir de la base de la cámara aplanada sobre el plano del suelo."
      }
    },
    {
      "id": "H09",
      "code": "GMV-MOD-09",
      "name": "Hito 9 · Publicación Verificada y Transferencia Multimotor",
      "purpose": "Exportar el juego listo para Windows o navegador (itch.io) y traducir el molde de Centinela del Faro a Unity, Unreal, Phaser o nuevos géneros.",
      "inputs": [
        "Módulo 9 del portal",
        "Simulador 9 (Publicación y Transferencia)"
      ],
      "instructions": "Completa la lista de salida a producción, genera tu prompt de migración en el Simulador 9 y descarga tu Portafolio de Evidencias consolidado.",
      "example": "Export HTML5/Windows probada en carpeta limpia + prompt de adaptación a plataformas 2D en Godot 4 o C# en Unity.",
      "fields": [
        {
          "key": "plan_publicacion_transferencia",
          "label": "Plan de publicación y próximo juego propio",
          "type": "area"
        }
      ],
      "checklist": [
        "Lista previa de publicación verificada",
        "Portafolio de Evidencias consolidado y descargado"
      ],
      "criterion": "Verifica empaquetado sin rutas rotas ni secretos y define con claridad cómo reutilizar la arquitectura en su siguiente videojuego.",
      "instrument": "Simulador 9 + Portafolio de Evidencias en Markdown",
      "evidence": "Portafolio de Evidencias completo y plano del siguiente juego",
      "nextStep": "Crear tu propio juego desde cero aplicando el mismo método en tu motor elegido",
      "evidenceType": "producto",
      "station": {
        "sectionId": "m9-fase-4",
        "order": 9
      },
      "aiAssist": {
        "prompt": "Contexto: Ya completé Centinela del Faro en Godot 4 y quiero adaptar su arquitectura base hacia un juego de plataformas 2D (o hacia Unity C#) manteniendo guardado JSON, HUD y audio. Rol: Actúa como arquitecto senior de videojuegos multiplataforma. Tarea: Entrega el mapa de equivalencias de archivos, los cambios físicos principales (gravedad y salto o MonoBehaviour) y los primeros 3 micro-hitos en orden. Tono: Directo y en español de Colombia (es-CO). Límites: No generes todo el juego de golpe; entrega pasos verificables uno a uno.",
        "verify": "Revisar que el plan conserve separación entre jugador, estado global, UI, audio y guardado local."
      }
    },
    {
      "id": "H10",
      "code": "GMV-MOD-10",
      "name": "Hito 10 · Arquitectura Multijugador Servidor-Autoritativa",
      "purpose": "Diseñar sincronización en red en Godot 4 protegiendo vidas y cristales mediante autoridad en el servidor y llamadas @rpc validadas.",
      "inputs": [
        "Módulo 10 del portal",
        "Simulador 10 (Topología de Red)"
      ],
      "instructions": "Configura autoridad de servidor, cantidad de jugadores y tasa de sincronización (Hz) en el Simulador 10.",
      "example": "Anfitrión con ENetMultiplayerPeer, MultiplayerSynchronizer a 20 Hz y validación multiplayer.is_server() antes de sumar cristales.",
      "fields": [
        {
          "key": "arquitectura_multijugador",
          "label": "Reglas de autoridad y sincronización en red",
          "type": "area"
        }
      ],
      "checklist": [
        "Autoridad crítica asignada al servidor",
        "Llamadas @rpc validadas y tasa de envío acotada (10–30 Hz)"
      ],
      "criterion": "Evita que el cliente decida puntajes o vidas y controla la frecuencia de paquetes.",
      "instrument": "Simulador 10 + lista V.E.R.A.",
      "evidence": "Diseño de topología multijugador en red",
      "nextStep": "Implementar navegación inteligente y percepción de enemigos en el Módulo 11",
      "evidenceType": "desempeño",
      "station": {
        "sectionId": "m10-fase-4",
        "order": 10
      },
      "aiAssist": {
        "prompt": "Contexto: Quiero agregar cooperativo local/LAN para 2 jugadores a Centinela del Faro en Godot 4.7. Rol: Actúa como ingeniero de redes en Godot 4. Tarea: Diseña lobby.tscn con ENetMultiplayerPeer, MultiplayerSpawner y MultiplayerSynchronizer a 20 Hz validando cristales en el servidor. Tono: Claro y en español de Colombia (es-CO). Límites: Usa sintaxis oficial de Godot 4 y no modifiques el guardado local.",
        "verify": "Confirmar uso de ENetMultiplayerPeer, @rpc de Godot 4 y multiplayer.is_server()."
      }
    },
    {
      "id": "H11",
      "code": "GMV-MOD-11",
      "name": "Hito 11 · IA Táctica de Enemigos con A* y RayCast2D",
      "purpose": "Mejorar el comportamiento de enemigos para rodear obstáculos reales y percibir al jugador sin atravesar muros ni atacar sin aviso.",
      "inputs": [
        "Módulo 11 del portal",
        "Simulador 11 (IA Táctica)"
      ],
      "instructions": "Calibra navegación NavigationAgent2D, alcance visual, pausa de alerta y verificación con RayCast2D en el Simulador 11.",
      "example": "Dron con NavigationAgent2D recalculando cada 0,2 s, RayCast2D de 210 px y estado ALERTA de 0,5 s antes de perseguir.",
      "fields": [
        {
          "key": "diseno_ia_enemigos",
          "label": "Configuración de navegación A*, sensores y estados",
          "type": "area"
        }
      ],
      "checklist": [
        "Usa NavigationAgent2D sobre NavigationRegion2D",
        "Verifica línea de visión con RayCast2D y conserva pausa de alerta"
      ],
      "criterion": "El enemigo rodea columnas sin atascarse, respeta paredes en su visión y ofrece margen justo de reacción.",
      "instrument": "Simulador 11 + lista V.E.R.A.",
      "evidence": "Especificación de IA táctica para enemigos",
      "nextStep": "Publicar el juego final y descargar el Portafolio de Evidencias consolidado",
      "evidenceType": "producto",
      "station": {
        "sectionId": "m11-fase-4",
        "order": 11
      },
      "aiAssist": {
        "prompt": "Contexto: Quiero mejorar dron_patrulla.gd en Centinela del Faro (Godot 4.7) para que rodee obstáculos y no vea detrás de los muros. Rol: Actúa como especialista en IA de videojuegos en Godot 4. Tarea: Agrega NavigationAgent2D, RayCast2D y una máquina de 5 estados (PATRULLA, ALERTA, PERSECUCION, BUSQUEDA, RETORNO) con pausa de aviso de 0.5 s. Tono: Modular y en español de Colombia (es-CO). Límites: Usa nodos de Godot 4.7 y mantén intacta la señal jugador_tocado.",
        "verify": "Comprobar uso de NavigationAgent2D, RayCast2D y actualización por Timer sin saturar el frame."
      }
    }
  ]
};
