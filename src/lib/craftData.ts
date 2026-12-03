export type CraftCategory =
  | "All"
  | "Microcontrollers"
  | "Single-Board"
  | "Sensors"
  | "3D Printing"
  | "Robotics"
  | "Bench Tools";

export type CraftCondition = "New" | "Open Box" | "Tested Used" | "For Parts";

export interface CraftListing {
  id: string;
  title: string;
  price: number;
  category: Exclude<CraftCategory, "All">;
  condition: CraftCondition;
  location: string;
  shipping: "Pickup or Ship" | "Local Pickup" | "Ships Pan-India";
  image: string;
  description: string;
  specs: string[];
  sellerName: string;
  sellerHandle: string;
  sellerEmail: string;
  postedAt: string;
  isUserListing?: boolean;
}

export interface CraftUser {
  id?: string;
  name: string;
  email: string;
  city: string;
  referralCode?: string;
  referralCount?: number;
}

export const CRAFT_CATEGORIES: CraftCategory[] = [
  "All",
  "Microcontrollers",
  "Single-Board",
  "Sensors",
  "3D Printing",
  "Robotics",
  "Bench Tools",
];

export const CRAFT_CONDITIONS: CraftCondition[] = [
  "New",
  "Open Box",
  "Tested Used",
  "For Parts",
];

export const CRAFT_IMAGE_PRESETS = [
  { label: "Arduino / MCU Board", src: "/modules/arduino.png" },
  { label: "Raspberry Pi / SBC", src: "/modules/raspberry-pi.png" },
  { label: "Sensor Module", src: "/modules/iot-sensor.png" },
  { label: "OLED Display", src: "/modules/oled.png" },
  { label: "3D Printer / Parts", src: "/modules/3d-printer.png" },
  { label: "Robotic Arm / Servo", src: "/modules/robotic-arm.png" },
  { label: "Motherboard / PCB", src: "/modules/motherboard.png" },
  { label: "Mechanical Gear", src: "/modules/gear.png" },
];

export const INITIAL_CRAFT_LISTINGS: CraftListing[] = [];

export const CRAFT_USER_KEY = "buildmates_craft_user";
export const CRAFT_LISTINGS_KEY = "buildmates_craft_listings";
export const CRAFT_SAVED_KEY = "buildmates_craft_saved";

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const CATEGORY_PALETTES: Record<Exclude<CraftCategory, "All">, string[]> = {
  Microcontrollers: ["#F4FCF8", "#DCF5EA", "#A8E9CA", "#5CCFA0"],
  "Single-Board": ["#F8FFF2", "#E6FFD6", "#C2FA9E", "#8AE85C"],
  Sensors: ["#FFFDF2", "#FFF4C7", "#FFE380", "#F2C138"],
  "3D Printing": ["#FFF7F3", "#FFE8DC", "#FFC7AB", "#F59365"],
  Robotics: ["#F8F7FF", "#ECE9FF", "#CCC4FF", "#9487F5"],
  "Bench Tools": ["#F5F9FF", "#E3EEFF", "#B5D2FF", "#6BA3FA"],
};

export function getCategoryPalette(
  category: Exclude<CraftCategory, "All">
): string[] {
  return CATEGORY_PALETTES[category] ?? CATEGORY_PALETTES.Microcontrollers;
}
