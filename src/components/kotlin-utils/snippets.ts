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
  writeSteps: `class CheckCustomer(private val customers: CustomerClient) : Step<Order, Customer> {
    override val name = "check_customer"

    override fun run(input: Order): Customer = customers.find(input.customerId)
}

class ReserveStock(private val stock: StockClient) : UndoableStep<Order, Reservation> {
    override val name = "reserve_stock"

    override fun run(input: Order): Reservation =
        stock.reserve(key = input.id, items = input.items)

    override fun undo(input: Order, output: Reservation?) =
        stock.release(key = input.id)
}`,
  orderSteps: `fun placeOrder(order: Order): Receipt =
    saga("place_order", logger) {
        val customer = step(checkCustomer, order)
        step(reserveStock, order)
        val receipt = step(chargeCard, Charge(order, customer))
        step(saveOrder, SaveOrder.Input(order, receipt))
        receipt
    }`,
  parallelSteps: `val (stock, courier) =
    parallel.both(
        { step(reserveStock, order) },
        { step(reserveCourier, order) },
    )`,
  asyncWork: `class SaveOrder(
    private val tx: Transactions,
    private val orders: OrderRepository,
    private val events: Events,
) : Step<SaveOrder.Input, Unit> {
    data class Input(val order: Order, val receipt: Receipt)

    override val name = "save_order"

    override fun run(input: Input) =
        tx.write {
            orders.insert(input.order, input.receipt)
            events.publish(OrderPlaced(input.order.id))
        }
}

class SendConfirmation(private val mailer: Mailer) : EventHandler<OrderPlaced> {
    override val name = "send-confirmation"
    override val event = OrderPlaced::class

    override fun handle(event: OrderPlaced, delivery: Delivery) =
        mailer.orderConfirmed(event.orderId, key = delivery.id)
}`,
  inlineStep: `val customer = step("check_customer") {
    customers.find(order.customerId)
}`,
  firstSaga: `import com.juanmaav.platform.logger.JsonStructuredLogger
import com.juanmaav.platform.saga.Step
import com.juanmaav.platform.saga.UndoableStep
import com.juanmaav.platform.saga.saga

val reserved = mutableSetOf<String>()

object ReserveStock : UndoableStep<String, Int> {
    override val name = "reserve_stock"

    override fun run(input: String): Int {
        reserved += input
        return reserved.size
    }

    override fun undo(input: String, output: Int?) {
        reserved -= input
    }
}

object SaveOrder : Step<String, Unit> {
    override val name = "save_order"

    override fun run(input: String): Unit = error("Write failed")
}

fun main() {
    val result = runCatching {
        saga("place_order", JsonStructuredLogger("demo")) {
            step(ReserveStock, "order-1")
            step(SaveOrder, "order-1")
        }
    }

    check(result.exceptionOrNull()?.message == "Write failed")
    check(reserved.isEmpty())
}`,
  saga: `saga("place_order", logger, observer) {
    step(reserveStock, order)
    step("save_order") { save(order) }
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
