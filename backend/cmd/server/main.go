package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/buildmates/craft-api/internal/auth"
	"github.com/buildmates/craft-api/internal/config"
	"github.com/buildmates/craft-api/internal/db"
	"github.com/buildmates/craft-api/internal/handlers"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config error: %v", err)
	}

	ctx := context.Background()
	pool, err := db.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("database connection error: %v", err)
	}
	defer pool.Close()

	if os.Getenv("CRAFT_REQUIRE_RESTORED_OWNER") == "1" {
		owner := strings.ToLower(strings.TrimSpace(os.Getenv("CRAFT_OWNER_EMAIL")))
		permitted := false
		for _, email := range cfg.AdminEmails {
			if strings.EqualFold(owner, strings.TrimSpace(email)) {
				permitted = true
			}
		}
		if !permitted || owner == "" || len(os.Getenv("JWT_SECRET")) < 32 || cfg.JWTSecret == "dev-insecure-secret-change-in-production" {
			log.Fatal("staging requires a verified owner in ADMIN_EMAILS and a fresh session secret")
		}
		if cfg.GoogleClientID == "" || cfg.GoogleClientSecret == "" || cfg.GoogleRedirectURI == "" {
			log.Fatal("Google OAuth settings are required")
		}
		if info, err := os.Stat(cfg.UploadDir); err != nil || !info.IsDir() {
			log.Fatal("restore the uploads directory before starting")
		}
		var matched bool
		err := pool.QueryRow(ctx, "SELECT count(*) = 1 AND bool_and(id = $1::uuid) FROM users WHERE lower(email) = $2", os.Getenv("CRAFT_OWNER_ID"), owner).Scan(&matched)
		if err != nil || !matched {
			log.Fatal("restored owner identity check failed")
		}
	}

	if err := db.RunMigrations(ctx, pool); err != nil {
		log.Fatalf("migration error: %v", err)
	}

	if err := os.MkdirAll(cfg.UploadDir, 0o755); err != nil {
		log.Fatalf("upload dir error: %v", err)
	}

	s := &handlers.Server{
		Pool:               pool,
		JWTSecret:          cfg.JWTSecret,
		FrontendURL:        cfg.FrontendURL,
		GoogleClientID:     cfg.GoogleClientID,
		GoogleClientSecret: cfg.GoogleClientSecret,
		GoogleRedirectURI:  cfg.GoogleRedirectURI,
		UploadDir:          cfg.UploadDir,
		AdminEmails:        cfg.AdminEmails,
		AdminPasscode:      cfg.AdminPasscode,
	}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", s.Health)
	mux.HandleFunc("POST /api/auth/register", s.Register)
	mux.HandleFunc("POST /api/auth/login", s.Login)
	mux.HandleFunc("GET /api/auth/google", s.GoogleStart)
	mux.HandleFunc("GET /api/auth/google/callback", s.GoogleCallback)
	mux.HandleFunc("GET /api/auth/me", auth.RequireAuth(cfg.JWTSecret, cfg.FrontendURL, s.Me))
	mux.HandleFunc("GET /api/referrals", auth.RequireAuth(cfg.JWTSecret, cfg.FrontendURL, s.GetMyReferrals))

	mux.HandleFunc("POST /api/uploads", auth.RequireAuth(cfg.JWTSecret, cfg.FrontendURL, s.UploadImage))
	mux.HandleFunc("GET /api/uploads/{filename}", s.ServeUpload)

	mux.HandleFunc("GET /api/listings", auth.OptionalAuth(cfg.JWTSecret, s.ListListings))
	mux.HandleFunc("GET /api/listings/{id}", auth.OptionalAuth(cfg.JWTSecret, s.GetListing))
	mux.HandleFunc("POST /api/listings", auth.RequireAuth(cfg.JWTSecret, cfg.FrontendURL, s.CreateListing))
	mux.HandleFunc("DELETE /api/listings/{id}", auth.RequireAuth(cfg.JWTSecret, cfg.FrontendURL, s.DeleteListing))

	mux.HandleFunc("GET /api/saved", auth.RequireAuth(cfg.JWTSecret, cfg.FrontendURL, s.ListSaved))
	mux.HandleFunc("POST /api/saved/{id}", auth.RequireAuth(cfg.JWTSecret, cfg.FrontendURL, s.SaveItem))
	mux.HandleFunc("DELETE /api/saved/{id}", auth.RequireAuth(cfg.JWTSecret, cfg.FrontendURL, s.UnsaveItem))

	mux.HandleFunc("POST /api/listings/{id}/inquiries", auth.RequireAuth(cfg.JWTSecret, cfg.FrontendURL, s.CreateInquiry))
	mux.HandleFunc("GET /api/inquiries", auth.RequireAuth(cfg.JWTSecret, cfg.FrontendURL, s.ListSellerInquiries))

	mux.HandleFunc("POST /api/admin/login", s.AdminLogin)
	mux.HandleFunc("GET /api/admin/overview", auth.RequireAdmin(cfg.JWTSecret, cfg.AdminEmails, s.AdminOverview))
	mux.HandleFunc("DELETE /api/admin/listings/{id}", auth.RequireAdmin(cfg.JWTSecret, cfg.AdminEmails, s.AdminDeleteListing))
	mux.HandleFunc("DELETE /api/admin/users/{id}", auth.RequireAdmin(cfg.JWTSecret, cfg.AdminEmails, s.AdminDeleteUser))
	mux.HandleFunc("GET /api/admin/export", auth.RequireAdmin(cfg.JWTSecret, cfg.AdminEmails, s.AdminExport))

	// Handle share.buildmates.in/<code> and redirect direct browser hits on api.buildmates.in to buildmates.in
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/api/") {
			w.Header().Set("Content-Type", "application/json; charset=utf-8")
			w.WriteHeader(http.StatusNotFound)
			_, _ = w.Write([]byte(`{"error":"not found"}`))
			return
		}
		host := strings.ToLower(strings.Split(r.Host, ":")[0])
		if host == "share.buildmates.in" {
			code := strings.ToUpper(strings.Trim(strings.TrimSpace(r.URL.Path), "/"))
			if code != "" {
				http.Redirect(w, r, cfg.FrontendURL+"/join?ref="+code, http.StatusFound)
				return
			}
			http.Redirect(w, r, cfg.FrontendURL+"/join", http.StatusFound)
			return
		}
		http.Redirect(w, r, cfg.FrontendURL, http.StatusFound)
	})

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           withCORS(cfg.CORSOrigin, mux),
		ReadHeaderTimeout: 5 * time.Second,
	}

	go func() {
		log.Printf("Craft API listening on :%s", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server error: %v", err)
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	<-stop

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	_ = srv.Shutdown(shutdownCtx)
}

func withCORS(origins string, next http.Handler) http.Handler {
	allowed := strings.Split(origins, ",")
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		reqOrigin := r.Header.Get("Origin")
		allowOrigin := ""
		for _, o := range allowed {
			o = strings.TrimSpace(o)
			if o == "*" {
				allowOrigin = "*"
				break
			}
			if o != "" && o == reqOrigin {
				allowOrigin = reqOrigin
				break
			}
			if strings.HasPrefix(o, "https://*.") && strings.HasPrefix(reqOrigin, "https://") {
				suffix := strings.TrimPrefix(o, "https://*")
				if strings.HasSuffix(reqOrigin, suffix) {
					allowOrigin = reqOrigin
					break
				}
			}
		}
		if allowOrigin != "" {
			w.Header().Set("Access-Control-Allow-Origin", allowOrigin)
			w.Header().Set("Vary", "Origin")
		}
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Expose-Headers", "Content-Disposition")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
