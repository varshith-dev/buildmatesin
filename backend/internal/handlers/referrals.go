package handlers

import (
	"context"
	"crypto/rand"
	"errors"
	"math/big"
	"net/http"
	"strings"
	"time"

	"github.com/buildmates/craft-api/internal/auth"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

const referralAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

type ReferralEntryDTO struct {
	Name     string `json:"name"`
	JoinedAt string `json:"joinedAt"`
}

func normalizeReferralCode(raw string) string {
	trimmed := strings.ToUpper(strings.TrimSpace(raw))
	var b strings.Builder
	for _, ch := range trimmed {
		if (ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9') || ch == '-' {
			b.WriteRune(ch)
		}
	}
	code := b.String()
	if len(code) > 24 {
		return code[:24]
	}
	return code
}

func randomReferralCode() (string, error) {
	max := big.NewInt(int64(len(referralAlphabet)))
	var b strings.Builder
	b.WriteString("BM-")
	for i := 0; i < 6; i++ {
		n, err := rand.Int(rand.Reader, max)
		if err != nil {
			return "", err
		}
		b.WriteByte(referralAlphabet[n.Int64()])
	}
	return b.String(), nil
}

func (s *Server) generateUniqueReferralCode(ctx context.Context) (string, error) {
	for i := 0; i < 6; i++ {
		code, err := randomReferralCode()
		if err != nil {
			return "", err
		}
		var exists bool
		if err := s.Pool.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM users WHERE referral_code = $1)`, code).Scan(&exists); err != nil {
			return "", err
		}
		if !exists {
			return code, nil
		}
	}
	return "", errors.New("could not allocate unique referral code")
}

func (s *Server) ensureUserReferralCode(ctx context.Context, uid uuid.UUID) (string, error) {
	var existing string
	err := s.Pool.QueryRow(ctx, `SELECT COALESCE(referral_code, '') FROM users WHERE id = $1`, uid).Scan(&existing)
	if err != nil {
		return "", err
	}
	if existing != "" {
		return existing, nil
	}

	for i := 0; i < 6; i++ {
		code, err := randomReferralCode()
		if err != nil {
			return "", err
		}
		var saved string
		err = s.Pool.QueryRow(
			ctx,
			`UPDATE users SET referral_code = $2 WHERE id = $1 AND (referral_code IS NULL OR referral_code = '') RETURNING referral_code`,
			uid, code,
		).Scan(&saved)
		if err == nil && saved != "" {
			return saved, nil
		}
		if errors.Is(err, pgx.ErrNoRows) {
			if err := s.Pool.QueryRow(ctx, `SELECT COALESCE(referral_code, '') FROM users WHERE id = $1`, uid).Scan(&saved); err == nil && saved != "" {
				return saved, nil
			}
		}
	}
	return "", errors.New("failed to assign referral code")
}

func (s *Server) resolveReferrerID(ctx context.Context, rawCode string, selfEmail string) *uuid.UUID {
	code := normalizeReferralCode(rawCode)
	if code == "" {
		return nil
	}
	var referrerID uuid.UUID
	var referrerEmail string
	err := s.Pool.QueryRow(
		ctx,
		`SELECT id, email FROM users WHERE referral_code = $1`,
		code,
	).Scan(&referrerID, &referrerEmail)
	if err != nil || strings.EqualFold(referrerEmail, selfEmail) {
		return nil
	}
	return &referrerID
}

func (s *Server) loadUserProfile(ctx context.Context, uid uuid.UUID) (UserDTO, error) {
	if _, err := s.ensureUserReferralCode(ctx, uid); err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return UserDTO{}, err
	}

	var user UserDTO
	const q = `
		SELECT u.id::text, u.name, u.email, u.city, COALESCE(u.referral_code, ''),
		       (SELECT COUNT(*)::int FROM users r WHERE r.referred_by = u.id)
		FROM users u
		WHERE u.id = $1
	`
	err := s.Pool.QueryRow(ctx, q, uid).Scan(
		&user.ID, &user.Name, &user.Email, &user.City, &user.ReferralCode, &user.ReferralCount,
	)
	if err != nil {
		return UserDTO{}, err
	}
	return user, nil
}

func (s *Server) GetMyReferrals(w http.ResponseWriter, r *http.Request) {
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
		writeError(w, http.StatusInternalServerError, "failed to load referral stats")
		return
	}

	const q = `
		SELECT name, created_at
		FROM users
		WHERE referred_by = $1
		ORDER BY created_at DESC
		LIMIT 50
	`
	rows, err := s.Pool.Query(r.Context(), q, uid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load referred builders")
		return
	}
	defer rows.Close()

	items := []ReferralEntryDTO{}
	for rows.Next() {
		var name string
		var createdAt time.Time
		if err := rows.Scan(&name, &createdAt); err != nil {
			writeError(w, http.StatusInternalServerError, "failed to decode referral entry")
			return
		}
		items = append(items, ReferralEntryDTO{
			Name:     name,
			JoinedAt: formatRelativeTime(createdAt),
		})
	}
	if err := rows.Err(); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to iterate referrals")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"referralCode":  user.ReferralCode,
		"referralCount": user.ReferralCount,
		"referrals":     items,
	})
}
