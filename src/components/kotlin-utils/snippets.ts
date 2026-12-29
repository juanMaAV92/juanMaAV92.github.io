export function installSnippet(version: string): string {
  return `repositories {
    mavenCentral()
    maven {
        url = uri("https://maven.pkg.github.com/juanMaAV92/kotlin-utils")
        credentials {
            username = System.getenv("GITHUB_USERNAME")
            password = System.getenv("GITHUB_TOKEN")
        }
    }
}

dependencies {
    implementation("com.juanmaav:kotlin-utils:${version}")
}`;
}

export const snippets = {
  firstSaga: `import com.juanmaav.platform.logger.JsonStructuredLogger
import com.juanmaav.platform.saga.saga

fun main() {
    val log = JsonStructuredLogger("demo")
    val active = mutableSetOf<String>()
    val key = "request-1"

    val result = runCatching {
        saga("link_account", log) {
            step(
                "create_account",
                undo = { _: String? ->
                    active.remove(key)
                },
            ) {
                active.add(key)
                key
            }
            step("save_account") {
                error("Write failed")
            }
        }
    }

    check(result.isFailure)
    check(active.isEmpty())
}`,
  saga: `saga("link_account", logger, observer) {
    val id = step(
        "create_account",
        undo = { created: String? ->
            discard(user.id, created, key)
        },
    ) { accounts.create(key, user.email) }
    step("save_account") { save(user.id, id) }
}`,
  parallel: `val (account, preferences) =
    parallel.both(
        { user.accountId?.let(accounts::find) },
        { notifications.of(user.id) },
    )`,
  retry: `val text = retry(
    maxAttempts = 2,
    logger = logger,
) {
    java.nio.file.Files.readString(path)
}`,
  exception: `throw PlatformException(
    code = "USER_NOT_FOUND",
    message = "User not found",
    kind = ErrorKind.NOT_FOUND,
)`,
  validation: `validate(name) {
    check(value.isNotBlank()) {
        "Name is required"
    }
    check(value.length <= 80) {
        "Name is too long"
    }
}`,
  logger: `val logger = JsonStructuredLogger(
    serviceName = "users",
    traceProvider = traceProvider,
)

logger.info("user_created", "User saved")`,
  client: `quarkus:
  rest-client:
    billing:
      url: \${BILLING_URL:http://localhost:8091}
      connect-timeout: \${BILLING_CONNECT_TIMEOUT_MS:2000}
      read-timeout: \${BILLING_READ_TIMEOUT_MS:5000}

app:
  http-log:
    clients:
      billing:
        enabled: \${HTTP_LOG_CLIENT_BILLING:false}`,
  logql: `{service="kotlin-quarkus-blueprint"}
  | json
  | trace_id = "TRACE_ID"`,
};
