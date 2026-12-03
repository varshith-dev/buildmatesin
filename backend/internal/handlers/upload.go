package handlers

import (
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/buildmates/craft-api/internal/auth"
	"github.com/google/uuid"
)

const maxUploadBytes = 5 << 20 // 5 MB

var allowedImageTypes = map[string]string{
	"image/jpeg": ".jpg",
	"image/png":  ".png",
	"image/webp": ".webp",
}

func (s *Server) UploadImage(w http.ResponseWriter, r *http.Request) {
	if _, ok := auth.UserIDFromContext(r.Context()); !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, maxUploadBytes)
	if err := r.ParseMultipartForm(maxUploadBytes); err != nil {
		writeError(w, http.StatusBadRequest, "image must be 5 MB or smaller")
		return
	}

	file, _, err := r.FormFile("file")
	if err != nil {
		writeError(w, http.StatusBadRequest, "missing file field")
		return
	}
	defer file.Close()

	data, err := io.ReadAll(io.LimitReader(file, maxUploadBytes+1))
	if err != nil {
		writeError(w, http.StatusBadRequest, "failed to read file")
		return
	}
	if len(data) > maxUploadBytes {
		writeError(w, http.StatusBadRequest, "image must be 5 MB or smaller")
		return
	}

	mimeType := http.DetectContentType(data)
	ext, ok := allowedImageTypes[mimeType]
	if !ok {
		writeError(w, http.StatusBadRequest, "only PNG, JPG, and WebP images are supported")
		return
	}

	if err := os.MkdirAll(s.UploadDir, 0o755); err != nil {
		writeError(w, http.StatusInternalServerError, "storage directory unavailable")
		return
	}

	filename := uuid.NewString() + ext
	dest := filepath.Join(s.UploadDir, filename)
	if err := os.WriteFile(dest, data, 0o644); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to save image")
		return
	}

	writeJSON(w, http.StatusCreated, map[string]string{
		"url": "/api/backend/uploads/" + filename,
	})
}

func (s *Server) ServeUpload(w http.ResponseWriter, r *http.Request) {
	raw := strings.TrimSpace(r.PathValue("filename"))
	clean := filepath.Base(raw)
	if clean == "" || clean == "." || clean == ".." || clean != raw {
		writeError(w, http.StatusNotFound, "file not found")
		return
	}

	fullPath := filepath.Join(s.UploadDir, clean)
	info, err := os.Stat(fullPath)
	if err != nil || info.IsDir() {
		writeError(w, http.StatusNotFound, "file not found")
		return
	}

	w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
	http.ServeFile(w, r, fullPath)
}
