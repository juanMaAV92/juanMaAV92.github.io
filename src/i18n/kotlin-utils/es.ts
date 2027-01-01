import type { KotlinUtilsDict } from './types';

export default {
  meta: {
    title: 'kotlin-utils · Documentación',
    description: 'Guía de kotlin-utils 0.4.0, referencia de la API y configuración del blueprint de Quarkus.',
  },
  nav: {
    topSection: 'Inicio',
    index: 'En esta página',
    menu: 'Índice',
    skip: 'Saltar al contenido',
    top: 'Volver al inicio',
    code: 'Código',
  },
  hero: {
    label: 'Librería para Kotlin/JVM',
    lede: 'Coordina tareas, compensa fallos y sigue cada petición en tus servicios Kotlin.',
    start: 'Empezar',
    blueprint: 'Ver ejemplo Quarkus',
    sagaLabel: 'Saga · ejemplo',
    statuses: ['Completado', 'Falló', 'Compensado'],
    outcome: 'La saga relanza el error de guardado.',
  },
  install: {
    title: 'Instalación',
    label: 'Primero',
    requirements: 'Requisitos',
    runtime: 'Entorno de ejecución',
    dependency: 'Dependencia',
    setup: 'Gradle',
    credentials:
      'Configura <code>GITHUB_USERNAME</code> y <code>GITHUB_TOKEN</code> en tu entorno de Gradle. Usa un token con <code>read:packages</code> y acceso al paquete de GitHub Packages.',
    logging:
      'Para ver los logs fuera de Quarkus, añade un backend SLF4J 2.0 en runtime. Con Logback, configura la categoría <code>structured</code> para escribir con <code>%msg%n</code>.',
  },
  concepts: {
    title: 'Conceptos',
    label: 'Antes de empezar',
    intro:
      'Los conceptos y el flujo usan el mismo ejemplo: hacer un pedido. Se reserva el inventario en un servicio, se cobra en otro y se guarda el pedido en tu base de datos.',
    saga: {
      title: 'Qué es una saga',
      body: [
        'Una <strong>saga</strong> es una operación de varios pasos en la que se puede deshacer lo ya hecho. Si un paso falla, se deshacen los anteriores, del último al primero.',
        'Dentro de una sola base de datos no hace falta: la transacción revierte todo. Pero un <code>rollback</code> no devuelve un cobro que ya hizo otro servicio. Eso se corrige con otra llamada, y a esa acción se le llama <strong>compensación</strong>.',
      ],
    },
    figure: {
      caption: 'El guardado falla después de reservar y cobrar',
      forward: 'Se ejecuta',
      back: 'Se deshace',
      failed: 'falla',
      description:
        'Se ejecutan reserve_stock y charge_card. Luego falla save_order. La saga deshace charge_card y después reserve_stock, y relanza el error de save_order.',
    },
    step: {
      title: 'Paso, run y undo',
      intro: 'Un <strong>paso</strong> es una parte de la saga con nombre propio, que es el que ves en los logs y en las trazas. Puede ser una clase o una lambda.',
      terms: [
        ['run', 'El trabajo del paso. Recibe una entrada y devuelve un resultado, que puedes pasar al paso siguiente.'],
        ['undo', 'Revierte lo que hizo <code>run</code>. Solo lo tienen los pasos que cambian algo fuera de tu transacción. Consultar o validar no lo necesita.'],
      ],
      key: '<strong>El <code>undo</code> también corre si falla su propio paso.</strong> Si el cobro termina en timeout, no sabes si se hizo. Por eso conviene mandar una <strong>clave de idempotencia</strong> que elijas antes de llamar, como el id del pedido: sirve para cancelar aunque nunca haya llegado la respuesta.',
    },
    bus: {
      title: 'Bus de eventos',
      body: 'No todo tiene que terminar antes de responder. Con el <strong>bus de eventos</strong>, el pedido anuncia que algo pasó, y uno o varios <em>handlers</em> reaccionan después del commit, en otro hilo. El bus viene en el blueprint de Quarkus, no en la librería.',
      columns: ['Función', 'Garantía', 'Ejemplo'],
      rows: [
        ['events.publish', 'Se guarda con tus datos y se entrega al menos una vez, con reintentos.', 'Enviar el correo de confirmación'],
        ['events.notify', 'Queda en memoria y tiene un solo intento. Se puede perder.', 'Refrescar una pantalla'],
      ],
    },
    outbox: {
      title: 'Outbox',
      body: [
        'El <strong>outbox</strong> es la tabla donde <code>publish</code> guarda el evento, en la misma transacción que tus datos. Así se guardan los dos o ninguno: no queda un pedido sin su correo ni un correo de un pedido que no existe.',
        'Después del commit, un proceso lee la tabla y entrega cada evento. Si el servicio se cae, sigue al volver. Un evento puede llegar más de una vez, así que el handler debe tolerar repetidos.',
      ],
    },
    choose: {
      title: 'Cuál usar',
      columns: ['Situación', 'Usa'],
      rows: [
        ['Todo ocurre en tu base de datos', 'Una transacción. En el blueprint, <code>tx.write</code>'],
        ['Cambias algo en otro servicio y después puede fallar otra cosa', '<code>saga</code>'],
        ['Varias llamadas que no dependen entre sí', '<code>Parallel</code>, solo o dentro de una saga'],
        ['Puede hacerse después, pero no se puede perder', '<code>events.publish</code>'],
        ['Puede hacerse después y perderse', '<code>events.notify</code>'],
      ],
    },
  },
  flow: {
    title: 'Construir un flujo',
    label: 'Paso a paso',
    intro: 'El pedido, desde sus pasos sueltos hasta el flujo completo.',
    steps: {
      'write-steps': {
        title: 'Escribe los pasos',
        body: 'Cada paso es una clase con sus dependencias en el constructor. Implementa <code>Step</code> si no hay nada que deshacer, o <code>UndoableStep</code> si lo hay. Los tipos son la entrada y el resultado.',
        note: '<code>output</code> es <code>null</code> si <code>run</code> falló. Por eso la reserva se libera con el id del pedido y no con su resultado.',
      },
      'order-steps': {
        title: 'Ponlos en orden',
        body: 'Llamar a <code>step</code> ejecuta el paso en ese momento, así que el orden es el de las líneas. Cada resultado es una variable con su tipo: si un paso necesita un dato que aún no existe, no compila.',
        note: 'Si falla <code>saveOrder</code>, se deshacen el cobro y la reserva, y <code>placeOrder</code> lanza ese mismo error. <code>checkCustomer</code> no tiene <code>undo</code> y se salta. Entre los pasos puedes usar <code>if</code>, bucles o cualquier código de Kotlin.',
      },
      'parallel-steps': {
        title: 'Ejecuta pasos en paralelo',
        body: 'Si dos pasos no dependen entre sí, ponlos en <code>Parallel</code> dentro de la saga. El flujo sigue cuando terminan los dos.',
        note: 'Si uno falla, se interrumpe el otro y la saga deshace los dos.',
      },
      'async-work': {
        title: 'Deja trabajo para después',
        body: 'El correo no debe frenar ni deshacer el pedido. El último paso guarda el pedido y publica el evento en la misma transacción. El handler lo recibe después, con reintentos.',
        note: 'Publica dentro de la transacción del último paso. Un evento ya guardado no se deshace con la saga.',
      },
      'inline-step': {
        title: 'Pasos cortos sin clase',
        body: 'Para una o dos líneas basta una lambda. Las dos formas se pueden mezclar en la misma saga, y esta también acepta <code>undo</code>.',
      },
      'first-saga': {
        title: 'Pruébalo completo',
        body: 'Este programa solo necesita la librería. Reserva en memoria, falla al guardar y comprueba que la reserva se deshizo.',
        note: '<strong>Límite.</strong> Los <code>undo</code> viven en memoria: si el proceso muere a la mitad, nadie compensa. Si un <code>undo</code> falla, se registra, queda en <code>suppressed</code> del error original y los demás continúan.',
      },
    },
  },
  reference: {
    title: 'Referencia',
    label: 'Librería',
    intro:
      '<strong>kotlin-utils</strong> se configura con argumentos de Kotlin. El <code>application.yml</code> pertenece al servicio que la usa.',
    parameters: 'Parámetros y valores por defecto',
    tasks: {
      saga: {
        title: 'Sagas',
        intro:
          'La saga registra el <code>undo</code> antes de ejecutar cada paso y lo ejecuta también si ese paso falla a mitad. Cuando falla la acción, el <code>undo</code> recibe <code>null</code>.',
        integration:
          '<code>LinkAccountUseCase</code> ordena los pasos <code>CreateAccount</code> y <code>SaveAccount</code>, e inyecta <code>OtelStepObserver</code> y el logger. Si falla el guardado, deshace el vínculo si tiene el ID y borra la cuenta remota por su clave de idempotencia, incluso si la creación no respondió.',
        parameters: [
          ['saga · name / logger / block', 'Obligatorios. El nombre identifica el fallo en el log.'],
          [
            'saga · observer',
            '<code>StepObserver.NONE</code>. Observa pasos y <code>undo &lt;nombre&gt;</code> si lo conectas a trazas.',
          ],
          [
            'step · step / input',
            'Obligatorios. Ejecuta un <code>Step</code> o un <code>UndoableStep</code> con esa entrada y devuelve su resultado.',
          ],
          [
            'step · name / action / undo',
            '<code>name</code> y <code>action</code> son obligatorios. <code>undo = null</code>. Si lo defines, recibe el resultado del paso o <code>null</code> si falló.',
          ],
        ],
      },
      parallel: {
        title: 'Concurrencia con Parallel',
        intro:
          'Ejecuta trabajo bloqueante en hilos virtuales. El primer fallo interrumpe a las otras tareas y se relanza cuando todas terminan. Una tarea que ignora la interrupción retrasa el retorno.',
        integration:
          '<code>ConcurrencyConfig</code> inyecta el contexto de OpenTelemetry y rechaza llamadas desde una transacción. El perfil lee primero de la base y luego hace las llamadas HTTP.',
        parameters: [
          [
            'Parallel · propagator',
            '<code>ContextPropagator.NONE</code>. Los hilos nuevos no heredan ningún <code>ThreadLocal</code>, tampoco la traza ni el MDC. Pasa un propagador para llevar ese contexto.',
          ],
          ['both · a / b', 'Dos funciones obligatorias. Devuelve un <code>Pair</code> en ese orden.'],
          [
            'map · items / concurrency / block',
            'Obligatorios. <code>concurrency ≥ 1</code> limita las tareas activas. Los resultados conservan el orden de entrada.',
          ],
        ],
      },
      retry: {
        title: 'Reintentos',
        intro:
          'Reintenta operaciones que puedas repetir con seguridad. Por defecto acepta <code>IOException</code> y HTTP 408, 429, 502, 503 y 504. La interrupción corta el reintento.',
        integration:
          '<code>IdempotentCalls</code> usa dos intentos, logger y predicado propio para fallos traducidos. Incluye timeouts, HTTP 408/429, 5xx y fallos sin respuesta utilizable.',
        parameters: [
          [
            'maxAttempts / block',
            '<code>3</code> intentos totales, incluido el primero. El bloque es obligatorio.',
          ],
          [
            'initialDelay / factor / maxDelay',
            '<code>100 ms</code> / <code>2.0</code> / <code>10 s</code>. Controlan el backoff exponencial y su límite. Una duración negativa o un <code>factor</code> que no sea positivo y finito lanza <code>IllegalArgumentException</code> antes del primer intento.',
          ],
          [
            'jitter / random',
            '<code>true</code> / <code>Random.Default</code>. Elige al azar una espera entre cero y el delay actual.',
          ],
          [
            'retryIf / logger',
            '<code>::isTransient</code> / <code>null</code>. HTTP 500 queda fuera del predicado base.',
          ],
          [
            'sleep',
            '<code>Thread.sleep(it.toJavaDuration())</code>. Sustitúyelo en tests para comprobar esperas sin dormir el hilo.',
          ],
        ],
      },
      exception: {
        title: 'Errores tipados',
        intro:
          'Identifica errores con un <code>code</code> estable y clasifícalos con <code>ErrorKind</code>. El adaptador HTTP puede traducir el tipo a un estado y usar <code>toErrorResponse()</code> como cuerpo: lleva <code>code</code>, <code>messages</code> y <code>details</code>, que es <code>null</code> si está vacío.',
        integration:
          '<code>PlatformExceptionMapper</code> traduce, por ejemplo, <code>NOT_FOUND</code> a 404, <code>CONFLICT</code> a 409 y <code>UNAVAILABLE</code> a 503. Usa <code>HttpException</code> para errores HTTP recibidos de otros servicios.',
        parameters: [
          [
            'PlatformException',
            '<code>code</code> y <code>messages</code> requeridos. <code>kind = INTERNAL</code>, <code>details = emptyMap()</code>, <code>cause = null</code>. La sobrecarga de un <code>message</code> usa detalles vacíos.',
          ],
          [
            'HttpException',
            '<code>code</code> y <code>messages</code> requeridos. <code>httpStatus = 500</code>, <code>details = emptyMap()</code>, <code>cause = null</code>. <code>kind</code> se deriva del status. La sobrecarga de un mensaje usa detalles vacíos.',
          ],
          [
            'ForbiddenException / UnauthorizedException',
            'HTTP <code>403</code> / <code>401</code>, mensajes <code>Insufficient permissions</code> / <code>Authentication required</code> y <code>details = emptyMap()</code>.',
          ],
        ],
      },
      validation: {
        title: 'Validación',
        intro:
          'Acumula los mensajes de todos los <code>check</code> fallidos. Los devuelve juntos en una <code>PlatformException</code> con código <code>VALIDATION_FAILED</code> y tipo <code>VALIDATION</code>.',
        integration:
          'Los casos de uso de creación y actualización llaman a <code>UserRules</code> antes de abrir una transacción. El mapper convierte el fallo de validación en HTTP 400.',
        parameters: [
          [
            'validate · value / block',
            'Los dos son obligatorios. <code>value</code> puede ser <code>null</code> si el tipo lo permite.',
          ],
          [
            'check · condition / message',
            'Los dos son obligatorios. La función <code>message</code> se evalúa solo cuando la condición es falsa.',
          ],
        ],
      },
      logger: {
        title: 'Logs JSON',
        intro:
          'Emite una línea JSON plana por evento por la categoría SLF4J <code>structured</code>. Enruta el mensaje crudo, agrega <code>trace_id</code> y <code>span_id</code> con el contexto activo y filtra en Loki tras <code>| json</code>.',
        integration:
          '<code>LoggerConfig</code> toma el nombre de la app, usa OpenTelemetry y enmascara datos personales. <code>LogSetup</code> mantiene un solo JSON por línea desde el arranque de la app.',
        parameters: [
          [
            'serviceName / traceProvider',
            'Nombre obligatorio. <code>traceProvider = null</code>. Sin una traza activa, un atributo <code>traceId</code> pasa a <code>trace_id</code>.',
          ],
          [
            'redactor / levelCase',
            '<code>DefaultRedactor</code> / <code>LevelCase.LOWER</code>. El redactor enmascara claves sensibles como <code>password</code>, <code>token</code>, <code>cookie</code>, <code>credential</code> y <code>api_key</code>, incluso dentro de mapas y listas anidados. Los objetos de tus clases se escriben con <code>toString()</code>. Sus campos quedan fuera de este enmascarado.',
          ],
          [
            'clock / instance',
            '<code>Clock.systemUTC()</code> / <code>System.getenv("HOSTNAME")</code>. La instancia se omite si es <code>null</code>.',
          ],
          [
            'info / warn / debug / fatal / error',
            '<code>step</code> y <code>message</code> obligatorios. <code>attributes = emptyMap()</code> y, en <code>error</code>, <code>error = null</code>. El tope fijo de línea es de <code>15.000 bytes UTF-8</code>.',
          ],
          [
            'contractLine · traceId / spanId / error / time',
            'Constructor de línea para integraciones de logging. Los tres primeros valen <code>null</code> y <code>time = clock.instant()</code>. Requiere <code>level</code>, <code>step</code>, <code>message</code>, <code>loggerName</code>, <code>threadName</code> y <code>threadId</code>.',
          ],
        ],
      },
    },
    context: 'Propagación de contexto',
  },
  compatibility: {
    title: 'Compatibilidad',
    label: 'Entorno',
    intro:
      'El artefacto requiere JVM 25 y se compila con Kotlin 2.4.10. Quarkus es el ejemplo de integración. Puedes usar la librería en cualquier aplicación JVM compatible y conectar SLF4J u OpenTelemetry desde el adaptador.',
    upgradeTitle: 'De la 0.3.1 a la 0.4.0',
    upgrade: 'El error tiene el mismo formato que en go-utils. La hora ya no va en él: está en el log y en la traza.',
    upgradeRows: [
      ['Cuarto parámetro de <code>PlatformException</code>: <code>timestamp</code>', 'Ya no existe. Ahí va <code>details</code>'],
      ['<code>ErrorResponse</code> y <code>HttpErrorResponse</code> con <code>timestamp</code>', 'Sin <code>timestamp</code>'],
      ['<code>details</code> vacío en la respuesta: <code>{}</code>', '<code>null</code>'],
      ['<code>validate</code> agregaba <code>details.target</code>, el nombre de una clase interna', 'Ya no lo agrega'],
    ],
    migrationTitle: 'Si vienes de FlowEngine (0.2.x)',
    migration:
      'La 0.3 reemplaza el motor de flujos con corrutinas. <code>retry</code> ahora bloquea el hilo.',
    columns: ['Antes', 'Ahora'],
    rows: [
      ['<code>flow(context, logger) { … }</code>', '<code>saga("nombre", logger) { … }</code>'],
      ['<code>Step</code> con <code>execute</code>', '<code>Step</code> con <code>run</code>'],
      ['<code>onFailure</code>', '<code>undo</code> en <code>UndoableStep</code>. También corre si falla su propio paso.'],
      ['<code>parallel { step(A); step(B) }</code>', '<code>parallel.both({ step(a, x) }, { step(b, y) })</code>, o <code>map</code> para una lista'],
      ['<code>asyncStep(X)</code>', '<code>events.publish</code> o <code>events.notify</code>, del blueprint'],
      ['<code>FlowContext</code> compartido', 'La entrada y el resultado de cada paso'],
      ['Timeout por paso', 'El timeout del cliente que llama el paso'],
    ],
  },
  blueprint: {
    title: 'Ejemplo Quarkus',
    label: 'Blueprint',
    intro:
      'Un servicio de usuarios sobre PostgreSQL que usa transacciones cortas, llamadas HTTP fuera de ellas y eventos después del commit.',
  },
  diagram: {
    title: 'Recorrido de una petición',
    entry: ['Petición', 'Filtros HTTP', 'Controlador', 'Caso de uso'],
    filterHint: 'Admisión durante el apagado · X-Trace-Id en la respuesta',
    transaction: 'Admisión a la base + transacción',
    duringWrite: 'Durante la escritura',
    database: 'PostgreSQL · datos y outbox',
    readEnds: 'Al cerrar la lectura',
    afterCommit: 'Tras el commit',
    relay: 'El relay entrega publish',
    notify: 'notify se entrega en memoria',
    notifyNote:
      'Fuera de una transacción, <code>notify</code> arranca de inmediato. Sus entregas se mantienen en memoria y tienen un solo intento.',
    http: 'Parallel · HTTP fuera de la transacción',
    account: 'Cuenta vinculada',
    preferences: 'Preferencias',
    logs: 'Logs',
    traces: 'Trazas',
    telemetry: 'Telemetría de las peticiones y entregas',
    description: [
      'La petición pasa por los filtros HTTP, el controlador y el caso de uso. Los filtros controlan la admisión durante el apagado y añaden <code>X-Trace-Id</code> a la respuesta si hay una traza activa.',
      'La admisión a la base ocurre antes de abrir la transacción. PostgreSQL guarda los datos y las filas del outbox de <code>publish</code> en la misma transacción de escritura. Tras el commit, el relay entrega los eventos guardados.',
      '<code>notify</code> entrega en memoria tras el commit si se llama dentro de una transacción. Si se llama fuera, arranca de inmediato.',
      'El caso de uso del perfil cierra la transacción de lectura antes de consultar por HTTP con <code>Parallel.both</code> la cuenta vinculada, si existe, y las preferencias de notificación.',
      'Los logs van de stdout a Loki a través de Fluent Bit. OpenTelemetry envía las trazas de producción al endpoint OTLP configurado.',
    ],
    routes: [
      'Valida con <code>UserRules</code>. <code>tx.write</code> inserta el usuario y llama a <code>publish</code>. El relay entrega los eventos de auditoría y bienvenida.',
      '<code>tx.read</code> lee al usuario. <code>Parallel.both</code> interrumpe la otra tarea si una de las tareas HTTP falla.',
      '<code>tx.read</code> lee al usuario. Una saga crea la cuenta remota por HTTP, guarda el vínculo con <code>tx.write</code> y compensa si falla el guardado.',
    ],
  },
  config: {
    nav: 'Configuración YAML',
    title: 'Configuración del blueprint',
    label: 'application.yml',
    intro:
      'Abre un tema para ver la ruta YAML, su variable de entorno declarada, el valor por defecto y cuándo ajustarlo. Los valores de <code>prod</code>, <code>dev</code> y <code>%test</code> se indican donde aplican.',
    budgets: [
      {
        title: 'Base de datos · por defecto',
        label: 'Admisión < consulta < transacción',
        value: '2 s < 10 s < 15 s',
      },
      {
        title: 'Apagado · hasta 27 s por defecto',
        label: 'Demora + peticiones + entregas + logs',
        value: '0 s + 20 s + 5 s + 2 s',
      },
    ],
    groups: {
      database: {
        title: 'Base de datos y transacciones',
        preview: '2 s → 10 s → 15 s',
        intro:
          'La admisión ocurre antes de abrir la transacción. El pool se comparte con health y procesos de arranque.',
        descriptions: {
          poolSize:
            'Ajusta al límite de conexiones de PostgreSQL y al número de réplicas. La aplicación admite max(1, pool − 1) transacciones externas simultáneas.',
          admission:
            'Tiempo en cola antes de devolver 503 DATABASE_BUSY. Mantenlo por debajo del límite de consulta.',
          acquisition:
            'Cambia si obtener una conexión del pool requiere más tiempo. Es otra espera y también se traduce a DATABASE_BUSY si vence.',
          statement:
            'Define statement_timeout en PostgreSQL. Ajusta para consultas legítimas lentas, por debajo del timeout JTA.',
          transaction:
            'Limita la transacción completa, que puede incluir varias consultas. Coordínalo con el límite de consulta y el presupuesto HTTP.',
          migrations:
            'Apágalo si las migraciones corren en otro paso del deploy. El esquema debe estar listo para que Hibernate lo valide.',
          dbKind:
            'Cámbialo solo junto con el driver, las migraciones y los ajustes específicos de PostgreSQL.',
          jdbcTelemetry:
            'Controla los spans JDBC. Ajusta junto con el muestreo si necesitas reducir instrumentación.',
          idleRemoval: 'Ajusta la limpieza de conexiones ociosas si necesitas liberar conexiones antes.',
          maxLifetime:
            'Ajusta si un proxy o la base de datos cierra conexiones antes. Coordina con la limpieza por inactividad.',
          serverErrorDetail:
            'Conserva el valor en producción para evitar que una excepción de PostgreSQL lleve datos de la fila a logs o spans.',
          schema:
            'Si cambias la estrategia, revisa primero quién aplica las migraciones. validate comprueba el esquema al arrancar.',
          dbUser:
            'Usuario de PostgreSQL en prod. Debe tener los permisos para el esquema y, si aplica, para Flyway.',
          dbPassword: 'Configúralo como secreto en prod con el usuario correspondiente.',
          dbUrl: 'En prod, host y base son obligatorios. El puerto vale 5432 si lo omites.',
        },
      },
      account: {
        title: 'Cliente HTTP · account',
        preview: '8090 · 2 s / 5 s',
        intro:
          'Crea, elimina y consulta cuentas. Crear y compensar admiten hasta dos intentos cada uno. Con estos valores, el presupuesto HTTP nominal de ambos es 28 s (4 × (2 + 5)), más esperas de retry y base de datos.',
        descriptions: {
          accountUrl:
            'Apunta al servicio de cuentas del entorno. En %test el valor base es http://localhost:1.',
          accountConnect:
            'Ajusta cuando abrir la conexión realmente necesita más tiempo. Se paga por intento, igual que la lectura.',
          accountRead:
            'Ajusta a la latencia del servicio. Recalcula el presupuesto de la saga y el de apagado si lo aumentas.',
          accountLogging:
            'Enciéndelo durante una investigación de account y vuelve a apagarlo después. Es independiente del log entrante.',
        },
      },
      notification: {
        title: 'Cliente HTTP · notification',
        preview: '8089 · 2 s / 5 s',
        intro:
          'Lee preferencias desde el perfil y envía la bienvenida desde el outbox. Cada intento tiene sus propios límites, aunque la entrega del outbox tiene un ciclo independiente.',
        descriptions: {
          notificationUrl:
            'Apunta al servicio de notificaciones del entorno. En %test el valor base es http://localhost:1.',
          notificationConnect:
            'Ajusta para el establecimiento de conexión. Combínalo con el límite de lectura al estimar el tiempo del perfil o de un envío.',
          notificationRead:
            'Ajusta a la latencia de preferencias o de envíos. El perfil espera a que ambas tareas de Parallel terminen.',
          notificationLogging:
            'Enciéndelo para investigar preferencias o envíos. El ajuste de account y el log entrante son independientes.',
        },
      },
      server: {
        title: 'Servidor HTTP y logs de peticiones',
        preview: 'Puerto 8080 · entrantes activos',
        intro:
          '<code>HTTP_LOG_ENABLED</code> controla los logs entrantes. Cada cliente HTTP tiene su propio ajuste <code>app.http-log.clients.&lt;configKey&gt;.enabled</code>, desactivado por defecto.',
        descriptions: {
          port: 'Cámbialo si hay conflicto de puerto o si el deploy lo requiere. Actualiza también el proxy y los health checks.',
          health:
            'Si lo mueves, cambia las sondas y revisa la exclusión de health de los logs y la admisión durante el apagado.',
          httpIdle: 'Controla las conexiones HTTP ociosas del servidor. Coordínalo con el balanceador.',
          reusePort:
            'Permite reutilizar el puerto de escucha en producción. Revisa si el entorno de despliegue lo admite.',
          inboundLogs: 'Registra peticiones entrantes y excluye <code>/health</code>.',
          logHeaders:
            'Reduce o amplía la lista según el diagnóstico. Las credenciales se excluyen aunque se incluyan en la lista, y se oculta la cabecera que lleve un secreto en el nombre o en el valor.',
          errorBody:
            'Actívalo temporalmente para registrar, cuando el estado es 4xx o 5xx, el JSON recibido en las peticiones entrantes y el enviado y recibido por los clientes con log activo. Solo se enmascaran credenciales y correos.',
          errorBodyLimit:
            'Limita la captura cuando <code>error-body</code> está activo. La línea completa tiene un tope de 15.000 bytes UTF-8.',
          logAsync:
            'Las líneas de la aplicación pasan a una cola y otro hilo las escribe, así una petición no espera a la consola. Una muerte brusca del proceso pierde lo que quede en la cola.',
          logQueue: 'Súbelo si hay ráfagas de logs. También aumenta lo que se puede perder en una muerte brusca.',
          logOverflow:
            'Con <code>block</code>, si la cola se llena, quien escribe espera y no se pierden líneas; las HTTP se descartan, y se cuentan, si hay 10.000 pendientes. <code>discard</code> prioriza la latencia y las descarta.',
          coreThreads:
            'Dimensiona el mínimo de hilos del pool de Quarkus según la carga. Coordina con el máximo.',
          maxThreads:
            'Ajusta si el trabajo gestionado por el pool lo satura. Parallel usa hilos virtuales propios.',
          queueSize: 'Ajusta la cola del pool en conjunto con su tamaño y la latencia admitida.',
          appName:
            'Renómbralo al crear un servicio. Alimenta service en logs y conviene alinear la etiqueta del recolector.',
          instance:
            'El ConfigSource usa HOSTNAME si tiene valor. Conserva una identidad por réplica para filtrar líneas sin agregar etiquetas a Loki.',
          jsonNaming: 'Cambia solo si cambia el contrato JSON. Revisa DTOs, errores y consumidores.',
          logLevel:
            'Ajusta la verbosidad global. Convive con niveles por categoría y con los interruptores de logs HTTP.',
          consoleJson:
            'Controla el JSON inicial y activa LogSetup. En dev la consola es legible para humanos.',
          devLogFormat: 'Ajusta la lectura de la consola de desarrollo con JSON desactivado.',
          startupKeys:
            'Mantén los nombres alineados con el contrato que consume Fluent Bit. Se aplica al arranque.',
          startupException:
            'Cámbialo solo si el pipeline admite excepciones anidadas. El arranque usa un campo de texto.',
          startupExcluded: 'Añade o quita claves del arranque de acuerdo con el contrato del recolector.',
          startupDate: 'Coordina formato y zona con el parser del recolector y con el logger de runtime.',
          startupZone: 'Mantén UTC mientras el formato termine literalmente en Z.',
          startupService:
            'Cambia el nombre de la aplicación para conservar la misma identidad al arrancar y en ejecución.',
          startupInstance: 'Mantén el valor alineado con la instancia que resuelve LoggerConfig.',
          rawFormat: 'Conserva una salida de mensaje crudo porque el logger ya serializa cada línea.',
          rawHandler: 'Si renombras el handler, ajusta esta referencia a la vez.',
          rawParent:
            'Mantén el handler de línea cruda como única salida de structured para evitar doble JSON.',
          readerLevel: 'Ajusta la verbosidad del lector del cuerpo JSON para investigar deserialización.',
          jacksonLevel: 'Ajusta junto con la categoría del lector para investigar Jackson.',
          otelUsageLevel: 'Ajusta este nivel si investigas el uso del contexto de OpenTelemetry.',
          appLogLevel: 'Controla el detalle de los logs de aplicación en desarrollo.',
        },
      },
      events: {
        title: 'Eventos y jobs',
        preview: 'Relay y jobs activos',
        intro:
          'El relay entrega el outbox. Los jobs de negocio tienen un interruptor aparte. En %test ambos están apagados y se invocan desde los tests.',
        descriptions: {
          relay:
            'Apágalo si otra instancia con la misma base y los mismos handlers entrega los eventos. <code>publish</code> sigue escribiendo al outbox. <code>notify</code> se entrega en memoria.',
          jobsEnabled:
            'Apágalo donde los jobs de negocio deban correr en otro servicio. El relay puede seguir activo.',
          userStats:
            'Cambia la frecuencia del conteo de usuarios según carga y frescura. Aplica cuando JOBS_ENABLED permite ejecutar el job.',
        },
      },
      tracing: {
        title: 'Trazas',
        preview: 'Muestreo 1.0',
        intro:
          'Los spans se exportan por OTLP en prod. El repositorio fija el endpoint, no el backend que recibe las trazas.',
        descriptions: {
          otelEnabled:
            'Define si se activa OpenTelemetry. Coordina con exportación, muestreo y telemetría JDBC.',
          traceRatio:
            'Bájalo si necesitas muestrear menos trazas nuevas (0 a 1). Los hijos siguen al padre y el sampler descarta spans CLIENT sin padre.',
          traceEnvironment:
            'Etiqueta el entorno de los spans mediante deployment.environment. Alinéalo con la etiqueta environment del recolector de logs.',
          otlpEndpoint:
            'En prod pasa host:puerto del collector o backend compatible. El YAML ya agrega http://.',
          traceExporter:
            'Cámbialo en esos perfiles si necesitas exportar spans fuera del proceso durante el diagnóstico.',
          otelSdk:
            'Mantén el SDK activo si necesitas contexto local de trazas aunque el exportador esté en none.',
        },
      },
      shutdown: {
        title: 'Apagado',
        preview: 'Hasta 27 s',
        intro:
          'Con SIGTERM se pausa el scheduler y el relay deja de tomar filas. Tras la demora se rechazan peticiones nuevas (excepto health), se drenan las activas y luego las entregas. Al final se escriben los logs pendientes, con hasta 2 s más si la salida está atascada. La gracia del orquestador debe cubrir toda la secuencia y dejar margen.',
        descriptions: {
          shutdownDelay:
            'Súbelo si el balanceador tarda en retirar la réplica. Se suma al timeout, a los 5 s de entregas y a los 2 s de logs.',
          shutdownTimeout:
            'Cubre peticiones en curso. Si una saga puede agotar los 28 s de account, revisa sus timeouts o amplía la gracia y el tiempo de drenaje.',
          shutdownDelayEnabled:
            'Déjalo habilitado al construir el jar para que ShutdownSequence reciba el evento anterior a la espera. Se fija en build time.',
        },
      },
    },
    extra: 'Más ajustes del YAML',
    noAlias: 'Sin alias explícito',
    required: 'Requerido (prod)',
    hostFallback: 'HOSTNAME, nombre del host o unknown',
    grace:
      '<strong>Gracia de apagado.</strong> 30 s en ECS y Kubernetes. 10 s en Docker, Docker Swarm y Dokploy. Para cubrir los 27 s, aumenta la gracia de 10 s a al menos 30 s (<code>stop_grace_period: 30s</code> en Compose o en un stack de Swarm; <code>docker stop -t 30</code> en Docker). Los 5 s de entregas son compartidos por el relay y <code>notify</code> y están fijados en el código.',
    addClient: 'Agregar un cliente HTTP',
    addIntro:
      'Ejemplo para el <code>configKey="billing"</code> de <code>@RegisterRestClient</code>. Integra las claves en los bloques <code>quarkus</code> y <code>app</code> existentes.',
    debug: 'Depurar una integración',
    recipe: [
      'Activa solo el log del cliente que investigas, por ejemplo <code>HTTP_LOG_CLIENT_ACCOUNT=true</code>.',
      'Haz deploy con el cambio y reproduce la petición. Guarda el <code>X-Trace-Id</code> de la respuesta.',
      'En Loki, reemplaza <code>TRACE_ID</code> por ese ID. <code>trace_id</code> se filtra tras parsear el JSON.',
      'Vuelve a <code>false</code> y haz deploy para dejar de registrar ese cliente.',
    ],
  },
  versions: {
    title: 'Versiones y código',
    label: 'Proyecto',
    intro:
      'Esta guía documenta la API de <code>0.4.0</code>. Consulta las etiquetas y las notas de versión para comprobar qué artefactos están publicados.',
    changelog: 'Historial de cambios',
    releases: 'Versiones en GitHub',
    source: 'kotlin-utils · código fuente',
  },
  copy: {
    label: 'Copiar',
    copied: 'Copiado',
    success: 'Código copiado.',
    selected: 'Seleccionado',
    useSystem: 'Código seleccionado. Usa el comando de copiar del sistema.',
  },
} satisfies KotlinUtilsDict;
