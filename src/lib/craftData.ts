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
  name: string;
  email: string;
  city: string;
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
