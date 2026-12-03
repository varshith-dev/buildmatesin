package handlers

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/buildmates/craft-api/internal/auth"
	"github.com/google/uuid"
)

func (s *Server) signOAuthState(nextPath string) string {
	payload := fmt.Sprintf("%d|%s", time.Now().Unix(), nextPath)
	mac := hmac.New(sha256.New, []byte(s.JWTSecret))
	mac.Write([]byte(payload))
	sig := base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
	return base64.RawURLEncoding.EncodeToString([]byte(payload)) + "." + sig
}

func (s *Server) verifyOAuthState(state string) (string, bool) {
	parts := strings.SplitN(state, ".", 2)
	if len(parts) != 2 {
		return "", false
	}
	rawPayload, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil {
		return "", false
	}
	mac := hmac.New(sha256.New, []byte(s.JWTSecret))
	mac.Write(rawPayload)
	expected := base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
	if !hmac.Equal([]byte(parts[1]), []byte(expected)) {
		return "", false
	}
	idx := strings.IndexByte(string(rawPayload), '|')
	if idx < 0 {
		return "", false
	}
	return string(rawPayload)[idx+1:], true
}

func (s *Server) GoogleStart(w http.ResponseWriter, r *http.Request) {
	nextPath := strings.TrimSpace(r.URL.Query().Get("next"))
	if !strings.HasPrefix(nextPath, "/craft") {
		nextPath = "/craft"
	}

	if s.GoogleClientID == "" || s.GoogleClientSecret == "" || s.GoogleRedirectURI == "" {
		target := fmt.Sprintf("%s/craft/login?gerror=%s", s.FrontendURL, url.QueryEscape("Google Sign-In is waiting for GCP credentials."))
		http.Redirect(w, r, target, http.StatusFound)
		return
	}

	state := s.signOAuthState(nextPath)
	params := url.Values{}
	params.Set("client_id", s.GoogleClientID)
	params.Set("redirect_uri", s.GoogleRedirectURI)
	params.Set("response_type", "code")
	params.Set("scope", "openid email profile")
	params.Set("state", state)
	params.Set("prompt", "select_account")

	http.Redirect(w, r, "https://accounts.google.com/o/oauth2/v2/auth?"+params.Encode(), http.StatusFound)
}

func (s *Server) GoogleCallback(w http.ResponseWriter, r *http.Request) {
	if errParam := r.URL.Query().Get("error"); errParam != "" {
		target := fmt.Sprintf("%s/craft/login?gerror=%s", s.FrontendURL, url.QueryEscape("Google Sign-In was cancelled."))
		http.Redirect(w, r, target, http.StatusFound)
		return
	}

	code := strings.TrimSpace(r.URL.Query().Get("code"))
	state := strings.TrimSpace(r.URL.Query().Get("state"))
	nextPath, ok := s.verifyOAuthState(state)
	if !ok || code == "" {
		target := fmt.Sprintf("%s/craft/login?gerror=%s", s.FrontendURL, url.QueryEscape("Invalid Google OAuth state."))
		http.Redirect(w, r, target, http.StatusFound)
		return
	}

	form := url.Values{}
	form.Set("code", code)
	form.Set("client_id", s.GoogleClientID)
	form.Set("client_secret", s.GoogleClientSecret)
	form.Set("redirect_uri", s.GoogleRedirectURI)
	form.Set("grant_type", "authorization_code")

	tokenResp, err := http.PostForm("https://oauth2.googleapis.com/token", form)
	if err != nil {
		target := fmt.Sprintf("%s/craft/login?gerror=%s", s.FrontendURL, url.QueryEscape("Could not reach Google OAuth."))
		http.Redirect(w, r, target, http.StatusFound)
		return
	}
	defer tokenResp.Body.Close()

	var tokenData struct {
		AccessToken string `json:"access_token"`
	}
	if err := json.NewDecoder(tokenResp.Body).Decode(&tokenData); err != nil || tokenData.AccessToken == "" {
		target := fmt.Sprintf("%s/craft/login?gerror=%s", s.FrontendURL, url.QueryEscape("Google token exchange failed."))
		http.Redirect(w, r, target, http.StatusFound)
		return
	}

	req, _ := http.NewRequestWithContext(r.Context(), http.MethodGet, "https://www.googleapis.com/oauth2/v2/userinfo", nil)
	req.Header.Set("Authorization", "Bearer "+tokenData.AccessToken)
	userResp, err := http.DefaultClient.Do(req)
	if err != nil {
		target := fmt.Sprintf("%s/craft/login?gerror=%s", s.FrontendURL, url.QueryEscape("Failed to fetch Google profile."))
		http.Redirect(w, r, target, http.StatusFound)
		return
	}
	defer userResp.Body.Close()

	var gUser struct {
		Email string `json:"email"`
		Name  string `json:"name"`
	}
	if err := json.NewDecoder(userResp.Body).Decode(&gUser); err != nil || !strings.Contains(gUser.Email, "@") {
		target := fmt.Sprintf("%s/craft/login?gerror=%s", s.FrontendURL, url.QueryEscape("Google account email unavailable."))
		http.Redirect(w, r, target, http.StatusFound)
		return
	}

	email := strings.ToLower(strings.TrimSpace(gUser.Email))
	name := strings.TrimSpace(gUser.Name)
	if name == "" {
		name = strings.Split(email, "@")[0]
	}

	var uid uuid.UUID
	const q = `
		INSERT INTO users (id, name, email, password_hash, city)
		VALUES ($1, $2, $3, '!google-oauth!', 'Bengaluru, KA')
		ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
		RETURNING id
	`
	if err := s.Pool.QueryRow(r.Context(), q, uuid.New(), name, email).Scan(&uid); err != nil {
		target := fmt.Sprintf("%s/craft/login?gerror=%s", s.FrontendURL, url.QueryEscape("Could not sign in with Google."))
		http.Redirect(w, r, target, http.StatusFound)
		return
	}

	jwtToken, err := auth.IssueToken(s.JWTSecret, uid, email)
	if err != nil {
		target := fmt.Sprintf("%s/craft/login?gerror=%s", s.FrontendURL, url.QueryEscape("Failed to issue session."))
		http.Redirect(w, r, target, http.StatusFound)
		return
	}

	redirectTarget := fmt.Sprintf("%s/craft/login?gtoken=%s&next=%s",
		s.FrontendURL,
		url.QueryEscape(jwtToken),
		url.QueryEscape(nextPath),
	)
	http.Redirect(w, r, redirectTarget, http.StatusFound)
}
