package handlers

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"regexp"
	"strings"
	"time"

	"github.com/buildmates/craft-api/internal/auth"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Server struct {
	Pool               *pgxpool.Pool
	JWTSecret          string
	FrontendURL        string
	GoogleClientID     string
	GoogleClientSecret string
	GoogleRedirectURI  string
	UploadDir          string
	AdminEmails        []string
	AdminPasscode      string
}

type UserDTO struct {
	ID            string `json:"id"`
	Name          string `json:"name"`
	Email         string `json:"email"`
	City          string `json:"city"`
	ReferralCode  string `json:"referralCode,omitempty"`
	ReferralCount int    `json:"referralCount"`
}

type ListingDTO struct {
	ID            string   `json:"id"`
	Title         string   `json:"title"`
	Price         int      `json:"price"`
	Category      string   `json:"category"`
	Condition     string   `json:"condition"`
	Location      string   `json:"location"`
	Shipping      string   `json:"shipping"`
	Image         string   `json:"image"`
	Description   string   `json:"description"`
	Specs         []string `json:"specs"`
	SellerName    string   `json:"sellerName"`
	SellerHandle  string   `json:"sellerHandle"`
	SellerEmail   string   `json:"sellerEmail"`
	PostedAt      string   `json:"postedAt"`
	IsUserListing bool     `json:"isUserListing"`
}

var nonSlugChars = regexp.MustCompile(`[^a-z0-9]+`)

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

func (s *Server) Health(w http.ResponseWriter, r *http.Request) {
	if err := s.Pool.Ping(r.Context()); err != nil {
		writeError(w, http.StatusServiceUnavailable, "database unavailable")
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (s *Server) Register(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Password string `json:"password"`
		City     string `json:"city"`
		RefCode  string `json:"refCode"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json body")
		return
	}

	name := strings.TrimSpace(body.Name)
	email := strings.ToLower(strings.TrimSpace(body.Email))
	city := strings.TrimSpace(body.City)
	if city == "" {
		city = "Bengaluru, KA"
	}
	if name == "" || !strings.Contains(email, "@") || len(body.Password) < 6 {
		writeError(w, http.StatusBadRequest, "name, valid email, and password (min 6 chars) are required")
		return
	}

	hash, err := auth.HashPassword(body.Password)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to hash password")
		return
	}

	referralCode, err := s.generateUniqueReferralCode(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "could not allocate referral id")
		return
	}
	referrerID := s.resolveReferrerID(r.Context(), body.RefCode, email)

	uid := uuid.New()
	const q = `
		INSERT INTO users (id, name, email, password_hash, city, referral_code, referred_by)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
	`
	if _, err := s.Pool.Exec(r.Context(), q, uid, name, email, hash, city, referralCode, referrerID); err != nil {
		if strings.Contains(err.Error(), "duplicate key") || strings.Contains(err.Error(), "23505") {
			writeError(w, http.StatusConflict, "an account with this email already exists")
			return
		}
		writeError(w, http.StatusInternalServerError, "could not create account")
		return
	}

	token, err := auth.IssueToken(s.JWTSecret, uid, email)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "could not issue token")
		return
	}

	writeJSON(w, http.StatusCreated, map[string]any{
		"token": token,
		"user": UserDTO{
			ID:            uid.String(),
			Name:          name,
			Email:         email,
			City:          city,
			ReferralCode:  referralCode,
			ReferralCount: 0,
		},
	})
}

func (s *Server) Login(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json body")
		return
	}
	email := strings.ToLower(strings.TrimSpace(body.Email))
	if email == "" || body.Password == "" {
		writeError(w, http.StatusBadRequest, "email and password are required")
		return
	}

	var uid uuid.UUID
	var name, hash, city string
	const q = `SELECT id, name, password_hash, city FROM users WHERE email = $1`
	err := s.Pool.QueryRow(r.Context(), q, email).Scan(&uid, &name, &hash, &city)
	if errors.Is(err, pgx.ErrNoRows) || !auth.VerifyPassword(hash, body.Password) {
		writeError(w, http.StatusUnauthorized, "invalid email or password")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "login failed")
		return
	}

	user, err := s.loadUserProfile(r.Context(), uid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load profile")
		return
	}

	token, err := auth.IssueToken(s.JWTSecret, uid, email)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "could not issue token")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"token": token,
		"user":  user,
	})
}

func (s *Server) Me(w http.ResponseWriter, r *http.Request) {
	uid, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	user, err := s.loadUserProfile(r.Context(), uid)
	if errors.Is(err, pgx.ErrNoRows) {
		writeError(w, http.StatusNotFound, "user not found")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load profile")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"user": user})
}

func (s *Server) ListListings(w http.ResponseWriter, r *http.Request) {
	viewerID, hasViewer := auth.UserIDFromContext(r.Context())

	qParam := strings.TrimSpace(r.URL.Query().Get("q"))
	catParam := strings.TrimSpace(r.URL.Query().Get("category"))
	condParam := strings.TrimSpace(r.URL.Query().Get("condition"))
	sortParam := strings.TrimSpace(r.URL.Query().Get("sort"))

	orderBy := "created_at DESC"
	switch sortParam {
	case "price-asc":
		orderBy = "price ASC, created_at DESC"
	case "price-desc":
		orderBy = "price DESC, created_at DESC"
	}

	var args []any
	var where []string

	if qParam != "" {
		args = append(args, "%"+qParam+"%")
		idx := len(args)
		where = append(where, fmt.Sprintf("(title ILIKE $%d OR description ILIKE $%d OR category ILIKE $%d OR location ILIKE $%d)", idx, idx, idx, idx))
	}
	if catParam != "" && catParam != "All" {
		args = append(args, catParam)
		where = append(where, fmt.Sprintf("category = $%d", len(args)))
	}
	if condParam != "" && condParam != "All" {
		args = append(args, condParam)
		where = append(where, fmt.Sprintf("condition = $%d", len(args)))
	}

	sqlQuery := `
		SELECT id, user_id, title, price, category, condition, location, shipping,
		       image, description, specs, seller_name, seller_handle, seller_email, created_at
		FROM listings
	`
	if len(where) > 0 {
		sqlQuery += " WHERE " + strings.Join(where, " AND ")
	}
	sqlQuery += " ORDER BY " + orderBy

	rows, err := s.Pool.Query(r.Context(), sqlQuery, args...)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load listings")
		return
	}
	defer rows.Close()

	items := []ListingDTO{}
	for rows.Next() {
		item, err := scanListing(rows, viewerID, hasViewer)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "failed to decode listing")
			return
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to iterate listings")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"listings": items})
}

func (s *Server) GetListing(w http.ResponseWriter, r *http.Request) {
	viewerID, hasViewer := auth.UserIDFromContext(r.Context())
	id := r.PathValue("id")

	const q = `
		SELECT id, user_id, title, price, category, condition, location, shipping,
		       image, description, specs, seller_name, seller_handle, seller_email, created_at
		FROM listings
		WHERE id = $1
	`
	row := s.Pool.QueryRow(r.Context(), q, id)
	item, err := scanListing(row, viewerID, hasViewer)
	if errors.Is(err, pgx.ErrNoRows) {
		writeError(w, http.StatusNotFound, "listing not found")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load listing")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"listing": item})
}

func (s *Server) CreateListing(w http.ResponseWriter, r *http.Request) {
	uid, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	var sellerName, sellerEmail, sellerCity string
	err := s.Pool.QueryRow(r.Context(), `SELECT name, email, city FROM users WHERE id = $1`, uid).
		Scan(&sellerName, &sellerEmail, &sellerCity)
	if err != nil {
		writeError(w, http.StatusUnauthorized, "user account not found")
		return
	}

	var body struct {
		Title       string   `json:"title"`
		Price       int      `json:"price"`
		Category    string   `json:"category"`
		Condition   string   `json:"condition"`
		Location    string   `json:"location"`
		Shipping    string   `json:"shipping"`
		Image       string   `json:"image"`
		Description string   `json:"description"`
		Specs       []string `json:"specs"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json body")
		return
	}

	title := strings.TrimSpace(body.Title)
	desc := strings.TrimSpace(body.Description)
	if title == "" || body.Price <= 0 || desc == "" {
		writeError(w, http.StatusBadRequest, "title, positive price, and description are required")
		return
	}

	loc := strings.TrimSpace(body.Location)
	if loc == "" {
		loc = sellerCity
	}
	img := strings.TrimSpace(body.Image)
	if img == "" {
		img = "/modules/arduino.png"
	}

	slug := strings.Trim(nonSlugChars.ReplaceAllString(strings.ToLower(title), "-"), "-")
	if len(slug) > 32 {
		slug = slug[:32]
	}
	if slug == "" {
		slug = "component"
	}
	id := fmt.Sprintf("%s-%s", slug, uuid.NewString()[:8])

	handleSlug := nonSlugChars.ReplaceAllString(strings.ToLower(sellerName), "")
	if len(handleSlug) > 14 {
		handleSlug = handleSlug[:14]
	}
	if handleSlug == "" {
		handleSlug = "builder"
	}
	sellerHandle := "@" + handleSlug

	specs := body.Specs
	if specs == nil {
		specs = []string{}
	}
	specsJSON, _ := json.Marshal(specs)

	const q = `
		INSERT INTO listings (
			id, user_id, title, price, category, condition, location, shipping,
			image, description, specs, seller_name, seller_handle, seller_email
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8,
			$9, $10, $11, $12, $13, $14
		)
	`
	if _, err := s.Pool.Exec(r.Context(), q,
		id, uid, title, body.Price, body.Category, body.Condition, loc, body.Shipping,
		img, desc, specsJSON, sellerName, sellerHandle, sellerEmail,
	); err != nil {
		writeError(w, http.StatusInternalServerError, "could not publish listing")
		return
	}

	writeJSON(w, http.StatusCreated, map[string]any{
		"listing": ListingDTO{
			ID:            id,
			Title:         title,
			Price:         body.Price,
			Category:      body.Category,
			Condition:     body.Condition,
			Location:      loc,
			Shipping:      body.Shipping,
			Image:         img,
			Description:   desc,
			Specs:         specs,
			SellerName:    sellerName,
			SellerHandle:  sellerHandle,
			SellerEmail:   sellerEmail,
			PostedAt:      "Just now",
			IsUserListing: true,
		},
	})
}

func (s *Server) DeleteListing(w http.ResponseWriter, r *http.Request) {
	uid, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	id := r.PathValue("id")

	tag, err := s.Pool.Exec(r.Context(), `DELETE FROM listings WHERE id = $1 AND user_id = $2`, id, uid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to delete listing")
		return
	}
	if tag.RowsAffected() == 0 {
		writeError(w, http.StatusNotFound, "listing not found or not owned by you")
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"deleted": true})
}

func (s *Server) ListSaved(w http.ResponseWriter, r *http.Request) {
	uid, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	rows, err := s.Pool.Query(r.Context(), `SELECT listing_id FROM saved_items WHERE user_id = $1 ORDER BY created_at DESC`, uid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load saved items")
		return
	}
	defer rows.Close()

	ids := []string{}
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			writeError(w, http.StatusInternalServerError, "failed to decode saved item")
			return
		}
		ids = append(ids, id)
	}
	writeJSON(w, http.StatusOK, map[string]any{"savedIds": ids})
}

func (s *Server) SaveItem(w http.ResponseWriter, r *http.Request) {
	uid, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	listingID := r.PathValue("id")
	if _, err := s.Pool.Exec(r.Context(),
		`INSERT INTO saved_items (user_id, listing_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
		uid, listingID,
	); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to save item")
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"saved": true})
}

func (s *Server) UnsaveItem(w http.ResponseWriter, r *http.Request) {
	uid, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	listingID := r.PathValue("id")
	if _, err := s.Pool.Exec(r.Context(),
		`DELETE FROM saved_items WHERE user_id = $1 AND listing_id = $2`,
		uid, listingID,
	); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to remove saved item")
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"saved": false})
}

func (s *Server) CreateInquiry(w http.ResponseWriter, r *http.Request) {
	uid, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	listingID := r.PathValue("id")

	var body struct {
		Message string `json:"message"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json body")
		return
	}
	msg := strings.TrimSpace(body.Message)
	if msg == "" {
		writeError(w, http.StatusBadRequest, "message is required")
		return
	}

	var senderName, senderEmail string
	if err := s.Pool.QueryRow(r.Context(), `SELECT name, email FROM users WHERE id = $1`, uid).
		Scan(&senderName, &senderEmail); err != nil {
		writeError(w, http.StatusUnauthorized, "user not found")
		return
	}

	inquiryID := uuid.New()
	const q = `
		INSERT INTO inquiries (id, listing_id, sender_id, sender_name, sender_email, message)
		VALUES ($1, $2, $3, $4, $5, $6)
	`
	if _, err := s.Pool.Exec(r.Context(), q, inquiryID, listingID, uid, senderName, senderEmail, msg); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to send inquiry")
		return
	}

	writeJSON(w, http.StatusCreated, map[string]any{
		"inquiryId": inquiryID.String(),
		"sent":      true,
	})
}

type SellerInquiryDTO struct {
	ID           string `json:"id"`
	ListingID    string `json:"listingId"`
	ListingTitle string `json:"listingTitle"`
	SenderName   string `json:"senderName"`
	SenderEmail  string `json:"senderEmail"`
	Message      string `json:"message"`
	SentAt       string `json:"sentAt"`
}

func (s *Server) ListSellerInquiries(w http.ResponseWriter, r *http.Request) {
	uid, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	const q = `
		SELECT i.id::text, i.listing_id, l.title, i.sender_name, i.sender_email, i.message, i.created_at
		FROM inquiries i
		INNER JOIN listings l ON l.id = i.listing_id
		WHERE l.user_id = $1
		ORDER BY i.created_at DESC
		LIMIT 50
	`
	rows, err := s.Pool.Query(r.Context(), q, uid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load inquiries")
		return
	}
	defer rows.Close()

	items := []SellerInquiryDTO{}
	for rows.Next() {
		var dto SellerInquiryDTO
		var createdAt time.Time
		if err := rows.Scan(
			&dto.ID, &dto.ListingID, &dto.ListingTitle,
			&dto.SenderName, &dto.SenderEmail, &dto.Message, &createdAt,
		); err != nil {
			writeError(w, http.StatusInternalServerError, "failed to decode inquiry")
			return
		}
		dto.SentAt = formatRelativeTime(createdAt)
		items = append(items, dto)
	}
	if err := rows.Err(); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to iterate inquiries")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"inquiries": items})
}

type rowScanner interface {
	Scan(dest ...any) error
}

func scanListing(row rowScanner, viewerID uuid.UUID, hasViewer bool) (ListingDTO, error) {
	var item ListingDTO
	var ownerID *uuid.UUID
	var specsRaw []byte
	var createdAt time.Time

	err := row.Scan(
		&item.ID, &ownerID, &item.Title, &item.Price, &item.Category, &item.Condition,
		&item.Location, &item.Shipping, &item.Image, &item.Description, &specsRaw,
		&item.SellerName, &item.SellerHandle, &item.SellerEmail, &createdAt,
	)
	if err != nil {
		return ListingDTO{}, err
	}

	_ = json.Unmarshal(specsRaw, &item.Specs)
	if item.Specs == nil {
		item.Specs = []string{}
	}
	item.PostedAt = formatRelativeTime(createdAt)
	if hasViewer && ownerID != nil && *ownerID == viewerID {
		item.IsUserListing = true
	}
	return item, nil
}

func formatRelativeTime(t time.Time) string {
	d := time.Since(t)
	switch {
	case d < time.Minute:
		return "Just now"
	case d < time.Hour:
		return fmt.Sprintf("%dm ago", int(d.Minutes()))
	case d < 24*time.Hour:
		return fmt.Sprintf("%dh ago", int(d.Hours()))
	default:
		days := int(d.Hours() / 24)
		if days == 1 {
			return "1 day ago"
		}
		return fmt.Sprintf("%d days ago", days)
	}
}
