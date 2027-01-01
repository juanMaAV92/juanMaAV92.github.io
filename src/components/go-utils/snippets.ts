// El código Go de esta página está compilado contra go-utils v0.8.0; `later` usa además el paquete
// internal/events de go-blueprint. Si cambias un ejemplo, compílalo antes.

export const flow = {
  imports: `import (
	"github.com/juanMaAV92/go-utils/logger"
	"github.com/juanMaAV92/go-utils/web"
)`,
  receive: `type NewOrder struct {
	CustomerID string \`json:"customer_id" validate:"required"\`
	SKU        string \`json:"sku" validate:"required"\`
	Quantity   int    \`json:"quantity" validate:"gte=1"\`
}

func (s *Service) Create(w http.ResponseWriter, r *http.Request) error {
	in, err := web.Bind[NewOrder](r)
	if err != nil {
		return err // 400, 413 or 415, ready for the client
	}
	order, err := s.PlaceOrder(r.Context(), in)
	if err != nil {
		return err
	}
	return web.JSON(w, http.StatusCreated, order)
}`,
  callServices: `type Stock struct{ http httpclient.Client }

func NewStock(url string, log logger.Logger) *Stock {
	return &Stock{httpclient.New(log,
		httpclient.WithServiceName("stock"),
		httpclient.WithBaseURL(url),
		httpclient.WithTimeout(2*time.Second),
		httpclient.WithRetryCount(1),
	)}
}

func (s *Stock) Reserve(ctx context.Context, o Order) (Reservation, error) {
	reservation, err := httpclient.Call[Reservation](ctx, s.http, http.MethodPost, "/reservations", o,
		httpclient.WithHeader("Idempotency-Key", o.ID),
		httpclient.WithRetrySafe(), // the key makes a repeat harmless
	)
	return reservation, httpclient.ToErrorResponse(err)
}

func (s *Stock) Release(ctx context.Context, orderID string) error {
	_, err := s.http.Delete(ctx, "/reservations/"+orderID, nil)
	if e, ok := errors.AsType[*httpclient.StatusError](err); ok && e.StatusCode == http.StatusNotFound {
		return nil // nothing was reserved
	}
	return err
}`,
  save: `type Order struct {
	ID         string    \`db:"id" json:"id"\`
	CustomerID string    \`db:"customer_id" json:"customer_id"\`
	SKU        string    \`db:"sku" json:"sku"\`
	Quantity   int       \`db:"quantity" json:"quantity"\`
	Total      int64     \`db:"total" json:"total"\`
	CreatedAt  time.Time \`db:"created_at,omitzero" json:"created_at,omitzero"\`
}

var ordersTable = postgres.NewTable[Order]("orders")

func (s *Service) save(ctx context.Context, o *Order) error {
	return s.db.Tx(ctx, func(ctx context.Context) error {
		if err := ordersTable.Insert(ctx, s.db, o); err != nil { // fills CreatedAt
			return err
		}
		_, err := postgres.Exec(ctx, s.db,
			\`INSERT INTO order_history (order_id, event) VALUES ($1, $2)\`, o.ID, "placed")
		return err // with an error, the order is not saved either
	})
}`,
  migrationSql: `CREATE TABLE orders (
    id          uuid PRIMARY KEY,
    customer_id text NOT NULL,
    sku         text NOT NULL,
    quantity    int NOT NULL,
    total       bigint NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE order_history (
    order_id uuid NOT NULL REFERENCES orders (id),
    event    text NOT NULL,
    at       timestamptz NOT NULL DEFAULT now()
);`,
  migrate: `//go:embed migrations/*.up.sql
var migrations embed.FS // the SQL travels inside the binary

func openDatabase(ctx context.Context, cfg postgres.Config, log logger.Logger) (*postgres.DB, error) {
	if err := postgres.RunMigrationsFS(ctx, cfg, migrations, "migrations"); err != nil {
		return nil, err // the service does not start with an old database
	}
	return postgres.New(ctx, cfg, log)
}`,
  placeOrder: `func (s *Service) PlaceOrder(ctx context.Context, in NewOrder) (Order, error) {
	order := Order{ID: uuid.NewString(), CustomerID: in.CustomerID, SKU: in.SKU, Quantity: in.Quantity}

	err := saga.Run(ctx, "place_order", s.log, func(sg *saga.Saga) error {
		reservation, err := saga.Do(sg, "reserve_stock",
			func(ctx context.Context) (Reservation, error) { return s.stock.Reserve(ctx, order) },
			func(ctx context.Context, _ Reservation, _ error) error { return s.stock.Release(ctx, order.ID) },
		)
		if err != nil {
			return err
		}
		order.Total = reservation.Total

		_, err = saga.Do(sg, "charge_card",
			func(ctx context.Context) (Receipt, error) { return s.payments.Charge(ctx, order) },
			func(ctx context.Context, _ Receipt, _ error) error { return s.payments.Refund(ctx, order.ID) },
		)
		if err != nil {
			return err
		}
		return s.save(sg.Context(), &order)
	})
	return order, err
}`,
  later: `type OrderPlaced struct {
	OrderID string \`json:"order_id"\`
}

func (OrderPlaced) EventName() string { return "order.placed" }

func (s *Service) save(ctx context.Context, o *Order) error {
	return s.db.Tx(ctx, func(ctx context.Context) error {
		if err := ordersTable.Insert(ctx, s.db, o); err != nil {
			return err
		}
		return s.events.Publish(ctx, OrderPlaced{OrderID: o.ID})
	})
}

func (s *Service) Handle(bus *events.Bus) {
	events.On(bus, "order-confirmation", func(ctx context.Context, e OrderPlaced, d events.Delivery) error {
		return s.mailer.OrderConfirmed(ctx, e.OrderID, d.ID) // d.ID is the idempotency key
	})
}`,
  run: `type Config struct {
	Port        int             \`env:"PORT" default:"8080"\`
	StockURL    string          \`env:"STOCK_URL,required"\`
	PaymentsURL string          \`env:"PAYMENTS_URL,required"\`
	DB          postgres.Config \`envPrefix:"DB"\` // DB_HOST, DB_USER…
}

func run(ctx context.Context) error {
	cfg, err := env.Load[Config]()
	if err != nil {
		return err // names every variable that is missing or wrong
	}
	log := logger.New("orders", env.GetEnvironment())
	db, err := openDatabase(ctx, cfg.DB, log)
	if err != nil {
		return err
	}
	orders := NewService(db, NewStock(cfg.StockURL, log), NewPayments(cfg.PaymentsURL, log), log)

	mux := web.NewMux(log)
	mux.Use(web.Trace(), web.RequestID(), web.AccessLog(log), web.Recover(log))
	mux.Handle("POST /orders", orders.Create)

	srv := web.NewServer(fmt.Sprintf(":%d", cfg.Port), mux, log)
	mux.HandleHTTP("GET /health/live", srv.Live())
	mux.HandleHTTP("GET /health/ready", srv.Ready(web.Check{Name: "database", Fn: db.Ping}))
	srv.OnClose("database", db.Close)
	return srv.Run(ctx) // until SIGINT or SIGTERM
}`,
  program: `package main

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"

	"github.com/juanMaAV92/go-utils/errors"
	"github.com/juanMaAV92/go-utils/logger"
	"github.com/juanMaAV92/go-utils/saga"
	"github.com/juanMaAV92/go-utils/web"
)

type Order struct {
	ID  string \`json:"id" validate:"required"\`
	SKU string \`json:"sku" validate:"required"\`
}

func main() {
	log := logger.New("orders", "production")
	reserved := map[string]string{} // the stock service
	saved := map[string]Order{}     // the database
	databaseDown := false

	mux := web.NewMux(log)
	mux.Handle("POST /orders", func(w http.ResponseWriter, r *http.Request) error {
		order, err := web.Bind[Order](r)
		if err != nil {
			return err
		}
		err = saga.Run(r.Context(), "place_order", log, func(s *saga.Saga) error {
			_, err := saga.Do(s, "reserve_stock",
				func(context.Context) (string, error) {
					reserved[order.ID] = order.SKU
					return order.SKU, nil
				},
				func(context.Context, string, error) error {
					delete(reserved, order.ID)
					return nil
				},
			)
			if err != nil {
				return err
			}
			if databaseDown {
				return errors.ErrServiceUnavailable("the order was not saved")
			}
			saved[order.ID] = order
			return nil
		})
		if err != nil {
			return err
		}
		return web.JSON(w, http.StatusCreated, order)
	})

	post := func(body string) {
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/orders", strings.NewReader(body)))
		fmt.Println(rec.Code, rec.Body, "reserved:", len(reserved), "saved:", len(saved))
	}
	post(\`{"id":"order-1","sku":"book"}\`)
	post(\`{"id":"order-2"}\`)
	databaseDown = true
	post(\`{"id":"order-3","sku":"pen"}\`)
}`,
};

export const packages = {
  web: `mux := web.NewMux(log)
mux.Use(web.RequestID(), web.AccessLog(log), web.Recover(log))

mux.Handle("GET /users/{id}", func(w http.ResponseWriter, r *http.Request) error {
	id, err := web.PathUUID(r, "id")
	if err != nil {
		return err
	}
	user, err := users.Find(r.Context(), id)
	if err != nil {
		return err
	}
	return web.JSON(w, http.StatusOK, user)
})`,
  errors: `if err != nil {
	return errors.ErrInternalServer().WithCause(err) // for the log, not for the client
}
return errors.New(http.StatusConflict, "ORDER_VERSION_CONFLICT",
	[]string{"The order was changed by someone else"}).
	WithDetails(map[string]any{"current_version": version})`,
  identity: `signedIn := identity.Middleware(identity.HeaderConfig{})
canCancel := identity.RequireCapability("orders:cancel")

mux.Handle("DELETE /orders/{id}", cancelOrder, signedIn, canCancel)`,
  httpclient: `users := httpclient.New(log,
	httpclient.WithServiceName("users"),
	httpclient.WithBaseURL("https://users.example.com"),
	httpclient.WithTimeout(5*time.Second),
	httpclient.WithRetryCount(2),
)

user, err := httpclient.Call[User](ctx, users, http.MethodGet, "/users/1", nil)
if err != nil {
	return User{}, httpclient.ToErrorResponse(err)
}`,
  retry: `rate, err := retry.Do(ctx, retry.Policy{Attempts: 2}, func(ctx context.Context) (float64, error) {
	return rates.Today(ctx, "COP") // it only reads: repeating it changes nothing
})`,
  saga: `err := saga.Run(ctx, "link_account", log, func(s *saga.Saga) error {
	key := uuid.NewString() // identifies this attempt in the other service
	account, err := saga.Do(s, "create_account",
		func(ctx context.Context) (Account, error) { return accounts.Create(ctx, key, user.Email) },
		func(ctx context.Context, _ Account, _ error) error { return accounts.DeleteByKey(ctx, key) },
	)
	if err != nil {
		return err
	}
	return users.SetAccount(s.Context(), user.ID, account.ID)
})`,
  postgres: `user, err := postgres.One[User](ctx, db, \`SELECT id, name FROM users WHERE id = $1\`, id)
if err != nil {
	return nil, err // postgres.ErrNotFound if there is none
}

filter := postgres.NewFilter().
	AndIf(text != "", "name ILIKE ?", postgres.Contains(text)).
	OrderBy("id").
	Page(params)
page, err := postgres.Paginate[User](ctx, db, filter, \`SELECT id, name FROM users\`)`,
  redis: `user, err := redis.GetOrSet(ctx, cache, "user:"+id.String(), func(ctx context.Context) (User, error) {
	return users.Find(ctx, id)
}, redis.WithTTL(10*time.Minute), redis.WithJitter(0.1))`,
  sqs: `client, err := sqs.NewClient(ctx, sqs.Config{Region: "us-east-1"})
if err != nil {
	return err
}
cfg, err := sqs.ConsumerConfigFromEnv("ORDER_SQS") // ORDER_SQS_QUEUE_URL
if err != nil {
	return err
}
consumer, err := sqs.NewConsumer(client, sqs.JSON(func(ctx context.Context, o Order) error {
	return orders.Process(ctx, o)
}), log, cfg, "orders")
if err != nil {
	return err
}
return consumer.Start(ctx) // until ctx ends`,
  env: `type Config struct {
	Port    int           \`env:"PORT" default:"8080"\`
	APIKey  string        \`env:"API_KEY,required"\`
	Timeout time.Duration \`env:"TIMEOUT" default:"30s"\`
	Origins []string      \`env:"ORIGINS"\` // separated by commas
}

func load() (Config, error) { return env.Load[Config]() }`,
  logger: `log := logger.New("orders", "production", logger.WithSensitiveKeys("email"))

log.Info(ctx, "order.create", "Order created", "order_id", id)`,
  jwt: `type Claims struct {
	jwt.RegisteredClaims
	Roles []string \`json:"roles"\`
}

func signAndCheck(tokens *jwt.TokenService) (*Claims, error) {
	text, err := tokens.GenerateToken(&Claims{
		RegisteredClaims: tokens.RegisteredClaims(time.Hour),
		Roles:            []string{"admin"},
	})
	if err != nil {
		return nil, err
	}
	return jwt.ValidateToken[Claims](tokens, text)
}`,
  pgtest: `func TestOrders(t *testing.T) {
	c := pgtest.New(t) // an empty database, removed at the end
	db, err := postgres.New(t.Context(), postgres.Config{
		Host: c.Host, Port: c.Port, User: c.User, Password: c.Password,
		Name: c.Database, SSLMode: "disable",
	}, nil)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = db.Close(context.Background()) })

	if err := db.Ping(t.Context()); err != nil {
		t.Fatal(err)
	}
}`,
};

export const shell = {
  programOutput: `201 {"id":"order-1","sku":"book"} reserved: 1 saved: 1
400 {"code":"VALIDATION_FAILED","messages":["sku is required"]} reserved: 1 saved: 1
503 {"code":"SERVICE_UNAVAILABLE","messages":["the order was not saved"]} reserved: 1 saved: 1`,
  install: `go get github.com/juanMaAV92/go-utils@latest`,
  blueprintRun: `git clone https://github.com/juanMaAV92/go-blueprint
cd go-blueprint
cp .env.example .env
docker compose up -d --wait
go run .`,
  blueprintNew: `scripts/new-service.sh billing-api github.com/acme/billing-api ../billing-api
cd ../billing-api
git init
scripts/test-db.sh go test ./...`,
};
