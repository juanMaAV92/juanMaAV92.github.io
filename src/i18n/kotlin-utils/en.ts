import type { KotlinUtilsDict } from './types';

export default {
  meta: {
    title: 'kotlin-utils · Documentation',
    description: 'kotlin-utils 0.4.0 quick start, API reference, and Quarkus blueprint configuration.',
  },
  nav: {
    topSection: 'Overview',
    index: 'On this page',
    menu: 'Index',
    skip: 'Skip to content',
    top: 'Back to top',
    code: 'Source',
  },
  hero: {
    label: 'Library for Kotlin/JVM',
    lede: 'Coordinate work, compensate failures and follow requests across your Kotlin services.',
    start: 'Get started',
    blueprint: 'See the Quarkus example',
    sagaLabel: 'Saga · example',
    statuses: ['Done', 'Failed', 'Undone'],
    outcome: 'The saga rethrows the save error.',
  },
  install: {
    title: 'Installation',
    label: 'First',
    requirements: 'Requirements',
    runtime: 'Runtime',
    dependency: 'Dependency',
    setup: 'Gradle',
    credentials:
      'Set <code>GITHUB_USERNAME</code> and <code>GITHUB_TOKEN</code> in your Gradle environment. Use a token with <code>read:packages</code> and access to the GitHub Packages artifact.',
    logging:
      'To see logs outside Quarkus, add an SLF4J 2.0 backend at runtime. With Logback, configure the <code>structured</code> category to write with <code>%msg%n</code>.',
  },
  concepts: {
    title: 'Concepts',
    label: 'Before you start',
    intro:
      'The concepts and the flow use one example: placing an order. Stock is reserved in one service, the card is charged in another, and the order is saved in your database.',
    saga: {
      title: 'What is a saga',
      body: [
        'A <strong>saga</strong> is an operation with several steps where completed work can be undone. If a step fails, the previous ones are undone, last to first.',
        'Inside a single database you do not need one: the transaction reverts everything. But a <code>rollback</code> cannot return a charge another service already made. That takes another call, and that action is called a <strong>compensation</strong>.',
      ],
    },
    figure: {
      caption: 'Saving fails after the reservation and the charge',
      forward: 'Runs',
      back: 'Undone',
      failed: 'fails',
      description:
        'reserve_stock and charge_card run. Then save_order fails. The saga undoes charge_card, then reserve_stock, and rethrows the error of save_order.',
    },
    step: {
      title: 'Step, run and undo',
      intro: 'A <strong>step</strong> is a named part of the saga. Its name is what you see in logs and traces. It can be a class or a lambda.',
      terms: [
        ['run', 'The work of the step. It takes an input and returns a result, which you can pass to the next step.'],
        ['undo', 'Reverts what <code>run</code> did. Only steps that change something outside your transaction have one. Reading or validating needs none.'],
      ],
      key: '<strong><code>undo</code> also runs when its own step fails.</strong> If the charge times out, you cannot tell whether it happened. So send an <strong>idempotency key</strong> chosen before the call, such as the order id: it lets you cancel even if the answer never arrived.',
    },
    bus: {
      title: 'Event bus',
      body: 'Not everything has to finish before you respond. With the <strong>event bus</strong>, the order announces that something happened, and one or more <em>handlers</em> react after the commit, on another thread. The bus comes with the Quarkus blueprint, not with the library.',
      columns: ['Function', 'Guarantee', 'Example'],
      rows: [
        ['events.publish', 'Stored with your data and delivered at least once, with retries.', 'Send the confirmation email'],
        ['events.notify', 'Kept in memory, with a single attempt. It can be lost.', 'Refresh a screen'],
      ],
    },
    outbox: {
      title: 'Outbox',
      body: [
        'The <strong>outbox</strong> is the table where <code>publish</code> stores the event, in the same transaction as your data. Either both are saved or neither is: no order without its email, and no email for an order that does not exist.',
        'After the commit, a process reads the table and delivers each event. If the service goes down, it resumes on restart. An event can arrive more than once, so the handler has to tolerate repeats.',
      ],
    },
    choose: {
      title: 'Which one to use',
      columns: ['Situation', 'Use'],
      rows: [
        ['Everything happens in your database', 'A transaction. In the blueprint, <code>tx.write</code>'],
        ['You change something in another service and something later can fail', '<code>saga</code>'],
        ['Several calls that do not depend on each other', '<code>Parallel</code>, alone or inside a saga'],
        ['It can happen later but must not be lost', '<code>events.publish</code>'],
        ['It can happen later and may be lost', '<code>events.notify</code>'],
      ],
    },
  },
  flow: {
    title: 'Build a flow',
    label: 'Step by step',
    intro: 'The order, from separate steps to the complete flow.',
    steps: {
      'write-steps': {
        title: 'Write the steps',
        body: 'Each step is a class with its dependencies in the constructor. Implement <code>Step</code> when there is nothing to undo, or <code>UndoableStep</code> when there is. The types are the input and the result.',
        note: '<code>output</code> is <code>null</code> if <code>run</code> failed. That is why the reservation is released by order id and not by its result.',
      },
      'order-steps': {
        title: 'Put them in order',
        body: 'Calling <code>step</code> runs the step right there, so the order is the order of the lines. Each result is a typed variable: if a step needs a value that does not exist yet, it does not compile.',
        note: 'If <code>saveOrder</code> fails, the charge and the reservation are undone and <code>placeOrder</code> throws that same error. <code>checkCustomer</code> has no <code>undo</code> and is skipped. Between steps you can use <code>if</code>, loops or any Kotlin code.',
      },
      'parallel-steps': {
        title: 'Run steps in parallel',
        body: 'When two steps do not depend on each other, put them in <code>Parallel</code> inside the saga. The flow continues once both finish.',
        note: 'If one fails, the other is interrupted and the saga undoes both.',
      },
      'async-work': {
        title: 'Leave work for later',
        body: 'The email should neither delay nor undo the order. The last step saves the order and publishes the event in the same transaction. The handler receives it afterwards, with retries.',
        note: 'Publish inside the transaction of the last step. The saga does not undo an event that is already stored.',
      },
      'inline-step': {
        title: 'Short steps without a class',
        body: 'For a line or two, a lambda is enough. Both forms can be mixed in the same saga, and this one accepts <code>undo</code> too.',
      },
      'first-saga': {
        title: 'Try it end to end',
        body: 'This program only needs the library. It reserves in memory, fails while saving and checks that the reservation was undone.',
        note: '<strong>Limit.</strong> Undos live in memory: if the process dies halfway, nothing is compensated. If an <code>undo</code> fails, it is logged, attached as <code>suppressed</code> to the original error, and the rest continue.',
      },
    },
  },
  reference: {
    title: 'Reference',
    label: 'Library',
    intro:
      'Configure <strong>kotlin-utils</strong> with Kotlin arguments. The consuming service owns <code>application.yml</code>.',
    parameters: 'Parameters and defaults',
    tasks: {
      saga: {
        title: 'Sagas',
        intro:
          'The saga registers each <code>undo</code> before running the step and runs it even if that step fails partway. When the action fails, the <code>undo</code> receives <code>null</code>.',
        integration:
          '<code>LinkAccountUseCase</code> orders the steps <code>CreateAccount</code> and <code>SaveAccount</code>, and injects <code>OtelStepObserver</code> and the logger. If saving fails, the saga unlinks the account when the ID is known and deletes it by idempotency key, even if creation never answered.',
        parameters: [
          ['saga · name / logger / block', 'Required. The name identifies the failure in logs.'],
          [
            'saga · observer',
            '<code>StepObserver.NONE</code>. Connect tracing to observe steps and <code>undo &lt;name&gt;</code>.',
          ],
          [
            'step · step / input',
            'Required. Runs a <code>Step</code> or an <code>UndoableStep</code> with that input and returns its result.',
          ],
          [
            'step · name / action / undo',
            '<code>name</code> and <code>action</code> are required. <code>undo = null</code>. When supplied, it receives the step result or <code>null</code> if the action failed.',
          ],
        ],
      },
      parallel: {
        title: 'Concurrency with Parallel',
        intro:
          'Run blocking work on virtual threads. The first failure interrupts sibling tasks and is rethrown once all tasks finish. A task that ignores interruption delays the return.',
        integration:
          '<code>ConcurrencyConfig</code> propagates OpenTelemetry context and rejects calls from inside a transaction. Profile assembly reads from the database first, then makes the HTTP calls.',
        parameters: [
          [
            'Parallel · propagator',
            '<code>ContextPropagator.NONE</code>. New threads inherit no <code>ThreadLocal</code>, including the trace and MDC. Supply a propagator to carry that context.',
          ],
          ['both · a / b', 'Two required functions. Returns a <code>Pair</code> in that order.'],
          [
            'map · items / concurrency / block',
            'Required. <code>concurrency ≥ 1</code> caps active tasks. Results preserve input order.',
          ],
        ],
      },
      retry: {
        title: 'Retries',
        intro:
          'Retry operations that are safe to repeat. The default predicate accepts <code>IOException</code> and HTTP 408, 429, 502, 503 and 504. Interruption stops retries.',
        integration:
          '<code>IdempotentCalls</code> uses two attempts, a logger and its own predicate for translated failures. It covers timeouts, HTTP 408/429, 5xx and failures with no usable response.',
        parameters: [
          [
            'maxAttempts / block',
            '<code>3</code> total attempts, including the first. The block is required.',
          ],
          [
            'initialDelay / factor / maxDelay',
            '<code>100 ms</code> / <code>2.0</code> / <code>10 s</code>. Control exponential backoff and its cap. A negative duration, or a <code>factor</code> that is not positive and finite, throws <code>IllegalArgumentException</code> before the first attempt.',
          ],
          [
            'jitter / random',
            '<code>true</code> / <code>Random.Default</code>. Picks a wait between zero and the current delay.',
          ],
          [
            'retryIf / logger',
            '<code>::isTransient</code> / <code>null</code>. The default predicate excludes HTTP 500.',
          ],
          [
            'sleep',
            '<code>Thread.sleep(it.toJavaDuration())</code>. Replace in tests to check backoff without sleeping.',
          ],
        ],
      },
      exception: {
        title: 'Typed errors',
        intro:
          'Identify errors with a stable <code>code</code> and classify them with <code>ErrorKind</code>. An HTTP adapter can map the kind to a status and use <code>toErrorResponse()</code> as the response body: it has <code>code</code>, <code>messages</code> and <code>details</code>, which is <code>null</code> when empty.',
        integration:
          '<code>PlatformExceptionMapper</code> maps <code>NOT_FOUND</code> to 404, <code>CONFLICT</code> to 409 and <code>UNAVAILABLE</code> to 503, for example. Use <code>HttpException</code> for failures received from downstream services.',
        parameters: [
          [
            'PlatformException',
            '<code>code</code> and <code>messages</code> required. <code>kind = INTERNAL</code>, <code>details = emptyMap()</code>, <code>cause = null</code>. The single <code>message</code> overload uses empty details.',
          ],
          [
            'HttpException',
            '<code>code</code> and <code>messages</code> required. <code>httpStatus = 500</code>, <code>details = emptyMap()</code>, <code>cause = null</code>. Status determines <code>kind</code>. The single-message overload uses empty details.',
          ],
          [
            'ForbiddenException / UnauthorizedException',
            'HTTP <code>403</code> / <code>401</code>, messages <code>Insufficient permissions</code> / <code>Authentication required</code>, and <code>details = emptyMap()</code>.',
          ],
        ],
      },
      validation: {
        title: 'Validation',
        intro:
          'Collect messages from every failed <code>check</code>. A single <code>PlatformException</code> contains them all with code <code>VALIDATION_FAILED</code> and kind <code>VALIDATION</code>.',
        integration:
          'Create and update use cases call <code>UserRules</code> before opening a transaction. The mapper translates validation failures to HTTP 400.',
        parameters: [
          [
            'validate · value / block',
            'Both are required. <code>value</code> may be <code>null</code> when the type permits it.',
          ],
          [
            'check · condition / message',
            'Both are required. The <code>message</code> function runs only if the condition is false.',
          ],
        ],
      },
      logger: {
        title: 'JSON logging',
        intro:
          'Emit one flat JSON line per event through the SLF4J <code>structured</code> category. Route the raw message, add <code>trace_id</code> and <code>span_id</code> from active context, and filter in Loki after <code>| json</code>.',
        integration:
          '<code>LoggerConfig</code> uses the app name, OpenTelemetry and personal-data masking. <code>LogSetup</code> keeps one JSON object per line once the app starts.',
        parameters: [
          [
            'serviceName / traceProvider',
            'The name is required. <code>traceProvider = null</code>. With no active trace, a <code>traceId</code> attribute is promoted to <code>trace_id</code>.',
          ],
          [
            'redactor / levelCase',
            '<code>DefaultRedactor</code> / <code>LevelCase.LOWER</code>. The redactor masks sensitive keys such as <code>password</code>, <code>token</code>, <code>cookie</code>, <code>credential</code> and <code>api_key</code>, including keys inside nested maps and lists. Custom objects are written using <code>toString()</code>. Their fields are outside this masking.',
          ],
          [
            'clock / instance',
            '<code>Clock.systemUTC()</code> / <code>System.getenv("HOSTNAME")</code>. The instance field is omitted if <code>null</code>.',
          ],
          [
            'info / warn / debug / fatal / error',
            '<code>step</code> and <code>message</code> required. <code>attributes = emptyMap()</code> and, for <code>error</code>, <code>error = null</code>. Each line has a fixed <code>15,000 UTF-8 byte</code> cap.',
          ],
          [
            'contractLine · traceId / spanId / error / time',
            'Builds a line for logging integrations. The first three default to <code>null</code> and <code>time = clock.instant()</code>. Requires <code>level</code>, <code>step</code>, <code>message</code>, <code>loggerName</code>, <code>threadName</code> and <code>threadId</code>.',
          ],
        ],
      },
    },
    context: 'Context propagation',
  },
  compatibility: {
    title: 'Compatibility',
    label: 'Environment',
    intro:
      'The artifact requires JVM 25 and is built with Kotlin 2.4.10. Quarkus is the example integration. You can use the library from any compatible JVM application and wire SLF4J or OpenTelemetry in the adapter.',
    upgradeTitle: 'From 0.3.1 to 0.4.0',
    upgrade: 'Errors have the same format as in go-utils. They no longer carry the time: it is in the log and in the trace.',
    upgradeRows: [
      ['Fourth parameter of <code>PlatformException</code>: <code>timestamp</code>', 'Gone. <code>details</code> takes its place'],
      ['<code>ErrorResponse</code> and <code>HttpErrorResponse</code> with <code>timestamp</code>', 'No <code>timestamp</code>'],
      ['Empty <code>details</code> in the response: <code>{}</code>', '<code>null</code>'],
      ['<code>validate</code> added <code>details.target</code>, the name of an internal class', 'No longer added'],
    ],
    migrationTitle: 'Coming from FlowEngine (0.2.x)',
    migration:
      '0.3 replaces the coroutine flow engine. <code>retry</code> now blocks the thread.',
    columns: ['Before', 'Now'],
    rows: [
      ['<code>flow(context, logger) { … }</code>', '<code>saga("name", logger) { … }</code>'],
      ['<code>Step</code> with <code>execute</code>', '<code>Step</code> with <code>run</code>'],
      ['<code>onFailure</code>', '<code>undo</code> in <code>UndoableStep</code>. It also runs when its own step fails.'],
      ['<code>parallel { step(A); step(B) }</code>', '<code>parallel.both({ step(a, x) }, { step(b, y) })</code>, or <code>map</code> for a list'],
      ['<code>asyncStep(X)</code>', '<code>events.publish</code> or <code>events.notify</code>, from the blueprint'],
      ['Shared <code>FlowContext</code>', 'The input and result of each step'],
      ['Timeout per step', 'The timeout of the client the step calls'],
    ],
  },
  blueprint: {
    title: 'Quarkus example',
    label: 'Blueprint',
    intro:
      'A PostgreSQL-backed users service with short transactions, HTTP calls outside transactions and events after commit.',
  },
  diagram: {
    title: 'Request path',
    entry: ['Request', 'HTTP filters', 'Controller', 'Use case'],
    filterHint: 'Shutdown admission · X-Trace-Id on the response',
    transaction: 'Database admission + transaction',
    duringWrite: 'Within a write',
    database: 'PostgreSQL · data and outbox',
    readEnds: 'After the read closes',
    afterCommit: 'After commit',
    relay: 'Relay delivers publish',
    notify: 'notify delivers in memory',
    notifyNote:
      'Outside a transaction, <code>notify</code> starts immediately. Its deliveries live in memory and run once.',
    http: 'Parallel · HTTP outside the transaction',
    account: 'Linked account',
    preferences: 'Preferences',
    logs: 'Logs',
    traces: 'Traces',
    telemetry: 'Telemetry from requests and deliveries',
    description: [
      'The request passes through the HTTP filters, controller and use case. The filters manage shutdown admission and add <code>X-Trace-Id</code> to the response when a trace is active.',
      'Database admission happens before the transaction starts. PostgreSQL stores the data and outbox entries from <code>publish</code> in the same write transaction. After commit, the relay delivers the persisted events.',
      '<code>notify</code> delivers in memory after commit when called in a transaction. It starts immediately when called outside a transaction.',
      'The profile use case closes its read transaction before <code>Parallel.both</code> fetches the linked account, if any, and notification preferences over HTTP.',
      'Logs go from stdout through Fluent Bit to Loki. OpenTelemetry sends production traces to the configured OTLP endpoint.',
    ],
    routes: [
      'Validates with <code>UserRules</code>. <code>tx.write</code> inserts the user and calls <code>publish</code>. The relay delivers the audit and welcome events.',
      '<code>tx.read</code> loads the user. <code>Parallel.both</code> interrupts the other task if either HTTP task fails.',
      '<code>tx.read</code> loads the user. A saga creates the remote account over HTTP, saves the link with <code>tx.write</code>, and compensates if saving fails.',
    ],
  },
  config: {
    nav: 'YAML configuration',
    title: 'Blueprint configuration',
    label: 'application.yml',
    intro:
      'Open a topic to see the YAML path, declared environment variable, default and when to tune it. Settings for <code>prod</code>, <code>dev</code> and <code>%test</code> are marked where applicable.',
    budgets: [
      {
        title: 'Database · defaults',
        label: 'Admission < statement < transaction',
        value: '2 s < 10 s < 15 s',
      },
      {
        title: 'Shutdown · up to 27 s by default',
        label: 'Delay + requests + deliveries + logs',
        value: '0 s + 20 s + 5 s + 2 s',
      },
    ],
    groups: {
      database: {
        title: 'Database and transactions',
        preview: '2 s → 10 s → 15 s',
        intro:
          'Admission happens before the transaction starts. Health checks and startup processes share the pool.',
        descriptions: {
          poolSize:
            "Size for PostgreSQL's connection limit and replica count. The app admits max(1, pool − 1) concurrent outer transactions.",
          admission: 'Queue wait before a 503 DATABASE_BUSY. Keep it below the statement limit.',
          acquisition:
            'Change if getting a pool connection needs more time. This is a separate wait and also maps to DATABASE_BUSY on expiry.',
          statement:
            'Sets PostgreSQL statement_timeout. Raise it for legitimate slow queries, within the JTA timeout.',
          transaction:
            'Caps the whole transaction, which may run multiple statements. Coordinate with the statement limit and HTTP budget.',
          migrations:
            'Disable when migrations run in a separate deployment step. The schema must be ready for Hibernate validation.',
          dbKind: 'Change only with the driver, migrations and PostgreSQL-specific settings.',
          jdbcTelemetry: 'Controls JDBC spans. Adjust alongside sampling to reduce instrumentation.',
          idleRemoval: 'Adjust idle connection cleanup if you need to free connections sooner.',
          maxLifetime:
            'Adjust if a proxy or the database closes connections sooner. Coordinate with idle removal.',
          serverErrorDetail:
            'Keep this in production to avoid exposing PostgreSQL row data in exception logs or spans.',
          schema:
            'Review migration ownership before changing the strategy. validate checks the schema at startup.',
          dbUser:
            'PostgreSQL user in prod. Grant schema permissions and migration permissions when Flyway runs.',
          dbPassword: 'Set as a production secret for the configured user.',
          dbUrl: 'In prod, host and database name are required. The port defaults to 5432.',
        },
      },
      account: {
        title: 'HTTP client · account',
        preview: '8090 · 2 s / 5 s',
        intro:
          'Creates, deletes and reads accounts. Creation and compensation allow up to two attempts each. Their combined nominal HTTP budget is 28 s (4 × (2 + 5)), plus retry and database time.',
        descriptions: {
          accountUrl:
            "Point to the environment's account service. The %test base value is http://localhost:1.",
          accountConnect:
            'Adjust when opening the connection genuinely takes longer. Like the read timeout, this applies per attempt.',
          accountRead: 'Tune to service latency. Recalculate saga and shutdown budgets if you raise it.',
          accountLogging:
            'Turn on while investigating account, then turn it off. Independent of inbound logging.',
        },
      },
      notification: {
        title: 'HTTP client · notification',
        preview: '8089 · 2 s / 5 s',
        intro:
          'Reads preferences for the profile and sends the welcome message from the outbox. Each attempt has its own limits, while outbox delivery has a separate lifecycle.',
        descriptions: {
          notificationUrl:
            "Point to the environment's notification service. The %test base value is http://localhost:1.",
          notificationConnect:
            'Tune connection establishment. Combine it with the read timeout when estimating a profile or delivery budget.',
          notificationRead:
            'Tune to preference or delivery latency. Profile assembly waits for both Parallel tasks to finish.',
          notificationLogging:
            'Turn on to investigate preferences or deliveries. Account and inbound logging are independent.',
        },
      },
      server: {
        title: 'HTTP server and request logs',
        preview: 'Port 8080 · inbound on',
        intro:
          '<code>HTTP_LOG_ENABLED</code> controls incoming request logs. Each HTTP client has its own <code>app.http-log.clients.&lt;configKey&gt;.enabled</code> setting, off by default.',
        descriptions: {
          port: 'Change for port conflicts or deployment needs. Update the proxy and health checks as well.',
          health: 'When moving it, update probes and check health exclusions in logs and shutdown admission.',
          httpIdle: 'Controls idle server connections. Coordinate it with the load balancer.',
          reusePort:
            'Allows reuse of the listening port in production. Check whether the deployment environment supports it.',
          inboundLogs: 'Logs incoming requests, excluding <code>/health</code>.',
          logHeaders:
            'Narrow or expand the allowlist for diagnosis. Credentials are excluded even when listed, and a header with a secret in its name or value is hidden.',
          errorBody:
            'Enable temporarily to log, when the status is 4xx or 5xx, the JSON received by incoming requests and the JSON sent and received by the clients whose log is on. Only credentials and email addresses are masked.',
          errorBodyLimit:
            'Caps body capture when <code>error-body</code> is enabled. The full line has a 15,000 UTF-8 byte limit.',
          logAsync:
            'Application lines go to a queue and another thread writes them, so a request does not wait for the console. An abrupt kill loses what is still queued.',
          logQueue: 'Raise it for bursts of logs. It also raises what an abrupt kill can lose.',
          logOverflow:
            'With <code>block</code>, callers wait when the queue is full and no line is lost; HTTP lines are dropped, and counted, once 10,000 are pending. <code>discard</code> favours latency and drops them.',
          coreThreads: 'Size the Quarkus pool minimum for the workload. Coordinate with the maximum.',
          maxThreads:
            'Adjust if Quarkus-managed work saturates the pool. Parallel uses its own virtual threads.',
          queueSize: 'Tune the pool queue alongside pool size and acceptable latency.',
          appName:
            'Rename when bootstrapping a service. It feeds the service log field; align the collector label.',
          instance:
            'The ConfigSource uses HOSTNAME when available. Keep a per-replica identity for filtering without adding Loki labels.',
          jsonNaming: 'Change only when the JSON contract changes. Review DTOs, errors and consumers.',
          logLevel: 'Set global verbosity. Category levels and HTTP log switches also apply.',
          consoleJson: 'Controls startup JSON and enables LogSetup. Dev uses human-readable console output.',
          devLogFormat: 'Tune console readability in development with JSON disabled.',
          startupKeys: 'Keep startup field names aligned with the Fluent Bit contract.',
          startupException:
            'Change only if the pipeline accepts nested exceptions. Startup uses a text field.',
          startupExcluded: 'Adjust startup fields to match the collector contract.',
          startupDate: 'Coordinate format and timezone with the collector parser and runtime logger.',
          startupZone: 'Keep UTC while the format ends with a literal Z.',
          startupService: 'Change the application name to use the same identity at startup and runtime.',
          startupInstance: 'Keep it aligned with the instance resolved by LoggerConfig.',
          rawFormat: 'Keep raw message output because the logger already serializes each line.',
          rawHandler: 'Update this reference when renaming the handler.',
          rawParent: 'Keep the raw-line handler as the sole structured output to avoid double JSON.',
          readerLevel: 'Tune JSON body reader verbosity when investigating deserialization.',
          jacksonLevel: 'Tune alongside the reader category to investigate Jackson.',
          otelUsageLevel: 'Adjust this level when diagnosing OpenTelemetry context use.',
          appLogLevel: 'Controls application log detail in development.',
        },
      },
      events: {
        title: 'Events and jobs',
        preview: 'Relay and jobs on',
        intro:
          'The relay delivers the outbox. Business jobs have a separate switch. In %test both are off and tests invoke them directly.',
        descriptions: {
          relay:
            'Disable it if another instance using the same database and handlers delivers events. <code>publish</code> still writes to the outbox. <code>notify</code> delivers in memory.',
          jobsEnabled: 'Disable where business jobs belong to another service. The relay can stay on.',
          userStats:
            'Tune the user count frequency for load and freshness. Applies when JOBS_ENABLED allows the job.',
        },
      },
      tracing: {
        title: 'Tracing',
        preview: 'Sampling 1.0',
        intro:
          'Production spans go out over OTLP. The repository sets the endpoint. The receiving tracing backend is a deployment choice.',
        descriptions: {
          otelEnabled:
            'Controls OpenTelemetry activation. Coordinate with export, sampling and JDBC telemetry.',
          traceRatio:
            'Lower to sample fewer new traces (0 to 1). Children follow their parent and the sampler drops parentless CLIENT spans.',
          traceEnvironment:
            "Sets deployment.environment on spans. Align it with the log collector's environment label.",
          otlpEndpoint:
            'In prod pass the collector or compatible backend host:port. YAML already adds http://.',
          traceExporter:
            'Change in those profiles when diagnosis requires exporting spans out of the process.',
          otelSdk:
            'Keep the SDK active when local tracing context is needed even with the exporter set to none.',
        },
      },
      shutdown: {
        title: 'Shutdown',
        preview: 'Up to 27 s',
        intro:
          'On SIGTERM the scheduler pauses and the relay stops taking rows. After the delay, new requests are refused except health, active requests drain, then deliveries drain. Pending logs are written last, with up to 2 s more if the output is stuck. The orchestrator grace period must cover the whole sequence with headroom.',
        descriptions: {
          shutdownDelay:
            'Raise if the load balancer takes time to remove the replica. Adds to the timeout, the 5 s for deliveries and the 2 s for logs.',
          shutdownTimeout:
            'Budget for active requests. If a saga can use the full 28 s account budget, review client timeouts or increase the grace period and drain time.',
          shutdownDelayEnabled:
            'Leave enabled when building the jar so ShutdownSequence receives the event before waiting. This is a build-time setting.',
        },
      },
    },
    extra: 'More YAML settings',
    noAlias: 'No explicit alias',
    required: 'Required (prod)',
    hostFallback: 'HOSTNAME, host name, or unknown',
    grace:
      '<strong>Shutdown grace.</strong> 30 s in ECS and Kubernetes. 10 s in Docker, Docker Swarm and Dokploy. To cover the 27 s, increase a 10 s grace period to at least 30 s (<code>stop_grace_period: 30s</code> in Compose or a Swarm stack; <code>docker stop -t 30</code> in Docker). The 5 s delivery budget is shared by the relay and <code>notify</code> and fixed in code.',
    addClient: 'Add an HTTP client',
    addIntro:
      'Example for <code>@RegisterRestClient</code> with <code>configKey="billing"</code>. Merge the keys into the existing <code>quarkus</code> and <code>app</code> blocks.',
    debug: 'Debug an integration',
    recipe: [
      'Enable logging only for the client you’re investigating, for example <code>HTTP_LOG_CLIENT_ACCOUNT=true</code>.',
      'Redeploy and reproduce the request. Save the response <code>X-Trace-Id</code>.',
      'In Loki, replace <code>TRACE_ID</code> with that ID. Filter <code>trace_id</code> after parsing JSON.',
      'Set the switch back to <code>false</code> and redeploy to stop logging that client.',
    ],
  },
  versions: {
    title: 'Versions and source',
    label: 'Project',
    intro:
      'This guide documents the <code>0.4.0</code> API. Check tags and release notes to see which artifacts are published.',
    changelog: 'Changelog',
    releases: 'GitHub releases',
    source: 'kotlin-utils · source code',
  },
  copy: {
    label: 'Copy',
    copied: 'Copied',
    success: 'Code copied.',
    selected: 'Selected',
    useSystem: 'Code selected. Use the system copy command.',
  },
} satisfies KotlinUtilsDict;
