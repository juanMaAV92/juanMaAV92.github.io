export type Setting = [property: string, variable: string | null, value: string | null];

export const settings = {
  database: {
    main: {
      poolSize: ['quarkus.datasource.jdbc.max-size', 'DB_POOL_MAX_SIZE', '10'],
      admission: ['app.db.admission-timeout', 'DB_ADMISSION_TIMEOUT', '2S'],
      acquisition: ['quarkus.datasource.jdbc.acquisition-timeout', 'DB_ACQUISITION_TIMEOUT', '3S'],
      statement: [
        'quarkus.datasource.jdbc.additional-jdbc-properties.options',
        'DB_STATEMENT_TIMEOUT_MS',
        '10000 ms',
      ],
      transaction: [
        'quarkus.transaction-manager.default-transaction-timeout',
        'DB_TRANSACTION_TIMEOUT',
        '15S',
      ],
      migrations: ['quarkus.flyway.migrate-at-start', 'DB_MIGRATE_AT_START', 'true'],
    },
    extra: {
      dbKind: ['quarkus.datasource.db-kind', null, 'postgresql'],
      jdbcTelemetry: ['quarkus.datasource.jdbc.telemetry', null, 'true'],
      idleRemoval: ['quarkus.datasource.jdbc.idle-removal-interval', null, '5M'],
      maxLifetime: ['quarkus.datasource.jdbc.max-lifetime', null, '30M'],
      serverErrorDetail: [
        'quarkus.datasource.jdbc.additional-jdbc-properties.logServerErrorDetail',
        null,
        'false',
      ],
      schema: ['quarkus.hibernate-orm.schema-management.strategy', null, 'validate'],
      dbUser: ['quarkus.datasource.username', 'DB_USER', null],
      dbPassword: ['quarkus.datasource.password', 'DB_PASSWORD', null],
      dbUrl: [
        'quarkus.datasource.jdbc.url',
        'DB_HOST / DB_PORT / DB_NAME',
        'jdbc:postgresql://${DB_HOST}:${DB_PORT:5432}/${DB_NAME}',
      ],
    },
  },
  account: {
    main: {
      accountUrl: ['quarkus.rest-client.account.url', 'ACCOUNT_URL', 'http://localhost:8090'],
      accountConnect: [
        'quarkus.rest-client.account.connect-timeout',
        'ACCOUNT_CONNECT_TIMEOUT_MS',
        '2000 ms',
      ],
      accountRead: ['quarkus.rest-client.account.read-timeout', 'ACCOUNT_READ_TIMEOUT_MS', '5000 ms'],
      accountLogging: ['app.http-log.clients.account.enabled', 'HTTP_LOG_CLIENT_ACCOUNT', 'false'],
    },
    extra: {},
  },
  notification: {
    main: {
      notificationUrl: ['quarkus.rest-client.notification.url', 'NOTIFICATION_URL', 'http://localhost:8089'],
      notificationConnect: [
        'quarkus.rest-client.notification.connect-timeout',
        'NOTIFICATION_CONNECT_TIMEOUT_MS',
        '2000 ms',
      ],
      notificationRead: [
        'quarkus.rest-client.notification.read-timeout',
        'NOTIFICATION_READ_TIMEOUT_MS',
        '5000 ms',
      ],
      notificationLogging: [
        'app.http-log.clients.notification.enabled',
        'HTTP_LOG_CLIENT_NOTIFICATION',
        'false',
      ],
    },
    extra: {},
  },
  server: {
    main: {
      port: ['quarkus.http.port', null, '8080'],
      health: ['quarkus.smallrye-health.root-path', null, '/health'],
      httpIdle: ['quarkus.http.idle-timeout', 'HTTP_IDLE_TIMEOUT', '60s (prod)'],
      reusePort: ['quarkus.http.so-reuse-port', null, 'true (prod)'],
      inboundLogs: ['app.http-log.enabled', 'HTTP_LOG_ENABLED', 'true'],
      logHeaders: ['app.http-log.headers', 'HTTP_LOG_HEADERS', 'user-agent,content-type'],
      errorBody: ['app.http-log.error-body', 'HTTP_LOG_ERROR_BODY', 'false'],
      errorBodyLimit: ['app.http-log.error-body-max-bytes', 'HTTP_LOG_ERROR_BODY_MAX_BYTES', '2048'],
      logAsync: ['quarkus.log.handler.console."structured-json".async.enabled', 'LOG_ASYNC_ENABLED', 'true'],
      logQueue: ['quarkus.log.handler.console."structured-json".async.queue-length', 'LOG_ASYNC_QUEUE_LENGTH', '1024'],
      logOverflow: ['quarkus.log.handler.console."structured-json".async.overflow', 'LOG_ASYNC_OVERFLOW', 'block'],
    },
    extra: {
      coreThreads: ['quarkus.thread-pool.core-threads', 'QUARKUS_THREAD_POOL_CORE', '4 (prod)'],
      maxThreads: ['quarkus.thread-pool.max-threads', 'QUARKUS_THREAD_POOL_MAX', '32 (prod)'],
      queueSize: ['quarkus.thread-pool.queue-size', 'QUARKUS_THREAD_POOL_QUEUE', '512 (prod)'],
      appName: ['quarkus.application.name', null, 'kotlin-quarkus-blueprint'],
      instance: ['app.instance', 'HOSTNAME', null],
      jsonNaming: ['quarkus.jackson.property-naming-strategy', null, 'SNAKE_CASE'],
      logLevel: ['quarkus.log.level', null, 'INFO / DEBUG (dev)'],
      consoleJson: ['quarkus.log.console.json.enabled', null, 'true / false (dev)'],
      devLogFormat: ['quarkus.log.console.format', null, '%d{HH:mm:ss} %-5p [%c{2.}] %s%e%n (dev)'],
      startupKeys: [
        'quarkus.log.console.json.key-overrides',
        null,
        'timestamp=time,logger-name=logger,thread-name=thread,stack-trace=stack_trace',
      ],
      startupException: ['quarkus.log.console.json.exception-output-type', null, 'formatted'],
      startupExcluded: [
        'quarkus.log.console.json.excluded-keys',
        null,
        'sequence,loggerClassName,mdc,ndc,hostName,processName,processId,threadId',
      ],
      startupDate: ['quarkus.log.console.json.date-format', null, "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"],
      startupZone: ['quarkus.log.console.json.zone-id', null, 'UTC'],
      startupService: [
        'quarkus.log.console.json.additional-field.service.value',
        null,
        '${quarkus.application.name}',
      ],
      startupInstance: ['quarkus.log.console.json.additional-field.instance.value', null, '${app.instance}'],
      rawFormat: ['quarkus.log.handler.console."structured-json".format', null, '%m%n'],
      rawHandler: ['quarkus.log.category.structured.handlers', null, 'structured-json'],
      rawParent: ['quarkus.log.category.structured.use-parent-handlers', null, 'false'],
      readerLevel: [
        'quarkus.log.category."io.quarkus.resteasy.reactive.jackson.runtime.serialisers.ServerJacksonMessageBodyReader".level',
        null,
        'WARN',
      ],
      jacksonLevel: ['quarkus.log.category."com.fasterxml.jackson.databind".level', null, 'WARN'],
      otelUsageLevel: ['quarkus.log.category."io.opentelemetry.usage".level', null, 'ERROR'],
      appLogLevel: ['quarkus.log.category."com.juanmaav".level', null, 'DEBUG (dev)'],
    },
  },
  events: {
    main: {
      relay: ['app.events.relay.enabled', 'OUTBOX_RELAY_ENABLED', 'true'],
      jobsEnabled: ['app.jobs.enabled', 'JOBS_ENABLED', 'true'],
      userStats: ['app.jobs.user-stats.every', null, '5m'],
    },
    extra: {},
  },
  tracing: {
    main: {
      otelEnabled: ['quarkus.otel.enabled', null, 'true'],
      traceRatio: ['app.tracing.ratio', 'OTEL_TRACES_RATIO', '1.0'],
      traceEnvironment: ['quarkus.otel.resource.attributes', 'ENVIRONMENT', 'dev / prod'],
      otlpEndpoint: [
        'quarkus.otel.exporter.otlp.endpoint',
        'OTEL_TRACE_EXPORTER_ENDPOINT',
        'http://localhost:4317 (prod)',
      ],
      traceExporter: ['quarkus.otel.traces.exporter', null, 'none (dev, test)'],
      otelSdk: ['quarkus.otel.sdk.disabled', null, 'false (dev)'],
    },
    extra: {},
  },
  shutdown: {
    main: {
      shutdownDelay: ['quarkus.shutdown.delay', 'SHUTDOWN_DELAY', '0S'],
      shutdownTimeout: ['quarkus.shutdown.timeout', 'SHUTDOWN_TIMEOUT', '20S'],
      shutdownDelayEnabled: ['quarkus.shutdown.delay-enabled', null, 'true'],
    },
    extra: {},
  },
} satisfies Record<string, { main: Record<string, Setting>; extra: Record<string, Setting> }>;

export type GroupId = keyof typeof settings;

export type ConfigGroups = {
  [G in GroupId]: {
    title: string;
    preview: string;
    intro: string;
    descriptions: Record<keyof (typeof settings)[G]['main'] | keyof (typeof settings)[G]['extra'], string>;
  };
};
