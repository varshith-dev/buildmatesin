package handlers

import (
	"context"
	"crypto/subtle"
	"encoding/csv"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/buildmates/craft-api/internal/auth"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type AdminMetricsDTO struct {
	TotalUsers     int `json:"totalUsers"`
	NewUsers7d     int `json:"newUsers7d"`
	ReferredUsers  int `json:"referredUsers"`
	TotalListings  int `json:"totalListings"`
	TotalValueInr  int `json:"totalValueInr"`
	TotalSaved     int `json:"totalSaved"`
	TotalInquiries int `json:"totalInquiries"`
}

type AdminCategoryStatDTO struct {
	Category   string `json:"category"`
	Count      int    `json:"count"`
	TotalValue int    `json:"totalValue"`
}

type AdminUserRowDTO struct {
	ID             string `json:"id"`
	Name           string `json:"name"`
	Email          string `json:"email"`
	City           string `json:"city"`
	ReferralCode   string `json:"referralCode"`
	ReferralCount  int    `json:"referralCount"`
	ReferredByName string `json:"referredByName"`
	ListingsCount  int    `json:"listingsCount"`
	JoinedAt       string `json:"joinedAt"`
	CreatedISO     string `json:"createdIso"`
}

type AdminListingRowDTO struct {
	ID           string `json:"id"`
	Title        string `json:"title"`
	Price        int    `json:"price"`
	Category     string `json:"category"`
	Condition    string `json:"condition"`
	Location     string `json:"location"`
	Shipping     string `json:"shipping"`
	Image        string `json:"image"`
	SellerName   string `json:"sellerName"`
	SellerEmail  string `json:"sellerEmail"`
	InquiryCount int    `json:"inquiryCount"`
	SavedCount   int    `json:"savedCount"`
	PostedAt     string `json:"postedAt"`
	CreatedISO   string `json:"createdIso"`
}

func (s *Server) AdminLogin(w http.ResponseWriter, r *http.Request) {
	if s.AdminPasscode == "" {
		writeError(w, http.StatusServiceUnavailable, "admin passcode is not configured")
		return
	}

	var body struct {
		Passcode string `json:"passcode"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json body")
		return
	}

	got := strings.TrimSpace(body.Passcode)
	if len(got) == 0 || subtle.ConstantTimeCompare([]byte(got), []byte(s.AdminPasscode)) != 1 {
		writeError(w, http.StatusUnauthorized, "invalid admin passcode")
		return
	}

	token, err := auth.IssueAdminToken(s.JWTSecret, "admin@buildmates.in")
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to issue admin session")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"token": token,
		"role":  "admin",
	})
}

func (s *Server) AdminOverview(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	var metrics AdminMetricsDTO
	const metricsQ = `
		SELECT
			(SELECT COUNT(*)::int FROM users),
			(SELECT COUNT(*)::int FROM users WHERE created_at >= NOW() - INTERVAL '7 days'),
			(SELECT COUNT(*)::int FROM users WHERE referred_by IS NOT NULL),
			(SELECT COUNT(*)::int FROM listings),
			(SELECT COALESCE(SUM(price), 0)::int FROM listings),
			(SELECT COUNT(*)::int FROM saved_items),
			(SELECT COUNT(*)::int FROM inquiries)
	`
	if err := s.Pool.QueryRow(ctx, metricsQ).Scan(
		&metrics.TotalUsers,
		&metrics.NewUsers7d,
		&metrics.ReferredUsers,
		&metrics.TotalListings,
		&metrics.TotalValueInr,
		&metrics.TotalSaved,
		&metrics.TotalInquiries,
	); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to compute metrics")
		return
	}

	catRows, err := s.Pool.Query(ctx, `
		SELECT category, COUNT(*)::int, COALESCE(SUM(price), 0)::int
		FROM listings
		GROUP BY category
		ORDER BY COUNT(*) DESC, category ASC
	`)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to query category stats")
		return
	}
	defer catRows.Close()

	categories := []AdminCategoryStatDTO{}
	for catRows.Next() {
		var c AdminCategoryStatDTO
		if err := catRows.Scan(&c.Category, &c.Count, &c.TotalValue); err != nil {
			writeError(w, http.StatusInternalServerError, "failed to decode category stat")
			return
		}
		categories = append(categories, c)
	}

	users, err := s.queryAdminUsers(ctx, 200)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load users")
		return
	}

	listings, err := s.queryAdminListings(ctx, 200)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load listings")
		return
	}

	inquiries, err := s.queryAdminInquiries(ctx, 100)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load inquiries")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"metrics":    metrics,
		"categories": categories,
		"users":      users,
		"listings":   listings,
		"inquiries":  inquiries,
	})
}

func (s *Server) AdminDeleteListing(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	if id == "" {
		writeError(w, http.StatusBadRequest, "listing id is required")
		return
	}

	var imageURL string
	err := s.Pool.QueryRow(
		r.Context(),
		`DELETE FROM listings WHERE id = $1 RETURNING image`,
		id,
	).Scan(&imageURL)
	if errors.Is(err, pgx.ErrNoRows) {
		writeError(w, http.StatusNotFound, "listing not found")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to delete listing")
		return
	}

	s.cleanupUploadedFile(imageURL)
	writeJSON(w, http.StatusOK, map[string]any{"deleted": true, "id": id})
}

func (s *Server) AdminDeleteUser(w http.ResponseWriter, r *http.Request) {
	rawID := strings.TrimSpace(r.PathValue("id"))
	uid, err := uuid.Parse(rawID)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid user id")
		return
	}

	var email string
	err = s.Pool.QueryRow(r.Context(), `SELECT email FROM users WHERE id = $1`, uid).Scan(&email)
	if errors.Is(err, pgx.ErrNoRows) {
		writeError(w, http.StatusNotFound, "user not found")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to look up user")
		return
	}

	for _, protected := range s.AdminEmails {
		if strings.EqualFold(email, protected) {
			writeError(w, http.StatusBadRequest, "cannot delete a configured admin account")
			return
		}
	}

	tx, err := s.Pool.Begin(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to start transaction")
		return
	}
	defer func() { _ = tx.Rollback(r.Context()) }()

	imgRows, err := tx.Query(r.Context(), `DELETE FROM listings WHERE user_id = $1 RETURNING image`, uid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to remove user listings")
		return
	}
	var images []string
	for imgRows.Next() {
		var img string
		if scanErr := imgRows.Scan(&img); scanErr == nil {
			images = append(images, img)
		}
	}
	imgRows.Close()

	tag, err := tx.Exec(r.Context(), `DELETE FROM users WHERE id = $1`, uid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to delete user")
		return
	}
	if tag.RowsAffected() == 0 {
		writeError(w, http.StatusNotFound, "user not found")
		return
	}
	if err := tx.Commit(r.Context()); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to commit deletion")
		return
	}

	for _, img := range images {
		s.cleanupUploadedFile(img)
	}
	writeJSON(w, http.StatusOK, map[string]any{"deleted": true, "id": rawID})
}

func (s *Server) AdminExport(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	kind := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("type")))
	if kind == "" {
		kind = "users"
	}
	format := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("format")))
	if format == "" {
		format = "csv"
	}

	stamp := time.Now().UTC().Format("2006-01-02")
	filename := fmt.Sprintf("buildmates-%s-%s.%s", kind, stamp, format)

	switch kind {
	case "users":
		rows, err := s.queryAdminUsers(ctx, 5000)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "failed to export users")
			return
		}
		if format == "json" {
			writeDownloadJSON(w, filename, rows)
			return
		}
		records := [][]string{{
			"id", "name", "email", "city", "referral_code", "referral_count",
			"referred_by", "listings_count", "created_at",
		}}
		for _, u := range rows {
			records = append(records, []string{
				u.ID,
				safeCSVCell(u.Name),
				safeCSVCell(u.Email),
				safeCSVCell(u.City),
				u.ReferralCode,
				fmt.Sprintf("%d", u.ReferralCount),
				safeCSVCell(u.ReferredByName),
				fmt.Sprintf("%d", u.ListingsCount),
				u.CreatedISO,
			})
		}
		writeDownloadCSV(w, filename, records)

	case "listings":
		rows, err := s.queryAdminListings(ctx, 5000)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "failed to export listings")
			return
		}
		if format == "json" {
			writeDownloadJSON(w, filename, rows)
			return
		}
		records := [][]string{{
			"id", "title", "price_inr", "category", "condition", "location",
			"shipping", "seller_name", "seller_email", "inquiries", "saved", "created_at",
		}}
		for _, l := range rows {
			records = append(records, []string{
				l.ID,
				safeCSVCell(l.Title),
				fmt.Sprintf("%d", l.Price),
				safeCSVCell(l.Category),
				safeCSVCell(l.Condition),
				safeCSVCell(l.Location),
				safeCSVCell(l.Shipping),
				safeCSVCell(l.SellerName),
				safeCSVCell(l.SellerEmail),
				fmt.Sprintf("%d", l.InquiryCount),
				fmt.Sprintf("%d", l.SavedCount),
				l.CreatedISO,
			})
		}
		writeDownloadCSV(w, filename, records)

	case "inquiries":
		rows, err := s.queryAdminInquiries(ctx, 5000)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "failed to export inquiries")
			return
		}
		if format == "json" {
			writeDownloadJSON(w, filename, rows)
			return
		}
		records := [][]string{{
			"id", "listing_id", "listing_title", "sender_name", "sender_email", "message", "sent_at",
		}}
		for _, iq := range rows {
			records = append(records, []string{
				iq.ID,
				iq.ListingID,
				safeCSVCell(iq.ListingTitle),
				safeCSVCell(iq.SenderName),
				safeCSVCell(iq.SenderEmail),
				safeCSVCell(iq.Message),
				iq.SentAt,
			})
		}
		writeDownloadCSV(w, filename, records)

	default:
		writeError(w, http.StatusBadRequest, "type must be users, listings, or inquiries")
	}
}

func (s *Server) queryAdminUsers(ctx context.Context, limit int) ([]AdminUserRowDTO, error) {
	const q = `
		SELECT
			u.id::text,
			u.name,
			u.email,
			u.city,
			COALESCE(u.referral_code, ''),
			(SELECT COUNT(*)::int FROM users r WHERE r.referred_by = u.id),
			COALESCE(ref.name, ''),
			(SELECT COUNT(*)::int FROM listings l WHERE l.user_id = u.id),
			u.created_at
		FROM users u
		LEFT JOIN users ref ON ref.id = u.referred_by
		ORDER BY u.created_at DESC
		LIMIT $1
	`
	rows, err := s.Pool.Query(ctx, q, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []AdminUserRowDTO{}
	for rows.Next() {
		var row AdminUserRowDTO
		var createdAt time.Time
		if err := rows.Scan(
			&row.ID, &row.Name, &row.Email, &row.City, &row.ReferralCode,
			&row.ReferralCount, &row.ReferredByName, &row.ListingsCount, &createdAt,
		); err != nil {
			return nil, err
		}
		row.JoinedAt = formatRelativeTime(createdAt)
		row.CreatedISO = createdAt.UTC().Format(time.RFC3339)
		out = append(out, row)
	}
	return out, rows.Err()
}

func (s *Server) queryAdminListings(ctx context.Context, limit int) ([]AdminListingRowDTO, error) {
	const q = `
		SELECT
			l.id,
			l.title,
			l.price,
			l.category,
			l.condition,
			l.location,
			l.shipping,
			l.image,
			l.seller_name,
			l.seller_email,
			(SELECT COUNT(*)::int FROM inquiries i WHERE i.listing_id = l.id),
			(SELECT COUNT(*)::int FROM saved_items sv WHERE sv.listing_id = l.id),
			l.created_at
		FROM listings l
		ORDER BY l.created_at DESC
		LIMIT $1
	`
	rows, err := s.Pool.Query(ctx, q, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []AdminListingRowDTO{}
	for rows.Next() {
		var row AdminListingRowDTO
		var createdAt time.Time
		if err := rows.Scan(
			&row.ID, &row.Title, &row.Price, &row.Category, &row.Condition,
			&row.Location, &row.Shipping, &row.Image, &row.SellerName,
			&row.SellerEmail, &row.InquiryCount, &row.SavedCount, &createdAt,
		); err != nil {
			return nil, err
		}
		row.PostedAt = formatRelativeTime(createdAt)
		row.CreatedISO = createdAt.UTC().Format(time.RFC3339)
		out = append(out, row)
	}
	return out, rows.Err()
}

func (s *Server) queryAdminInquiries(ctx context.Context, limit int) ([]SellerInquiryDTO, error) {
	const q = `
		SELECT i.id::text, i.listing_id, l.title, i.sender_name, i.sender_email, i.message, i.created_at
		FROM inquiries i
		INNER JOIN listings l ON l.id = i.listing_id
		ORDER BY i.created_at DESC
		LIMIT $1
	`
	rows, err := s.Pool.Query(ctx, q, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []SellerInquiryDTO{}
	for rows.Next() {
		var dto SellerInquiryDTO
		var createdAt time.Time
		if err := rows.Scan(
			&dto.ID, &dto.ListingID, &dto.ListingTitle,
			&dto.SenderName, &dto.SenderEmail, &dto.Message, &createdAt,
		); err != nil {
			return nil, err
		}
		dto.SentAt = formatRelativeTime(createdAt)
		out = append(out, dto)
	}
	return out, rows.Err()
}

func (s *Server) cleanupUploadedFile(imageURL string) {
	const prefix = "/api/uploads/"
	idx := strings.Index(imageURL, prefix)
	if idx < 0 {
		return
	}
	name := filepath.Base(imageURL[idx+len(prefix):])
	if name == "" || name == "." || name == ".." {
		return
	}
	_ = os.Remove(filepath.Join(s.UploadDir, name))
}

func safeCSVCell(val string) string {
	if val == "" {
		return ""
	}
	switch val[0] {
	case '=', '+', '-', '@', '\t', '\r':
		return "'" + val
	default:
		return val
	}
}

func writeDownloadCSV(w http.ResponseWriter, filename string, records [][]string) {
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, filename))
	w.WriteHeader(http.StatusOK)
	cw := csv.NewWriter(w)
	_ = cw.WriteAll(records)
	cw.Flush()
}

func writeDownloadJSON(w http.ResponseWriter, filename string, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, filename))
	w.WriteHeader(http.StatusOK)
	enc := json.NewEncoder(w)
	enc.SetIndent("", "  ")
	_ = enc.Encode(payload)
}
