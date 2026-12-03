package db

import (
	"context"
	"embed"
	"encoding/json"
	"fmt"
	"io/fs"
	"sort"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

//go:embed migrations/*.sql
var migrationFiles embed.FS

func Connect(ctx context.Context, databaseURL string) (*pgxpool.Pool, error) {
	cfg, err := pgxpool.ParseConfig(databaseURL)
	if err != nil {
		return nil, fmt.Errorf("parse database url: %w", err)
	}
	cfg.MaxConns = 10
	cfg.MinConns = 1
	cfg.MaxConnLifetime = 30 * time.Minute

	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		return nil, fmt.Errorf("create pool: %w", err)
	}

	pingCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	if err := pool.Ping(pingCtx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("ping postgres: %w", err)
	}

	return pool, nil
}

func RunMigrations(ctx context.Context, pool *pgxpool.Pool) error {
	entries, err := fs.ReadDir(migrationFiles, "migrations")
	if err != nil {
		return fmt.Errorf("list migrations: %w", err)
	}
	var files []string
	for _, entry := range entries {
		if !entry.IsDir() && strings.HasSuffix(entry.Name(), ".sql") {
			files = append(files, entry.Name())
		}
	}
	sort.Strings(files)

	for _, name := range files {
		sqlBytes, err := migrationFiles.ReadFile("migrations/" + name)
		if err != nil {
			return fmt.Errorf("read migration %s: %w", name, err)
		}
		if _, err := pool.Exec(ctx, string(sqlBytes)); err != nil {
			return fmt.Errorf("execute migration %s: %w", name, err)
		}
	}
	return nil
}

type seedListing struct {
	ID           string
	Title        string
	Price        int
	Category     string
	Condition    string
	Location     string
	Shipping     string
	Image        string
	Description  string
	Specs        []string
	SellerName   string
	SellerHandle string
	SellerEmail  string
}

func SeedListings(ctx context.Context, pool *pgxpool.Pool) error {
	seeds := []seedListing{
		{
			ID:           "arduino-uno-r3-kit",
			Title:        "Arduino Uno R3 + USB Cable (Barely Used)",
			Price:        450,
			Category:     "Microcontrollers",
			Condition:    "Tested Used",
			Location:     "Bengaluru, KA",
			Shipping:     "Pickup or Ship",
			Image:        "/modules/arduino.png",
			Description:  "Used for a single weekend sensor prototype before moving to ESP32. All digital and analog pins tested, bootloader intact, includes braided USB-B cable.",
			Specs:        []string{"ATmega328P @ 16MHz", "5V Logic", "14 Digital I/O, 6 Analog"},
			SellerName:   "Aarav Mehta",
			SellerHandle: "@aarav.pcb",
			SellerEmail:  "aarav.mehta@buildmates.org",
		},
		{
			ID:           "raspberry-pi-4b-4gb",
			Title:        "Raspberry Pi 4 Model B (4GB RAM) + Heatsink",
			Price:        3800,
			Category:     "Single-Board",
			Condition:    "Tested Used",
			Location:     "Pune, MH",
			Shipping:     "Ships Pan-India",
			Image:        "/modules/raspberry-pi.png",
			Description:  "Pulled from a home-lab OctoPrint rig after upgrading to Pi 5. Clean HDMI ports, dual-band Wi-Fi tested, aluminum heatsink pre-installed.",
			Specs:        []string{"4GB LPDDR4", "Dual Micro-HDMI", "Gigabit Ethernet + USB 3.0"},
			SellerName:   "Diya Nair",
			SellerHandle: "@diya.builds",
			SellerEmail:  "diya.nair@buildmates.org",
		},
		{
			ID:           "bme280-iot-sensor-pack",
			Title:        "LoRa + Environmental Sensor Node (3x Pack)",
			Price:        920,
			Category:     "Sensors",
			Condition:    "Open Box",
			Location:     "Hyderabad, TS",
			Shipping:     "Pickup or Ship",
			Image:        "/modules/iot-sensor.png",
			Description:  "Leftover nodes from an agricultural telemetry batch. Never soldered to headers; factory anti-static bags opened only for continuity check.",
			Specs:        []string{"3.3V I2C / SPI", "Includes 433MHz Whip Antenna", "Low-power sleep"},
			SellerName:   "Rohan Kulkarni",
			SellerHandle: "@rohan.rf",
			SellerEmail:  "rohan.k@buildmates.org",
		},
		{
			ID:           "corexy-hotend-extruder",
			Title:        "Direct-Drive Extruder & 3D Printer Frame Spare",
			Price:        2950,
			Category:     "3D Printing",
			Condition:    "New",
			Location:     "Chennai, TN",
			Shipping:     "Ships Pan-India",
			Image:        "/modules/3d-printer.png",
			Description:  "Ordered two assemblies for a Voron build and only needed one. Includes hardened steel nozzle, pancake stepper, and linear rail carriage.",
			Specs:        []string{"1.75mm Filament", "0.4mm Hardened Nozzle", "24V Heater Cartridge"},
			SellerName:   "Karthik Subramanian",
			SellerHandle: "@karthik.print",
			SellerEmail:  "karthik.s@buildmates.org",
		},
		{
			ID:           "6dof-robotic-arm-kit",
			Title:        "6-DOF Desktop Robotic Arm Kit (MG996R Servos)",
			Price:        4200,
			Category:     "Robotics",
			Condition:    "Tested Used",
			Location:     "Delhi, DL",
			Shipping:     "Local Pickup",
			Image:        "/modules/robotic-arm.png",
			Description:  "Anodized aluminum brackets with 6 metal-gear servos already calibrated. Great for inverse-kinematics testing or pick-and-place demos.",
			Specs:        []string{"6x MG996R Metal Gear", "PCA9685 Driver Included", "4.8V-6V Input"},
			SellerName:   "Sneha Verma",
			SellerHandle: "@sneha.mech",
			SellerEmail:  "sneha.v@buildmates.org",
		},
		{
			ID:           "oled-i2c-display-bundle",
			Title:        "0.96-inch OLED I2C Displays (Pack of 4)",
			Price:        540,
			Category:     "Sensors",
			Condition:    "New",
			Location:     "Bengaluru, KA",
			Shipping:     "Pickup or Ship",
			Image:        "/modules/oled.png",
			Description:  "Unused white-on-black SSD1306 128x64 OLED modules with pre-soldered 4-pin headers. Surplus from a classroom workshop.",
			Specs:        []string{"128x64 Resolution", "SSD1306 I2C (0x3C)", "3.3V - 5V Compatible"},
			SellerName:   "Vikram Joshi",
			SellerHandle: "@vikram.vlsi",
			SellerEmail:  "vikram.j@buildmates.org",
		},
		{
			ID:           "custom-carrier-board-pcb",
			Title:        "PCIe / Compute Carrier Test Board + Logic Headers",
			Price:        1650,
			Category:     "Bench Tools",
			Condition:    "Open Box",
			Location:     "Mumbai, MH",
			Shipping:     "Ships Pan-India",
			Image:        "/modules/motherboard.png",
			Description:  "Spare bench test carrier board with broken-out UART, JTAG, and 5V/3.3V power rails for quick bring-up and oscilloscope probing.",
			Specs:        []string{"4-Layer ENIG Finish", "JTAG + SWD Breakouts", "USB-C PD 5V/3A"},
			SellerName:   "Neha Deshmukh",
			SellerHandle: "@neha.hw",
			SellerEmail:  "neha.d@buildmates.org",
		},
		{
			ID:           "cnc-spur-gear-set",
			Title:        "Machined Delrin & Brass Spur Gear Assortment",
			Price:        680,
			Category:     "Robotics",
			Condition:    "New",
			Location:     "Pune, MH",
			Shipping:     "Pickup or Ship",
			Image:        "/modules/gear.png",
			Description:  "Module 1.0 precision gears (16T, 24T, 32T, 48T) with 5mm and 8mm D-shaft bores. Unused leftovers from a rover drivetrain.",
			Specs:        []string{"Module 1.0 Pitch", "5mm & 8mm Bores", "M3 Set Screws Included"},
			SellerName:   "Arjun Rao",
			SellerHandle: "@arjun.drive",
			SellerEmail:  "arjun.r@buildmates.org",
		},
	}

	const q = `
		INSERT INTO listings (
			id, title, price, category, condition, location, shipping,
			image, description, specs, seller_name, seller_handle, seller_email
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7,
			$8, $9, $10, $11, $12, $13
		)
		ON CONFLICT (id) DO NOTHING
	`

	for _, s := range seeds {
		specsJSON, err := json.Marshal(s.Specs)
		if err != nil {
			return err
		}
		if _, err := pool.Exec(ctx, q,
			s.ID, s.Title, s.Price, s.Category, s.Condition, s.Location, s.Shipping,
			s.Image, s.Description, specsJSON, s.SellerName, s.SellerHandle, s.SellerEmail,
		); err != nil {
			return fmt.Errorf("seed listing %s: %w", s.ID, err)
		}
	}

	return nil
}
