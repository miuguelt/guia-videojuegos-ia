(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.GuideCatalog = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  const MODULES = [
    {
      id: 1,
      slug: "del-crud-al-gameloop",
      file: "modulo-1-del-crud-al-gameloop.html",
      shortTitle: "1. CRUD al Game Loop",
      title: "Del CRUD al Game Loop: cómo funciona un videojuego por dentro",
      hours: 2,
      evidenceId: "H01",
      summary: "Cambio de paradigma de petición HTTP y SQL hacia bucle de 60 FPS, deltaTime, física y estado en memoria."
    },
    {
      id: 2,
      slug: "motores-mercado",
      file: "modulo-2-motores-mercado.html",
      shortTitle: "2. 8 Motores del Mercado",
      title: "Motores libres y privativos en la era de la IA",
      hours: 2,
      evidenceId: "H02",
      summary: "Ventajas, debilidades, licencias, requisitos de equipo y compatibilidad con IA de 8 motores reales."
    },
    {
      id: 3,
      slug: "gdd-vertical-slice",
      file: "modulo-3-gdd-vertical-slice.html",
      shortTitle: "3. GDD y Vertical Slice",
      title: "Diseño mínimo (GDD de 1 página) y corte vertical jugable",
      hours: 2,
      evidenceId: "H03",
      summary: "Definir bucle central, cámara, victoria/derrota y alcance acotado antes de pedir código a la IA."
    },
    {
      id: 4,
      slug: "arte-ui-audio",
      file: "modulo-4-arte-ui-audio.html",
      shortTitle: "4. Arte, UI y Audio",
      title: "Gráficos, interfaz (HUD) y audio sin saber dibujar ni componer",
      hours: 3,
      evidenceId: "H04",
      summary: "Estrategia híbrida con IA y bancos libres (CC0) evitando el efecto Frankenstein y riesgos de licencia."
    },
    {
      id: 5,
      slug: "entorno-ia-git",
      file: "modulo-5-entorno-ia-git.html",
      shortTitle: "5. Godot 4, Git e IA",
      title: "Entorno Godot 4, Git como puntos de guardado, CRTT+L y V.E.R.A.",
      hours: 3,
      evidenceId: "H05",
      summary: "Instalación, PROJECT_CONTEXT.md y flujo en dos carriles (agente en IDE o chat web) sin perder el control."
    },
    {
      id: 6,
      slug: "construccion-centinela",
      file: "modulo-6-construccion-centinela.html",
      shortTitle: "6. Construir Centinela",
      title: "Construcción guiada desde la primera línea: Centinela del Faro",
      hours: 6,
      evidenceId: "H06",
      summary: "Hito 0 de proyecto y entrada, más 8 micro-hitos construidos en carpeta propia con comprobación por hito: jugador 2D, colisiones, cristales con señales, drones con FSM, HUD, audio WAV y guardado JSON."
    },
    {
      id: 7,
      slug: "gamefeel-depuracion",
      file: "modulo-7-gamefeel-depuracion.html",
      shortTitle: "7. Game Feel y Debug",
      title: "Game feel, pruebas de jugabilidad y depuración guiada con IA",
      hours: 3,
      evidenceId: "H07",
      summary: "Pulido sensorial, balanceo justo, lectura de errores de consola y playtesting estructurado."
    },
    {
      id: 8,
      slug: "salto-2d-a-3d",
      file: "modulo-8-salto-2d-a-3d.html",
      shortTitle: "8. Salto de 2D a 3D",
      title: "Evolucionar tu juego de 2D a 3D paso a paso",
      hours: 4,
      evidenceId: "H08",
      summary: "Equivalencias 2D→3D en Godot 4, movimiento relativo a la cámara, modelos .glb desde Blender o IA con su licencia, animación 3D y presupuesto de fotograma medido."
    },
    {
      id: 9,
      slug: "publicacion-multimotor",
      file: "modulo-9-publicacion-multimotor.html",
      shortTitle: "9. Publicar y Transferir",
      title: "Publicación real y traducción a Unity, Unreal, Phaser y otros géneros",
      hours: 2,
      evidenceId: "H09",
      summary: "Exportación a PC/itch.io/Web, lista previa de lanzamiento y molde reutilizable para cualquier proyecto."
    },
    {
      id: 10,
      slug: "multijugador-red",
      file: "modulo-10-multijugador-red.html",
      shortTitle: "10. Multijugador en Red",
      title: "Multijugador tradicional en red en Godot 4 (RPC y servidor autoritativo)",
      hours: 3,
      evidenceId: "H10",
      summary: "ENet, autoridad de servidor frente a cliente, MultiplayerSpawner, MultiplayerSynchronizer y manejo de latencia."
    },
    {
      id: 11,
      slug: "ia-enemigos-navegacion",
      file: "modulo-11-ia-enemigos-navegacion.html",
      shortTitle: "11. IA de Enemigos",
      title: "IA táctica de enemigos, navegación A* y percepción en tiempo real",
      hours: 3,
      evidenceId: "H11",
      summary: "NavigationAgent2D, mapas de navegación, línea de visión con RayCast2D y estados compuestos sin trampas."
    }
  ];

  const ENGINES = [
    {
      id: "godot",
      name: "Godot Engine 4",
      licenseType: "libre",
      licenseSummary: "MIT 100 % libre, sin regalías ni cuentas obligatorias.",
      languages: "GDScript 4 (similar a Python), C# opcional",
      dimensions: ["2d", "3d"],
      pcRequirements: "Bajo (funciona fluido en portátiles estándar sin GPU —tarjeta gráfica— dedicada)",
      aiCompatibility: 5,
      aiReason: "Escenas (.tscn), configuración (.godot) y scripts (.gd) en texto plano legibles por cualquier IA.",
      strengths: "Descarga liviana (~130 MB), motor 2D nativo real, árbol de escenas claro y exportación rápida.",
      weaknesses: "Consolas cerradas (Switch/PS/Xbox) requieren portadores externos; ecosistema 3D AAA (superproducciones) más joven que Unreal.",
      bestFor: "Primer proyecto 2D o 3D independiente, prototipado guiado con IA y control total sin regalías."
    },
    {
      id: "phaser",
      name: "Phaser 3 / Web (+ Three.js)",
      licenseType: "libre",
      licenseSummary: "MIT abierto para juegos web en navegador.",
      languages: "TypeScript / JavaScript",
      dimensions: ["2d", "web"],
      pcRequirements: "Muy bajo (corre en cualquier navegador moderno y editor web)",
      aiCompatibility: 5,
      aiReason: "100 % código TypeScript/JS; los modelos de IA tienen enorme entrenamiento y cero archivos binarios.",
      strengths: "Cero fricción para desarrolladores web; publicación inmediata por URL (dirección web) sin descargas.",
      weaknesses: "No incluye editor visual de escenas nativo completo ni pipeline 3D avanzado (requiere Three.js aparte).",
      bestFor: "Juegos 2D directos al navegador cuando quieres aprovechar React/TypeScript al máximo."
    },
    {
      id: "gdevelop",
      name: "GDevelop",
      licenseType: "libre",
      licenseSummary: "Núcleo open source (MIT) con servicios nube opcionales de pago.",
      languages: "Hojas de eventos visuales (JavaScript opcional)",
      dimensions: ["2d"],
      pcRequirements: "Muy bajo (editor liviano en escritorio o navegador)",
      aiCompatibility: 3,
      aiReason: "Las hojas de eventos JSON (texto estructurado) son extensas para editar a mano con IA; funciona mejor para prototipos guiados.",
      strengths: "Curva de entrada muy amable basada en condiciones y acciones sin sintaxis.",
      weaknesses: "Proyectos medianos pueden volverse difíciles de versionar y migrar fuera de su sistema de eventos.",
      bestFor: "Prototipos 2D rápidos o talleres introductorios sin código textual."
    },
    {
      id: "bevy",
      name: "Bevy Engine",
      licenseType: "libre",
      licenseSummary: "MIT / Apache-2.0 totalmente libre y modular.",
      languages: "Rust (arquitectura ECS: Sistema de Entidades y Componentes)",
      dimensions: ["2d", "3d"],
      pcRequirements: "Medio (compilaciones Rust exigen buen procesador y RAM —memoria principal—)",
      aiCompatibility: 3,
      aiReason: "Rust tipado da seguridad, pero su API (interfaz de programación) cambia rápido entre versiones y la IA suele mezclar versiones viejas.",
      strengths: "Rendimiento sobresaliente y arquitectura ECS (Entity Component System) limpia por diseño.",
      weaknesses: "Sin editor visual maduro todavía y curva exigente si no dominas lifetimes y borrow checker de Rust.",
      bestFor: "Programadores que ya aman Rust y priorizan rendimiento de bajo nivel."
    },
    {
      id: "unity",
      name: "Unity",
      licenseType: "privativo",
      licenseSummary: "Propietario; gratuito bajo umbral de ingresos (revisar términos vigentes [POR CONFIRMAR]).",
      languages: "C#",
      dimensions: ["2d", "3d", "web"],
      pcRequirements: "Medio-alto (editor pesado, 8–16 GB RAM recomendados y varios GB en disco)",
      aiCompatibility: 4,
      aiReason: "La IA domina C#, pero las escenas (.unity) y prefabs contienen GUIDs (identificadores únicos internos) complejos donde conviene no tocar YAML (texto de configuración) a ciegas.",
      strengths: "Mercado enorme de activos, excelente soporte móvil/consolas y 2D/3D muy maduros.",
      weaknesses: "Tiempos de arranque lentos en equipos modestos y cambios históricos de licencia que obligan a vigilar contrato.",
      bestFor: "Juegos comerciales multiplataforma (móvil, consolas, VR —Realidad Virtual—) y empleabilidad en estudios."
    },
    {
      id: "unreal",
      name: "Unreal Engine 5",
      licenseType: "privativo",
      licenseSummary: "Propietario; gratuito hasta umbral bruto comercial (regalía del 5 % después [POR CONFIRMAR]).",
      languages: "Blueprints (visual) y C++",
      dimensions: ["3d"],
      pcRequirements: "Muy alto (GPU dedicada NVIDIA RTX recomendada, 16–32 GB RAM, +60 GB de disco)",
      aiCompatibility: 2,
      aiReason: "Los Blueprints son binarios (uasset) que la IA no puede escribir ni leer directamente como texto plano.",
      strengths: "Fidelidad gráfica 3D cinematográfica (Lumen, Nanite) y herramientas integradas de nivel AAA (superproducciones).",
      weaknesses: "Sobredimensionado para 2D o primer proyecto; compilación C++ pesada y exige computador potente.",
      bestFor: "Equipos con hardware potente enfocados en 3D realista de alto impacto visual."
    },
    {
      id: "gamemaker",
      name: "GameMaker",
      licenseType: "privativo",
      licenseSummary: "Propietario; gratuito para uso no comercial, licencia comercial única o suscripción [POR CONFIRMAR].",
      languages: "GML (GameMaker Language) y GML Visual",
      dimensions: ["2d"],
      pcRequirements: "Bajo",
      aiCompatibility: 4,
      aiReason: "GML es directo para scripts 2D, aunque menos abundante en entrenamiento que Python/JS/C#.",
      strengths: "Flujo enfocado al 100 % en videojuegos 2D ágiles con editor integrado de sprites y salas.",
      weaknesses: "No está diseñado para 3D moderno y dependes de su ecosistema cerrado.",
      bestFor: "Juegos 2D de acción pixel art o arcade clásico con publicación rápida."
    },
    {
      id: "construct3",
      name: "Construct 3",
      licenseType: "privativo",
      licenseSummary: "Propietario por suscripción anual (versión gratuita muy limitada en eventos).",
      languages: "Eventos visuales en navegador (+ JS opcional)",
      dimensions: ["2d", "web"],
      pcRequirements: "Muy bajo (corre directamente en navegador web)",
      aiCompatibility: 2,
      aiReason: "Su proyecto vive en eventos visuales propietarios difíciles de generar por completo mediante prompts.",
      strengths: "Inmediatez absoluta en cualquier navegador y exportación HTML5 muy pulida.",
      weaknesses: "Suscripción obligatoria para proyectos reales y dependencia fuerte de la plataforma.",
      bestFor: "Docentes o prototipos 2D rápidos en navegador sin instalar programas."
    }
  ];

  const GENRE_RECIPES = [
    {
      id: "topdown",
      name: "Aventura Top-Down (Molde Centinela del Faro)",
      coreChange: "Mantén CharacterBody2D sin gravedad, vista superior, patrulla por radio y recolección.",
      reusable: "100 % del proyecto base: EstadoJuego, HUD, guardado JSON y sistema de audio."
    },
    {
      id: "plataformas",
      name: "Plataformero 2D Lateral",
      coreChange: "Agrega gravedad en _physics_process (velocity.y += GRAVEDAD * delta) y salto cuando is_on_floor().",
      reusable: "EstadoJuego, HUD, señales de recolección, cambio de niveles y guardado JSON."
    },
    {
      id: "rpg",
      name: "RPG Táctico por Turnos",
      coreChange: "Reemplaza colisión en tiempo real por máquina de estados de turno (Jugador → Enemigo → Resultado) y diccionarios de estadísticas.",
      reusable: "Autoload de estado, serialización JSON del inventario, pantallas y efectos WAV."
    },
    {
      id: "roguelite",
      name: "Arena Roguelite por Oleadas",
      coreChange: "Añade un nodo Timer que instancie drones desde una escena empaquetada y una tabla de mejoras entre rondas.",
      reusable: "Movimiento 8 direcciones, invulnerabilidad, HUD y guardado de mejor puntaje."
    }
  ];

  const GLOSSARY_TERMS = [
    {
      term: "Game Loop (Bucle de juego)",
      category: "paradigma",
      webAnalogy: "En web esperas peticiones HTTP (HyperText Transfer Protocol); aquí un ciclo corre 60 veces por segundo sin esperar clics.",
      meaning: "Ciclo continuo que lee entradas, actualiza física/lógica y dibuja el siguiente fotograma.",
      gameExample: "_physics_process(delta) moviendo a la guardiana suavemente por el muelle."
    },
    {
      term: "FPS (Frames Per Second) y deltaTime",
      category: "paradigma",
      webAnalogy: "Equivale a medir diferencias de Date.now() en animaciones requestAnimationFrame.",
      meaning: "FPS (Frames Per Second) mide cuadros o fotogramas por segundo; delta es el tiempo exacto desde el cuadro anterior para mantener velocidad constante.",
      gameExample: "velocity = direccion * 210.0; move_and_slide() usa delta internamente en Godot 4."
    },
    {
      term: "Escena (.tscn) y Nodo",
      category: "godot",
      webAnalogy: "Igual que un componente React/Vue reutilizable compuesto por etiquetas HTML (HyperText Markup Language).",
      meaning: "Cada personaje, cristal o nivel es una escena guardada como árbol de nodos especializados.",
      gameExample: "jugador.tscn agrupa CharacterBody2D, Sprite2D, CollisionShape2D y Camera2D."
    },
    {
      term: "Señal (Signal)",
      category: "godot",
      webAnalogy: "Equivalente directo a EventEmitter, CustomEvent o callbacks sin acoplar componentes.",
      meaning: "Mensaje emitido por un nodo cuando ocurre un suceso para que otro reaccione sin conocerse internamente.",
      gameExample: "cristal_energia.gd emite signal recolectado(valor) hacia nivel_base.gd."
    },
    {
      term: "Autoload (Singleton)",
      category: "godot",
      webAnalogy: "Parecido a un Store global (Zustand/Redux/Context) persistente entre rutas.",
      meaning: "Script o escena cargada en memoria durante toda la sesión aunque cambies de nivel.",
      gameExample: "EstadoJuego conserva vidas, cristales y lectura/escritura de user://save.json."
    },
    {
      term: "Guardado JSON (user://)",
      category: "godot",
      webAnalogy: "Reemplaza tablas SQL (Structured Query Language) simples o localStorage mediante un archivo JSON (JavaScript Object Notation) en disco.",
      meaning: "Ruta aislada del sistema operativo donde Godot guarda progreso en formato texto JSON sin permisos de administrador.",
      gameExample: "user://save.json almacena nivel_actual, cristales, vida y mejor_puntaje."
    },
    {
      term: "CharacterBody2D / 3D",
      category: "godot",
      webAnalogy: "Controlador de entidad con física asistida y detección de paredes sin programar colisión desde cero.",
      meaning: "Nodo diseñado para jugadores o enemigos que se desplazan con move_and_slide().",
      gameExample: "La guardiana y los drones patrulleros heredan de CharacterBody2D."
    },
    {
      term: "Area2D / Area3D",
      category: "godot",
      webAnalogy: "Similar a un IntersectionObserver o sensor de entrada/salida en el navegador.",
      meaning: "Zona invisible que avisa mediante señales cuando otro cuerpo entra o sale sin bloquear el paso.",
      gameExample: "Los cristales y la baliza de salida detectan al jugador con body_entered."
    },
    {
      term: "StaticBody2D",
      category: "godot",
      webAnalogy: "Barrera sólida fija en la geometría de la página.",
      meaning: "Cuerpo físico inmóvil para muros, rocas o bordes del mapa.",
      gameExample: "Los muros perimetrales de zona_muelle.tscn impiden salir del escenario."
    },
    {
      term: "HUD (Heads-Up Display · CanvasLayer)",
      category: "arte-audio",
      webAnalogy: "Barra de navegación fija (position: fixed) encima del área con desplazamiento.",
      meaning: "HUD (Heads-Up Display) es la capa fija independiente de la cámara que muestra vida, objetivos y menú de pausa.",
      gameExample: "hud.tscn permanece fijo en la esquina superior aunque Camera2D siga a la guardiana."
    },
    {
      term: "Máquina de estados finitos (FSM)",
      category: "paradigma",
      webAnalogy: "Igual que un reducer explícito de estados de formulario o pedido.",
      meaning: "FSM (Finite State Machine) es un patrón que mantiene una entidad en un único estado claro por vez y define sus transiciones.",
      gameExample: "El dron alterna entre PATRULLA, PERSECUCION y RETORNO según distancia al jugador."
    },
    {
      term: "Vertical Slice (Corte vertical)",
      category: "ia-flujo",
      webAnalogy: "MVP (Minimum Viable Product, Producto Mínimo Viable) funcional de extremo a extremo de un único módulo.",
      meaning: "Muestra pequeña pero completa con arte, audio, controles, victoria y derrota funcionando.",
      gameExample: "zona_muelle.tscn completa antes de diseñar 10 mapas vacíos."
    },
    {
      term: "GDD (Game Design Document)",
      category: "ia-flujo",
      webAnalogy: "Especificación funcional breve (PRD, Product Requirements Document, de 1 página) previa a codificar.",
      meaning: "GDD (Documento de Diseño de Videojuego): resumen vivo con objetivo, bucle central, controles, cámara y límites de alcance.",
      gameExample: "Ficha de 1 página que evita pedirle «un mundo abierto» a la IA."
    },
    {
      term: "Game Feel",
      category: "paradigma",
      webAnalogy: "Microinteracciones, transiciones claras y retroalimentación inmediata en UI (User Interface, interfaz de usuario).",
      meaning: "Sensación física satisfactoria al moverse, recoger objetos o recibir daño.",
      gameExample: "Cámara suavizada, destello al ser golpeado, invulnerabilidad justa y sonido WAV."
    },
    {
      term: "Sprite y Sprite Sheet",
      category: "arte-audio",
      webAnalogy: "Ícono PNG (Portable Network Graphics) o tira CSS sprites usada en animaciones cuadro por cuadro.",
      meaning: "Imagen 2D individual o rejilla uniforme con varios fotogramas de movimiento.",
      gameExample: "guardiana.png y cristal.png en tamaño uniforme de 32x32 píxeles."
    },
    {
      term: "TileMapLayer",
      category: "arte-audio",
      webAnalogy: "Sistema de cuadrícula CSS Grid donde pintas piezas repetibles.",
      meaning: "Rejilla para construir suelos y muros reutilizando texturas pequeñas sin duplicar archivos.",
      gameExample: "Baldosas de muelle y piedra de 48x48 píxeles."
    },
    {
      term: "Licencia MIT vs. Privativa",
      category: "motores",
      webAnalogy: "Diferencia entre usar PostgreSQL/React (abierto) frente a SaaS (Software como Servicio) propietario por niveles.",
      meaning: "Define si puedes distribuir y modificar el motor libremente (MIT: licencia abierta del Instituto Tecnológico de Massachusetts) o si aplican regalías y umbrales.",
      gameExample: "Godot 4 y Phaser 3 usan MIT; Unity y Unreal tienen contratos comerciales."
    },
    {
      term: "Texto plano vs. Binario frente a la IA",
      category: "motores",
      webAnalogy: "Editar código HTML/JSON frente a archivos compilados cerrados.",
      meaning: "Los motores que guardan escenas en texto legible permiten que la IA cree y audite archivos enteros.",
      gameExample: "Un archivo .tscn de Godot se lee y edita en texto; un .uasset de Unreal es binario."
    },
    {
      term: "PROJECT_CONTEXT.md",
      category: "ia-flujo",
      webAnalogy: "Archivo de arquitectura del repositorio que evita repetir el contexto en cada chat.",
      meaning: "Contrato maestro con versión del motor, carpetas y prohibiciones para guiar al asistente de IA (Inteligencia Artificial).",
      gameExample: "Fija Godot 4.7, GDScript 4 y prohíbe usar nodos obsoletos de Godot 3."
    },
    {
      term: "CRTT+L",
      category: "ia-flujo",
      webAnalogy: "Contrato estructurado de petición hacia un asistente antes de enviar el prompt.",
      meaning: "Método canónico de 5 pilares en orden: Contexto, Rol, Tarea, Tono y Límites.",
      gameExample: "Asegura que la IA entregue solo el archivo pedido sin inventar APIs."
    },
    {
      term: "V.E.R.A.",
      category: "ia-flujo",
      webAnalogy: "Lista de revisión de Pull Request antes de hacer merge.",
      meaning: "Protocolo humano posterior para Verificar, Examinar con pruebas, Revisar seguridad/licencias y Atribuir.",
      gameExample: "Comprobar que move_and_slide() de Godot 4 no reciba argumentos de Godot 3."
    },
    {
      term: "Git como punto de guardado",
      category: "ia-flujo",
      webAnalogy: "Commits atómicos antes de refactorizar una ruta crítica.",
      meaning: "Guardar un commit cada vez que una mecánica funciona para poder volver atrás si un prompt falla.",
      gameExample: "Commit 'feat: patrulla de dron funcional' antes de pedir el sistema de pausa."
    },
    {
      term: "Malla, Material y PBR",
      category: "3d-publicacion",
      webAnalogy: "Estructura DOM (Document Object Model) combinada con hoja de estilos avanzada (material).",
      meaning: "Geometría 3D en triángulos más material PBR (Physically Based Rendering, renderizado basado en físicas) con color, rugosidad y respuesta a la luz.",
      gameExample: "Faro modelado en Blender con material mate en piedra y emisivo en la lámpara."
    },
    {
      term: "Formato glTF 2.0 (.glb)",
      category: "3d-publicacion",
      webAnalogy: "El equivalente al JPEG/SVG universal para modelos 3D en motores y web.",
      meaning: "glTF (GL Transmission Format) es el estándar abierto que empaqueta malla, texturas y animaciones en un único archivo portable .glb.",
      gameExample: "Exportar centinela.glb desde Blender hacia Godot 4 o Three.js sin perder materiales."
    },
    {
      term: "SpringArm3D",
      category: "3d-publicacion",
      webAnalogy: "Contenedor inteligente que evita solapamientos visuales en pantalla.",
      meaning: "Brazo elástico que sostiene Camera3D y la acerca automáticamente si un muro se interpone.",
      gameExample: "Evita que la cámara tercera persona quede detrás de la pared del faro."
    },
    {
      term: "Exportación Web (HTML5 / WASM)",
      category: "3d-publicacion",
      webAnalogy: "Compilar una SPA (Single-Page Application, aplicación de una sola página) estática lista para subir a itch.io.",
      meaning: "Empaquetado HTML5 + WASM (WebAssembly, binario rápido en navegador) + .pck para jugar sin instalar ejecutables.",
      gameExample: "Exportar Centinela del Faro a build/web/ para subirlo gratis a itch.io."
    }
  ];

  const COMMON_ERRORS = [
    {
      code: "ERR-01",
      title: "Error: Invalid call. Nonexistent function 'move_and_slide' o demasiados argumentos",
      cause: "La IA mezcló sintaxis de Godot 3 (move_and_slide(velocity)) con Godot 4 (move_and_slide() sin parámetros).",
      solution: "En Godot 4 asigna la propiedad velocity y llama move_and_slide() sin argumentos. Verifica que el nodo raíz herede de CharacterBody2D."
    },
    {
      code: "ERR-02",
      title: "El personaje atraviesa las paredes o los cristales no se recogen",
      cause: "Falta el nodo hijo CollisionShape2D con su forma asignada (RectangleShape2D/CircleShape2D) o la señal body_entered no fue conectada.",
      solution: "Comprueba en el panel Escena que el cuerpo tenga su CollisionShape2D sin icono amarillo de advertencia y conecta body_entered en _ready()."
    },
    {
      code: "ERR-03",
      title: "El menú de pausa se congela y no deja presionar «Reanudar»",
      cause: "Al poner get_tree().paused = true también se pausó el propio HUD porque su process_mode quedó en Inherit.",
      solution: "Asigna process_mode = Node.PROCESS_MODE_ALWAYS en el nodo raíz del HUD o del menú de pausa."
    },
    {
      code: "ERR-04",
      title: "Identificador 'export var' o 'onready var' inesperado en script .gd",
      cause: "Código antiguo de Godot 3 que no usa anotaciones con arroba (@) exigidas en Godot 4.",
      solution: "Reemplaza por @export var y @onready var, e incluye esa prohibición en PROJECT_CONTEXT.md."
    },
    {
      code: "ERR-05",
      title: "Error de archivo no encontrado al cargar user://save.json la primera vez",
      cause: "El juego asumió que la partida ya existía en disco al primer arranque sin verificar FileAccess.file_exists.",
      solution: "Comprueba FileAccess.file_exists(RUTA_GUARDADO) primero y devuelve estado limpio por defecto cuando no exista."
    },
    {
      code: "ERR-06",
      title: "El dron atrapa al jugador al instante y quita las 3 vidas en 0,1 segundos",
      cause: "La colisión dispara daño cada fotograma (60 veces por segundo) sin ventana de invulnerabilidad temporal.",
      solution: "Agrega un temporizador de invulnerabilidad (~1.1 s) en jugador.gd que ignore nuevos golpes mientras parpadea."
    },
    {
      code: "ERR-07",
      title: "La velocidad del juego cambia entre monitores de 60 Hz y 144 Hz",
      cause: "Se desplazó la posición directamente con píxeles fijos por fotograma sin multiplicar por delta ni usar move_and_slide().",
      solution: "Usa siempre delta en movimientos continuos o _physics_process(delta) con velocity en CharacterBody2D."
    },
    {
      code: "ERR-08",
      title: "El juego exportado en web (itch.io) falla al cargar imágenes o escenas por mayúsculas",
      cause: "Windows ignora diferencias entre Guardiana.png y guardiana.png, pero los servidores web Linux fallan al no coincidir exactamente.",
      solution: "Usa exclusivamente minúsculas y guiones bajos (snake_case) en todas las carpetas, escenas y archivos."
    }
  ];

  function normalizeText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function getModuleById(id) {
    const num = Number(id);
    return MODULES.find((m) => m.id === num) || null;
  }

  function getEngineById(id) {
    const clean = String(id || "").trim().toLowerCase();
    return ENGINES.find((e) => e.id === clean) || null;
  }

  function filterGlossary(query, category) {
    const q = normalizeText(query);
    const cat = String(category || "todas").trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      const catOk = cat === "todas" || item.category === cat;
      if (!catOk) return false;
      if (!q) return true;
      const haystack = normalizeText(
        `${item.term} ${item.webAnalogy} ${item.meaning} ${item.gameExample}`
      );
      return haystack.includes(q);
    });
  }

  function filterEngines(licenseFilter, dimensionFilter) {
    const lic = String(licenseFilter || "todos").trim().toLowerCase();
    const dim = String(dimensionFilter || "todas").trim().toLowerCase();
    return ENGINES.filter((engine) => {
      const licOk = lic === "todos" || engine.licenseType === lic;
      const dimOk = dim === "todas" || engine.dimensions.includes(dim);
      return licOk && dimOk;
    });
  }

  return {
    MODULES,
    ENGINES,
    GENRE_RECIPES,
    GLOSSARY_TERMS,
    COMMON_ERRORS,
    normalizeText,
    getModuleById,
    getEngineById,
    filterGlossary,
    filterEngines
  };
});
