// Curated electronics catalogue used by the storefront when the API is
// unreachable or still serves the legacy shoe catalogue. It mirrors the same
// Product/Shop shape and query behaviour as the backend so every existing page,
// cart and filter keeps working without special cases.

import type { PageMeta, Product, ProductQuery, Shop, SizeStock } from "./api";

export const ELECTRONICS_CATEGORIES = [
  "smartwatches",
  "laptops",
  "phones",
  "audio",
  "speakers",
  "chargers",
  "lights",
  "accessories",
  "other",
] as const;

export type ElectronicsCategory = (typeof ELECTRONICS_CATEGORIES)[number];

export function isElectronicsCategory(category?: string | null) {
  return Boolean(category && (ELECTRONICS_CATEGORIES as readonly string[]).includes(category));
}

function optionStock(entries: [string, number][]): SizeStock[] {
  return entries.map(([size, quantity]) => ({ size, quantity }));
}

const shops: Shop[] = [
  {
    id: "shop-devicetechmart",
    name: "Devicetechmart",
    doorNumber: "G-01",
    floor: "Ground floor",
    address: "Devicetechmart Arcade, Kigali",
    description: "Our single store for smartwatches, phones, audio, laptops and everyday tech essentials.",
    phone: "+250 788 300 101",
    creditValue: 1000,
  },
];

const shopById = new Map(shops.map((shop) => [shop.id, shop]));

type Seed = {
  id: string;
  name: string;
  brand: string;
  category: ElectronicsCategory;
  price: number;
  description: string;
  images: string[];
  shopId: string;
  options: [string, number][];
  soldCount: number;
  daysAgo: number;
};

const seeds: Seed[] = [
  {
    id: "gb-studio-softbox-light",
    name: "Studio Softbox Light on Stand",
    brand: "StudioPro",
    category: "lights",
    price: 65000,
    description:
      "Professional octagonal softbox light with adjustable stand for studio photography, product shots and video recording.",
    images: ["/gadgets/products/studio-softbox-light-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Single kit",3]],
    soldCount: 66,
    daysAgo: 1,
  },
  {
    id: "gb-bar-stools",
    name: "Round Bar Stool Set",
    brand: "HomeStyle",
    category: "other",
    price: 30000,
    description:
      "Sturdy round stool with a cushioned seat and metal frame, suitable for the shop counter, salon or home.",
    images: ["/gadgets/products/bar-stools-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Blue",4],["Grey",4],["Black",4]],
    soldCount: 65,
    daysAgo: 2,
  },
  {
    id: "gb-touch-wireless-keyboard",
    name: "10-Inch Touch Wireless Keyboard",
    brand: "Wireless Tech",
    category: "accessories",
    price: 25000,
    description:
      "Compact 10-inch wireless touch keyboard with built-in touchpad, compatible with Windows, Android and iOS devices.",
    images: ["/gadgets/products/touch-wireless-keyboard-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",8]],
    soldCount: 64,
    daysAgo: 3,
  },
  {
    id: "gb-s69-pro-party-speaker",
    name: "S69 Pro Portable Party Speaker",
    brand: "S69",
    category: "speakers",
    price: 150000,
    description:
      "Portable high-power party speaker with bright RGB lights, FM radio, Bluetooth and a built-in 8000mAh rechargeable battery.",
    images: ["/gadgets/products/s69-pro-party-speaker-1.jpeg","/gadgets/products/s69-pro-party-speaker-2.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",4]],
    soldCount: 63,
    daysAgo: 4,
  },
  {
    id: "gb-3-in-1-charging-cable",
    name: "3-in-1 USB Charging Cable",
    brand: "HOT",
    category: "accessories",
    price: 8000,
    description:
      "Durable multi-tip charging cable with Lightning, USB-C and Micro-USB connectors for charging all your everyday devices.",
    images: ["/gadgets/products/3-in-1-charging-cable-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",15]],
    soldCount: 62,
    daysAgo: 5,
  },
  {
    id: "gb-hdtv-premium-hdmi-cable",
    name: "HDTV Premium HDMI Cable",
    brand: "HDTV",
    category: "accessories",
    price: 10000,
    description:
      "High-speed HDMI cable for crisp HD video and audio between TVs, monitors, projectors and streaming devices.",
    images: ["/gadgets/products/hdtv-premium-hdmi-cable-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["1.5m",10]],
    soldCount: 61,
    daysAgo: 6,
  },
  {
    id: "gb-20000mah-power-bank",
    name: "20,000mAh Digital Power Bank",
    brand: "PowerMax",
    category: "chargers",
    price: 40000,
    description:
      "High-capacity 20,000mAh power bank with digital battery display and dual USB output for charging phones and accessories on the go.",
    images: ["/gadgets/products/20000mah-power-bank-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",9]],
    soldCount: 60,
    daysAgo: 7,
  },
  {
    id: "gb-dell-optical-mouse",
    name: "Dell 2000DPI Optical Mouse",
    brand: "Dell",
    category: "accessories",
    price: 15000,
    description:
      "Reliable wired Dell optical mouse with 2000 DPI tracking for smooth everyday office and home computing.",
    images: ["/gadgets/products/dell-optical-mouse-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",10]],
    soldCount: 59,
    daysAgo: 8,
  },
  {
    id: "gb-qy66-lavalier-microphone",
    name: "QY66 Lavalier Microphone",
    brand: "QY",
    category: "audio",
    price: 25000,
    description:
      "Clip-on lavalier microphone with windscreen for clear voice recording, interviews, videos and live streaming.",
    images: ["/gadgets/products/qy66-lavalier-microphone-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",8]],
    soldCount: 58,
    daysAgo: 9,
  },
  {
    id: "gb-air-fly-mouse",
    name: "Air Fly Wireless Presenter Mouse",
    brand: "Air Fly",
    category: "accessories",
    price: 25000,
    description:
      "Wireless air mouse and presenter remote with gyroscope control, ideal for smart TVs, Android boxes and presentations.",
    images: ["/gadgets/products/air-fly-mouse-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",7]],
    soldCount: 57,
    daysAgo: 10,
  },
  {
    id: "gb-hdtv-usb-capture-card",
    name: "HDTV USB 3.0 Video Capture Card",
    brand: "HDTV",
    category: "accessories",
    price: 45000,
    description:
      "USB 3.0 HDMI video capture card for recording and streaming gameplay or connecting a camera to your computer.",
    images: ["/gadgets/products/hdtv-usb-capture-card-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Standard",6]],
    soldCount: 56,
    daysAgo: 11,
  },
  {
    id: "gb-moxom-usb-c-cable",
    name: "MOXOM USB-A to USB-C Fast Cable",
    brand: "MOXOM",
    category: "accessories",
    price: 6000,
    description:
      "High-efficiency USB-A to USB-C cable designed for fast charging and high-speed data transmission.",
    images: ["/gadgets/products/moxom-usb-c-cable-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["1m",14]],
    soldCount: 55,
    daysAgo: 12,
  },
  {
    id: "gb-usb-wifi-adapter",
    name: "USB Wireless N Wi-Fi Adapter",
    brand: "Wireless Tech",
    category: "accessories",
    price: 15000,
    description:
      "Compact USB Wi-Fi adapter that adds wireless connectivity to desktop and laptop computers.",
    images: ["/gadgets/products/usb-wifi-adapter-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Standard",12]],
    soldCount: 54,
    daysAgo: 13,
  },
  {
    id: "gb-type-c-ethernet-adapter",
    name: "Type-C 3.1 USB 3.0 Ethernet Adapter",
    brand: "HDTV",
    category: "accessories",
    price: 30000,
    description:
      "USB-C to Gigabit Ethernet adapter for fast, stable wired internet on modern laptops and tablets.",
    images: ["/gadgets/products/type-c-ethernet-adapter-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Standard",7]],
    soldCount: 53,
    daysAgo: 14,
  },
  {
    id: "gb-wifi-adapter-antenna",
    name: "USB Wi-Fi Adapter with Antenna",
    brand: "Wireless Tech",
    category: "accessories",
    price: 20000,
    description:
      "High-gain USB Wi-Fi adapter with external antenna for stronger wireless reception on desktops and laptops.",
    images: ["/gadgets/products/wifi-adapter-antenna-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Standard",9]],
    soldCount: 52,
    daysAgo: 15,
  },
  {
    id: "gb-sandisk-extreme-pro-microsd",
    name: "SanDisk Extreme Pro microSD Card",
    brand: "SanDisk",
    category: "accessories",
    price: 35000,
    description:
      "Fast SanDisk Extreme Pro microSD memory card for action cameras, drones, phones and portable media devices.",
    images: ["/gadgets/products/sandisk-extreme-pro-microsd-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["128GB",5]],
    soldCount: 51,
    daysAgo: 16,
  },
  {
    id: "gb-wapoices-laptop-backpack",
    name: "WAPOICE Laptop Backpack",
    brand: "WAPOICE",
    category: "accessories",
    price: 35000,
    description:
      "Durable padded backpack with multiple compartments for carrying a laptop, charger and daily essentials safely.",
    images: ["/gadgets/products/wapoices-laptop-backpack-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Blue",6]],
    soldCount: 50,
    daysAgo: 17,
  },
  {
    id: "gb-xiaomi-tv-box-s",
    name: "Xiaomi TV Box S 4K",
    brand: "Xiaomi",
    category: "accessories",
    price: 85000,
    description:
      "Xiaomi TV Box S streaming media player with Google TV, 4K HDR output and voice-enabled remote control.",
    images: ["/gadgets/products/xiaomi-tv-box-s-1.jpeg","/gadgets/products/xiaomi-tv-box-s-2.jpeg","/gadgets/products/xiaomi-tv-box-s-3.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["2GB/8GB",5]],
    soldCount: 88,
    daysAgo: 18,
  },
  {
    id: "gb-led-selfie-stick-tripod",
    name: "Live Broadcast LED Selfie Stick Tripod",
    brand: "Live",
    category: "accessories",
    price: 25000,
    description:
      "Extendable selfie stick and tripod with built-in LED fill light and Bluetooth remote for live streaming and content creation.",
    images: ["/gadgets/products/led-selfie-stick-tripod-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",7]],
    soldCount: 48,
    daysAgo: 19,
  },
  {
    id: "gb-extendable-selfie-tripod",
    name: "Extendable Selfie Stick Tripod",
    brand: "Lung",
    category: "accessories",
    price: 25000,
    description:
      "Lightweight aluminium selfie stick tripod with detachable phone holder and wireless shutter remote.",
    images: ["/gadgets/products/extendable-selfie-tripod-1.jpeg","/gadgets/products/extendable-selfie-tripod-2.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",8]],
    soldCount: 47,
    daysAgo: 20,
  },
  {
    id: "gb-full-hd-mini-projector",
    name: "Full HD Mini Home Projector",
    brand: "HDTV",
    category: "other",
    price: 250000,
    description:
      "Compact full HD projector for movies, gaming and presentations, with an adjustable stand and built-in speaker.",
    images: ["/gadgets/products/full-hd-mini-projector-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",4]],
    soldCount: 46,
    daysAgo: 21,
  },
  {
    id: "gb-mini-led-projector",
    name: "Mini LED Portable Projector",
    brand: "HDTV",
    category: "other",
    price: 220000,
    description:
      "Portable mini projector with bright LED display for home cinema, outdoor movie nights and small presentations.",
    images: ["/gadgets/products/mini-led-projector-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Orange",4]],
    soldCount: 45,
    daysAgo: 22,
  },
  {
    id: "gb-e27-smart-camera-bulb",
    name: "E27 Smart Bulb Security Camera",
    brand: "SmartHome",
    category: "other",
    price: 45000,
    description:
      "360-degree panoramic bulb camera with night vision, motion detection and phone app monitoring in a standard E27 socket.",
    images: ["/gadgets/products/e27-smart-camera-bulb-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",8]],
    soldCount: 44,
    daysAgo: 23,
  },
  {
    id: "gb-cale-icool-5-hair-clipper",
    name: "CALE iCool 5 Hair Clipper",
    brand: "CALE",
    category: "other",
    price: 35000,
    description:
      "Rechargeable professional hair clipper with a sharp steel blade and adjustable cutting length for home grooming.",
    images: ["/gadgets/products/cale-icool-5-hair-clipper-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Gold",6]],
    soldCount: 43,
    daysAgo: 24,
  },
  {
    id: "gb-rechargeable-hair-clipper",
    name: "Rechargeable Hair Clipper",
    brand: "CALE",
    category: "other",
    price: 35000,
    description:
      "Cordless rechargeable hair clipper with precision blade and multiple guards for clean, comfortable haircuts.",
    images: ["/gadgets/products/rechargeable-hair-clipper-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Silver",6]],
    soldCount: 42,
    daysAgo: 25,
  },
  {
    id: "gb-fire-tv-stick-hd",
    name: "Amazon Fire TV Stick HD",
    brand: "Amazon",
    category: "accessories",
    price: 75000,
    description:
      "Amazon Fire TV Stick HD streaming device with Alexa voice remote for watching popular apps in full HD.",
    images: ["/gadgets/products/fire-tv-stick-hd-1.jpeg","/gadgets/products/fire-tv-stick-hd-2.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["HD",6]],
    soldCount: 41,
    daysAgo: 26,
  },
  {
    id: "gb-huawei-4g-mobile-wifi",
    name: "Huawei 4G Mobile Wi-Fi 5",
    brand: "Huawei",
    category: "accessories",
    price: 90000,
    description:
      "Portable Huawei 4G LTE mobile Wi-Fi hotspot with long battery life for internet access anywhere.",
    images: ["/gadgets/products/huawei-4g-mobile-wifi-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",5]],
    soldCount: 40,
    daysAgo: 27,
  },
  {
    id: "gb-toshiba-canvio-basics-2tb",
    name: "Toshiba Canvio Basics 2TB External HDD",
    brand: "Toshiba",
    category: "accessories",
    price: 140000,
    description:
      "Slim portable 2TB external hard drive with USB 3.0 for fast backups and extra storage for work, photos and media.",
    images: ["/gadgets/products/toshiba-canvio-basics-2tb-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["2TB",5]],
    soldCount: 39,
    daysAgo: 28,
  },
  {
    id: "gb-xiaomi-mi-tv-stick",
    name: "Xiaomi Mi TV Stick FHD",
    brand: "Xiaomi",
    category: "accessories",
    price: 55000,
    description:
      "Compact Xiaomi Mi TV Stick with Android TV, full HD streaming and a Bluetooth voice remote.",
    images: ["/gadgets/products/xiaomi-mi-tv-stick-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["FHD",6]],
    soldCount: 38,
    daysAgo: 29,
  },
  {
    id: "gb-fcelek-4g-lte-router",
    name: "FC-ELEK 4G LTE Wireless Modem Wi-Fi Pro",
    brand: "FC-ELEK",
    category: "accessories",
    price: 85000,
    description:
      "4G LTE wireless modem and Wi-Fi router with SIM slot and 300Mbps speeds for homes and small offices.",
    images: ["/gadgets/products/fcelek-4g-lte-router-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["300Mbps",5]],
    soldCount: 37,
    daysAgo: 30,
  },
  {
    id: "gb-jbl-tune-230nc",
    name: "JBL Tune 230NC TWS Earbuds",
    brand: "JBL",
    category: "audio",
    price: 85000,
    description:
      "True wireless JBL earbuds with active noise cancelling, pure bass sound and a compact charging case.",
    images: ["/gadgets/products/jbl-tune-230nc-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",7]],
    soldCount: 36,
    daysAgo: 31,
  },
  {
    id: "gb-samsung-galaxy-buds2-pro",
    name: "Samsung Galaxy Buds2 Pro",
    brand: "Samsung",
    category: "audio",
    price: 180000,
    description:
      "Premium Samsung wireless earbuds with intelligent ANC, rich 24-bit audio and a comfortable secure fit.",
    images: ["/gadgets/products/samsung-galaxy-buds2-pro-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Graphite",4]],
    soldCount: 90,
    daysAgo: 32,
  },
  {
    id: "gb-jbl-tune-520bt",
    name: "JBL Tune 520BT Wireless Headphones",
    brand: "JBL",
    category: "audio",
    price: 70000,
    description:
      "Lightweight JBL on-ear wireless headphones with JBL Pure Bass sound and long battery life.",
    images: ["/gadgets/products/jbl-tune-520bt-1.jpeg","/gadgets/products/jbl-tune-520bt-2.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",7],["Blue",5]],
    soldCount: 80,
    daysAgo: 33,
  },
  {
    id: "gb-winstar-cj36-phone-stand",
    name: "WINSTAR CJ-36 Desktop Phone Stand",
    brand: "WINSTAR",
    category: "accessories",
    price: 8000,
    description:
      "Adjustable multifunction desktop phone and tablet stand with foldable design for comfortable viewing.",
    images: ["/gadgets/products/winstar-cj36-phone-stand-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",12]],
    soldCount: 33,
    daysAgo: 34,
  },
  {
    id: "gb-j30-wireless-microphone",
    name: "J30 Wireless Lavalier Microphone",
    brand: "J30",
    category: "audio",
    price: 45000,
    description:
      "Compact wireless lavalier microphone system with noise reduction and charging case for interviews and videos.",
    images: ["/gadgets/products/j30-wireless-microphone-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Type-C",6],["Lightning",6]],
    soldCount: 32,
    daysAgo: 35,
  },
  {
    id: "gb-tp-link-300mbps-router",
    name: "TP-Link 300Mbps Wireless N Router",
    brand: "TP-Link",
    category: "accessories",
    price: 45000,
    description:
      "TP-Link wireless N router with 300Mbps speeds and wide coverage for everyday home internet.",
    images: ["/gadgets/products/tp-link-300mbps-router-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",6]],
    soldCount: 31,
    daysAgo: 36,
  },
  {
    id: "gb-jbl-go-5",
    name: "JBL Go 5 Portable Speaker",
    brand: "JBL",
    category: "speakers",
    price: 65000,
    description:
      "Ultra-portable JBL Bluetooth speaker with bold sound, waterproof design and long playtime.",
    images: ["/gadgets/products/jbl-go-5-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",8],["Blue",6]],
    soldCount: 112,
    daysAgo: 37,
  },
  {
    id: "gb-d-link-dwr-m920",
    name: "D-Link DWR-M920 4G LTE Router",
    brand: "D-Link",
    category: "accessories",
    price: 120000,
    description:
      "D-Link 4G LTE router with N300 Wi-Fi, SIM card slot and WPA3 security for fast home internet.",
    images: ["/gadgets/products/d-link-dwr-m920-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",5]],
    soldCount: 29,
    daysAgo: 38,
  },
  {
    id: "gb-ps4-dualshock-4-controller",
    name: "Sony PS4 DualShock 4 Wireless Controller",
    brand: "Sony",
    category: "accessories",
    price: 65000,
    description:
      "Official-style DualShock 4 wireless controller for PlayStation 4 with responsive thumbsticks, triggers and share button.",
    images: ["/gadgets/products/ps4-dualshock-4-controller-1.jpeg","/gadgets/products/ps4-dualshock-4-controller-2.jpeg","/gadgets/products/ps4-dualshock-4-controller-3.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",6]],
    soldCount: 28,
    daysAgo: 39,
  },
  {
    id: "gb-xprinter-mini-printer",
    name: "Xprinter Mini Thermal Printer",
    brand: "Xprinter",
    category: "accessories",
    price: 150000,
    description:
      "Compact mini portable printer for receipts, labels, notes and photos, with Bluetooth phone connectivity.",
    images: ["/gadgets/products/xprinter-mini-printer-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",4]],
    soldCount: 27,
    daysAgo: 40,
  },
  {
    id: "gb-360-smart-security-camera",
    name: "360 Smart Security Camera",
    brand: "SmartHome",
    category: "other",
    price: 50000,
    description:
      "Full HD 360-degree pan-and-tilt indoor security camera with night vision, motion tracking and mobile app access.",
    images: ["/gadgets/products/360-smart-security-camera-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",7]],
    soldCount: 26,
    daysAgo: 41,
  },
  {
    id: "gb-beats-solo3-headphones",
    name: "Beats Solo3 Wireless Headphones",
    brand: "Beats",
    category: "audio",
    price: 180000,
    description:
      "Beats Solo3 wireless on-ear headphones with up to 40 hours of battery life and rich, balanced sound.",
    images: ["/gadgets/products/beats-solo3-headphones-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",5]],
    soldCount: 25,
    daysAgo: 42,
  },
  {
    id: "gb-power-strip-with-usb",
    name: "Power Strip with USB Ports",
    brand: "KODS",
    category: "accessories",
    price: 20000,
    description:
      "Multi-outlet extension power strip with surge protection and USB charging ports for home and office devices.",
    images: ["/gadgets/products/power-strip-with-usb-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["1.5m",10]],
    soldCount: 24,
    daysAgo: 43,
  },
  {
    id: "gb-modio-m132-smartphone",
    name: "Modio M132 4G Smartphone",
    brand: "Modio",
    category: "phones",
    price: 120000,
    description:
      "Modio M132 dual-SIM Android smartphone with a large display, triple rear camera and all-day battery.",
    images: ["/gadgets/products/modio-m132-smartphone-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["64GB",6]],
    soldCount: 23,
    daysAgo: 44,
  },
  {
    id: "gb-tp-link-ac750-extender",
    name: "TP-Link AC750 Mesh Wi-Fi Extender",
    brand: "TP-Link",
    category: "accessories",
    price: 45000,
    description:
      "TP-Link AC750 dual-band Wi-Fi range extender that boosts coverage and removes dead zones at home.",
    images: ["/gadgets/products/tp-link-ac750-extender-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",6]],
    soldCount: 22,
    daysAgo: 45,
  },
  {
    id: "gb-modio-m73-kids-tablet",
    name: "Modio M73 Kids Tablet",
    brand: "Modio",
    category: "other",
    price: 130000,
    description:
      "Kid-friendly Modio M73 Android tablet with a protective bumper case, parental controls and preloaded learning apps.",
    images: ["/gadgets/products/modio-m73-kids-tablet-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Pink",4],["Blue",4]],
    soldCount: 21,
    daysAgo: 46,
  },
  {
    id: "gb-jbl-boombox-3",
    name: "JBL Boombox 3 Portable Speaker",
    brand: "JBL",
    category: "speakers",
    price: 450000,
    description:
      "Powerful JBL Boombox 3 Bluetooth speaker with deep bass, 24-hour battery life and rugged waterproof build.",
    images: ["/gadgets/products/jbl-boombox-3-1.jpeg","/gadgets/products/jbl-boombox-3-2.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",3]],
    soldCount: 105,
    daysAgo: 47,
  },
  {
    id: "gb-philips-neopix-110",
    name: "Philips NeoPix 110 Projector",
    brand: "Philips",
    category: "other",
    price: 350000,
    description:
      "Philips NeoPix 110 home projector with HD resolution and easy setup for movies, gaming and presentations.",
    images: ["/gadgets/products/philips-neopix-110-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",3]],
    soldCount: 19,
    daysAgo: 48,
  },
  {
    id: "gb-jbl-partybox-club-120",
    name: "JBL PartyBox Club 120 Speaker",
    brand: "JBL",
    category: "speakers",
    price: 400000,
    description:
      "JBL PartyBox Club 120 party speaker with powerful sound, dynamic light show and splash-proof design.",
    images: ["/gadgets/products/jbl-partybox-club-120-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",3]],
    soldCount: 18,
    daysAgo: 49,
  },
  {
    id: "gb-jbl-xtreme-4",
    name: "JBL Xtreme 4 Portable Speaker",
    brand: "JBL",
    category: "speakers",
    price: 350000,
    description:
      "JBL Xtreme 4 Bluetooth speaker with massive JBL Pro Sound, deep bass, rugged waterproof design and long battery life.",
    images: ["/gadgets/products/jbl-xtreme-4-1.jpeg","/gadgets/products/jbl-xtreme-4-2.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",3]],
    soldCount: 72,
    daysAgo: 50,
  },
  {
    id: "gb-jbl-charge-5",
    name: "JBL Charge 5 Portable Speaker",
    brand: "JBL",
    category: "speakers",
    price: 180000,
    description:
      "JBL Charge 5 waterproof Bluetooth speaker with bold sound, built-in power bank and 20 hours of playtime.",
    images: ["/gadgets/products/jbl-charge-5-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",5],["Blue",4]],
    soldCount: 98,
    daysAgo: 51,
  },
  {
    id: "gb-harman-kardon-onyx-studio-9",
    name: "Harman Kardon Onyx Studio 9 Speaker",
    brand: "Harman Kardon",
    category: "speakers",
    price: 300000,
    description:
      "Harman Kardon Onyx Studio 9 premium Bluetooth speaker with room-filling sound and elegant modern design.",
    images: ["/gadgets/products/harman-kardon-onyx-studio-9-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",3]],
    soldCount: 15,
    daysAgo: 52,
  },
  {
    id: "gb-soundcore-r50i-nc",
    name: "Soundcore R50i NC Earbuds",
    brand: "Soundcore",
    category: "audio",
    price: 55000,
    description:
      "Soundcore R50i NC true wireless earbuds with active noise cancelling, powerful bass and 36-hour playtime.",
    images: ["/gadgets/products/soundcore-r50i-nc-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",8],["White",5]],
    soldCount: 94,
    daysAgo: 53,
  },
  {
    id: "gb-jbl-partybox-stage-320",
    name: "JBL PartyBox Stage 320 Speaker",
    brand: "JBL",
    category: "speakers",
    price: 500000,
    description:
      "JBL PartyBox Stage 320 high-power party speaker with immersive light show, wheels and Bluetooth connectivity.",
    images: ["/gadgets/products/jbl-partybox-stage-320-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",2]],
    soldCount: 13,
    daysAgo: 54,
  },
  {
    id: "gb-jbl-flip-7",
    name: "JBL Flip 7 Portable Speaker",
    brand: "JBL",
    category: "speakers",
    price: 150000,
    description:
      "JBL Flip 7 waterproof Bluetooth speaker with upgraded JBL Pro Sound, 14 hours of playtime and rugged portable design.",
    images: ["/gadgets/products/jbl-flip-7-1.jpeg","/gadgets/products/jbl-flip-7-2.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",6],["Blue",5]],
    soldCount: 120,
    daysAgo: 55,
  },
  {
    id: "gb-jbl-wireless-microphone-set",
    name: "JBL Wireless Microphone Set",
    brand: "JBL",
    category: "audio",
    price: 70000,
    description:
      "Dual-channel JBL wireless microphone system with receiver for karaoke, events and presentations.",
    images: ["/gadgets/products/jbl-wireless-microphone-set-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Dual",6]],
    soldCount: 11,
    daysAgo: 56,
  },
  {
    id: "gb-xiaomi-outdoor-camera",
    name: "Xiaomi Outdoor Smart Camera",
    brand: "Xiaomi",
    category: "other",
    price: 70000,
    description:
      "Weatherproof Xiaomi outdoor security camera with high-resolution video, night vision and app alerts.",
    images: ["/gadgets/products/xiaomi-outdoor-camera-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",6]],
    soldCount: 10,
    daysAgo: 57,
  },
  {
    id: "gb-karaoke-mixer-mics",
    name: "Karaoke Audio Mixer with Wireless Mics",
    brand: "AudioPro",
    category: "audio",
    price: 150000,
    description:
      "Portable karaoke mixer and amplifier with two wireless microphones, built-in sound effects and Bluetooth playback.",
    images: ["/gadgets/products/karaoke-mixer-mics-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Standard",4]],
    soldCount: 9,
    daysAgo: 58,
  },
  {
    id: "gb-2-4g-game-projector",
    name: "2.4G Wireless Game Projector",
    brand: "HDTV",
    category: "other",
    price: 200000,
    description:
      "Wireless game projector with built-in gaming controllers for family entertainment, movies and presentations.",
    images: ["/gadgets/products/2-4g-game-projector-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Standard",4]],
    soldCount: 8,
    daysAgo: 59,
  },
  {
    id: "gb-airpods-max-2-headphones",
    name: "AirPods Max 2 Bluetooth Headphones",
    brand: "Apple",
    category: "audio",
    price: 120000,
    description:
      "Over-ear wireless Bluetooth headphones with active noise cancellation, spatial sound and a protective smart case.",
    images: ["/gadgets/products/airpods-max-2-headphones-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Silver",4],["Black",4]],
    soldCount: 7,
    daysAgo: 60,
  },
  {
    id: "gb-soundmag-m8-microphone",
    name: "SOUNDMAG M8 Wireless Dual Microphone",
    brand: "SOUNDMAG",
    category: "audio",
    price: 65000,
    description:
      "Dual wireless handheld microphone set with charging case and receiver for parties, karaoke and events.",
    images: ["/gadgets/products/soundmag-m8-microphone-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",5]],
    soldCount: 66,
    daysAgo: 61,
  },
  {
    id: "gb-wireless-over-ear-headphones",
    name: "Wireless Over-Ear Bluetooth Headphones",
    brand: "AudioPro",
    category: "audio",
    price: 40000,
    description:
      "Comfortable over-ear wireless headphones with rich bass, built-in microphone and long battery life.",
    images: ["/gadgets/products/wireless-over-ear-headphones-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",8]],
    soldCount: 65,
    daysAgo: 62,
  },
  {
    id: "gb-bluetooth-soundbar",
    name: "Bluetooth TV Soundbar",
    brand: "AudioPro",
    category: "speakers",
    price: 120000,
    description:
      "Slim Bluetooth soundbar that delivers clear, room-filling sound for your TV, movies and music.",
    images: ["/gadgets/products/bluetooth-soundbar-1.jpeg","/gadgets/products/bluetooth-soundbar-2.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",5]],
    soldCount: 64,
    daysAgo: 63,
  },
  {
    id: "gb-v10s-sound-card-mic",
    name: "V10S Live Sound Card & Condenser Microphone",
    brand: "V10S",
    category: "audio",
    price: 80000,
    description:
      "Professional live sound card with condenser microphone for streaming, karaoke, podcasts and voice recording.",
    images: ["/gadgets/products/v10s-sound-card-mic-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",5]],
    soldCount: 63,
    daysAgo: 64,
  },
  {
    id: "gb-soundcore-q20i-headphones",
    name: "Soundcore Q20i ANC Headphones",
    brand: "Soundcore",
    category: "audio",
    price: 110000,
    description:
      "Soundcore wireless over-ear headphones with hybrid active noise cancellation and long battery life.",
    images: ["/gadgets/products/soundcore-q20i-headphones-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",6]],
    soldCount: 62,
    daysAgo: 65,
  },
  {
    id: "gb-tp-link-300mbps-extender",
    name: "TP-Link 300Mbps Wi-Fi Range Extender",
    brand: "TP-Link",
    category: "accessories",
    price: 35000,
    description:
      "TP-Link 300Mbps Wi-Fi range extender that strengthens your home wireless signal in weak-coverage areas.",
    images: ["/gadgets/products/tp-link-300mbps-extender-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",8]],
    soldCount: 61,
    daysAgo: 66,
  },
  {
    id: "gb-imou-ranger-2-camera",
    name: "Imou Ranger 2 Indoor Security Camera",
    brand: "Imou",
    category: "other",
    price: 70000,
    description:
      "Imou Ranger 2 indoor Wi-Fi camera with 360-degree pan, smart tracking, night vision and two-way audio.",
    images: ["/gadgets/products/imou-ranger-2-camera-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",6]],
    soldCount: 60,
    daysAgo: 67,
  },
  {
    id: "gb-imou-outdoor-camera",
    name: "Imou Full-Color Outdoor Wi-Fi Camera",
    brand: "Imou",
    category: "other",
    price: 85000,
    description:
      "Imou full-color outdoor Wi-Fi smart camera with spotlight, human detection and weather-resistant housing.",
    images: ["/gadgets/products/imou-outdoor-camera-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",5]],
    soldCount: 59,
    daysAgo: 68,
  },
  {
    id: "gb-sunberry-ht88-camera",
    name: "Sunberry HT88 Security Camera",
    brand: "Sunberry",
    category: "other",
    price: 65000,
    description:
      "Sunberry HT88 smart security camera with 5MP clarity, night vision and remote monitoring from your phone.",
    images: ["/gadgets/products/sunberry-ht88-camera-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",6]],
    soldCount: 58,
    daysAgo: 69,
  },
  {
    id: "gb-f5-gimbal-stabilizer",
    name: "F5 3-Axis Handheld Gimbal Stabilizer",
    brand: "F5",
    category: "accessories",
    price: 150000,
    description:
      "3-axis handheld gimbal stabilizer for smartphones and action cameras, with face tracking and gesture control.",
    images: ["/gadgets/products/f5-gimbal-stabilizer-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",4]],
    soldCount: 57,
    daysAgo: 70,
  },
  {
    id: "gb-tokqi-m02-gimbal",
    name: "TOKQI M02 Handheld Gimbal Stabilizer",
    brand: "TOKQI",
    category: "accessories",
    price: 130000,
    description:
      "TOKQI M02 3-axis smartphone gimbal with remote control, multiple shooting modes and portable design.",
    images: ["/gadgets/products/tokqi-m02-gimbal-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",4]],
    soldCount: 56,
    daysAgo: 71,
  },
  {
    id: "gb-hainoteko-watch-4",
    name: "HaiNoTeko Watch 4 Smartwatch",
    brand: "HaiNoTeko",
    category: "smartwatches",
    price: 80000,
    description:
      "HaiNoTeko Watch 4 smartwatch with fitness tracking, heart-rate monitoring, Bluetooth calling and a bright display.",
    images: ["/gadgets/products/hainoteko-watch-4-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",6]],
    soldCount: 55,
    daysAgo: 72,
  },
  {
    id: "gb-hainoteko-hn-120",
    name: "HaiNoTeko HN-120 Neckband Earphones",
    brand: "HaiNoTeko",
    category: "audio",
    price: 25000,
    description:
      "HaiNoTeko HN-120 wireless neckband earphones with 120-hour music playtime, TF card support and clear bass.",
    images: ["/gadgets/products/hainoteko-hn-120-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",10]],
    soldCount: 54,
    daysAgo: 73,
  },
  {
    id: "gb-hainoteko-hn-40",
    name: "HaiNoTeko HN-40 Neckband Earphones",
    brand: "HaiNoTeko",
    category: "audio",
    price: 20000,
    description:
      "HaiNoTeko HN-40 wireless neckband earphones with 40-hour playtime, comfortable fit and clear calls.",
    images: ["/gadgets/products/hainoteko-hn-40-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",10]],
    soldCount: 53,
    daysAgo: 74,
  },
  {
    id: "gb-hainoteko-sports-earbuds",
    name: "HaiNoTeko Sports Wireless Earbuds",
    brand: "HaiNoTeko",
    category: "audio",
    price: 25000,
    description:
      "Waterproof HaiNoTeko sports wireless earbuds with super bass, secure ear hooks and long battery life.",
    images: ["/gadgets/products/hainoteko-sports-earbuds-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",10]],
    soldCount: 52,
    daysAgo: 75,
  },
  {
    id: "gb-hainoteko-rw-01",
    name: "HaiNoTeko RW-01 Waterproof Smartwatch",
    brand: "HaiNoTeko",
    category: "smartwatches",
    price: 65000,
    description:
      "HaiNoTeko RW-01 waterproof smartwatch with fitness modes, heart-rate tracking and Bluetooth notifications.",
    images: ["/gadgets/products/hainoteko-rw-01-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",6]],
    soldCount: 51,
    daysAgo: 76,
  },
  {
    id: "gb-dji-mic-2",
    name: "DJI Mic 2 Wireless Microphone Kit",
    brand: "DJI",
    category: "audio",
    price: 450000,
    description:
      "DJI Mic 2 wireless microphone system with two transmitters, intelligent noise cancelling and charging case.",
    images: ["/gadgets/products/dji-mic-2-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["2 TX + RX",3]],
    soldCount: 50,
    daysAgo: 77,
  },
  {
    id: "gb-2-4g-wireless-microphone",
    name: "2.4G Wireless Microphone System",
    brand: "AudioPro",
    category: "audio",
    price: 50000,
    description:
      "2.4G wireless microphone set with receiver for clear voice capture in videos, interviews and stage use.",
    images: ["/gadgets/products/2-4g-wireless-microphone-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Dual",6]],
    soldCount: 49,
    daysAgo: 78,
  },
  {
    id: "gb-hollyland-lark-m2",
    name: "Hollyland Lark M2 Wireless Microphone",
    brand: "Hollyland",
    category: "audio",
    price: 350000,
    description:
      "Hollyland Lark M2 wireless lavalier microphone system with compact transmitters, noise cancelling and charging case.",
    images: ["/gadgets/products/hollyland-lark-m2-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["2 TX + RX",3]],
    soldCount: 48,
    daysAgo: 79,
  },
  {
    id: "gb-jbl-tune-720bt",
    name: "JBL Tune 720BT Wireless Headphones",
    brand: "JBL",
    category: "audio",
    price: 95000,
    description:
      "JBL Tune 720BT over-ear wireless headphones with JBL Pure Bass sound and up to 76 hours of playtime.",
    images: ["/gadgets/products/jbl-tune-720bt-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",6],["Blue",4]],
    soldCount: 47,
    daysAgo: 80,
  },
  {
    id: "gb-sony-wh-ch520",
    name: "Sony WH-CH520 Wireless Headphones",
    brand: "Sony",
    category: "audio",
    price: 100000,
    description:
      "Sony WH-CH520 wireless on-ear headphones with DSEE Sound, long battery life and comfortable lightweight design.",
    images: ["/gadgets/products/sony-wh-ch520-1.jpeg","/gadgets/products/sony-wh-ch520-2.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",6],["Blue",4]],
    soldCount: 46,
    daysAgo: 81,
  },
  {
    id: "gb-meetion-c490-gaming-kit",
    name: "Meetion C490 4-in-1 Gaming Kit",
    brand: "Meetion",
    category: "accessories",
    price: 80000,
    description:
      "Meetion C490 4-in-1 PC gaming kit including keyboard, mouse, headset and mousepad for a complete setup.",
    images: ["/gadgets/products/meetion-c490-gaming-kit-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",5]],
    soldCount: 45,
    daysAgo: 82,
  },
  {
    id: "gb-powermax-power-socket",
    name: "PowerMax 4-Outlet Power Socket with USB",
    brand: "PowerMax",
    category: "accessories",
    price: 25000,
    description:
      "PowerMax multi-function power socket with four universal outlets and USB ports for charging up to eight devices.",
    images: ["/gadgets/products/powermax-power-socket-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",8]],
    soldCount: 44,
    daysAgo: 83,
  },
  {
    id: "gb-audio-mixer-console",
    name: "Audio Mixer Console with Microphone",
    brand: "AudioPro",
    category: "audio",
    price: 250000,
    description:
      "Multi-channel audio mixer console with microphone for live sound, recording, DJ setups and events.",
    images: ["/gadgets/products/audio-mixer-console-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Standard",3]],
    soldCount: 43,
    daysAgo: 84,
  },
  {
    id: "gb-logitech-h390",
    name: "Logitech H390 USB Headset",
    brand: "Logitech",
    category: "audio",
    price: 55000,
    description:
      "Logitech H390 USB headset with noise-cancelling microphone and easy inline controls for calls and meetings.",
    images: ["/gadgets/products/logitech-h390-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",7]],
    soldCount: 42,
    daysAgo: 85,
  },
  {
    id: "gb-logitech-zone-vibe-100",
    name: "Logitech Zone Vibe 100 Wireless Headset",
    brand: "Logitech",
    category: "audio",
    price: 110000,
    description:
      "Logitech Zone Vibe 100 wireless headset with noise-cancelling mic and plush earcups for work and play.",
    images: ["/gadgets/products/logitech-zone-vibe-100-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Graphite",5]],
    soldCount: 41,
    daysAgo: 86,
  },
  {
    id: "gb-logitech-h540",
    name: "Logitech H540 USB Headset",
    brand: "Logitech",
    category: "audio",
    price: 65000,
    description:
      "Logitech H540 USB headset with high-definition sound, noise-cancelling microphone and on-ear controls.",
    images: ["/gadgets/products/logitech-h540-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",6]],
    soldCount: 40,
    daysAgo: 87,
  },
  {
    id: "gb-logitech-mk220",
    name: "Logitech MK220 Wireless Keyboard & Mouse Combo",
    brand: "Logitech",
    category: "accessories",
    price: 45000,
    description:
      "Compact Logitech MK220 wireless keyboard and mouse combo with reliable 2.4GHz connectivity and long battery life.",
    images: ["/gadgets/products/logitech-mk220-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",7]],
    soldCount: 39,
    daysAgo: 88,
  },
  {
    id: "gb-soundcore-liberty-4-nc",
    name: "Soundcore Liberty 4 NC Earbuds",
    brand: "Soundcore",
    category: "audio",
    price: 95000,
    description:
      "Soundcore Liberty 4 NC true wireless earbuds with adaptive noise cancelling, rich sound and wireless charging.",
    images: ["/gadgets/products/soundcore-liberty-4-nc-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",6],["White",4]],
    soldCount: 68,
    daysAgo: 89,
  },
  {
    id: "gb-logitech-m150",
    name: "Logitech M150 Wireless Mouse",
    brand: "Logitech",
    category: "accessories",
    price: 20000,
    description:
      "Logitech M150 wireless mouse with RGB lighting, reliable connectivity and comfortable everyday shape.",
    images: ["/gadgets/products/logitech-m150-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",10]],
    soldCount: 37,
    daysAgo: 90,
  },
  {
    id: "gb-logitech-m171",
    name: "Logitech M171 Wireless Mouse",
    brand: "Logitech",
    category: "accessories",
    price: 20000,
    description:
      "Logitech M171 wireless mouse with 12-month battery life and plug-and-play USB receiver.",
    images: ["/gadgets/products/logitech-m171-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",10]],
    soldCount: 76,
    daysAgo: 91,
  },
  {
    id: "gb-apple-magic-mouse",
    name: "Apple Magic Mouse",
    brand: "Apple",
    category: "accessories",
    price: 120000,
    description:
      "Apple Magic Mouse with a seamless multi-touch glass surface and rechargeable battery for Mac and iPad.",
    images: ["/gadgets/products/apple-magic-mouse-1.jpeg","/gadgets/products/apple-magic-mouse-2.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["White",5]],
    soldCount: 35,
    daysAgo: 92,
  },
  {
    id: "gb-logitech-m170",
    name: "Logitech M170 Wireless Mouse",
    brand: "Logitech",
    category: "accessories",
    price: 18000,
    description:
      "Logitech M170 wireless mouse with 12-month battery life and comfortable ambidextrous design.",
    images: ["/gadgets/products/logitech-m170-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",10],["Grey",6]],
    soldCount: 34,
    daysAgo: 93,
  },
  {
    id: "gb-logitech-m90",
    name: "Logitech M90 Wired Mouse",
    brand: "Logitech",
    category: "accessories",
    price: 12000,
    description:
      "Logitech M90 wired optical mouse with precise tracking and a durable plug-and-play USB connection.",
    images: ["/gadgets/products/logitech-m90-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",12]],
    soldCount: 33,
    daysAgo: 94,
  },
  {
    id: "gb-logitech-c270",
    name: "Logitech C270 HD Webcam",
    brand: "Logitech",
    category: "accessories",
    price: 55000,
    description:
      "Logitech C270 HD webcam with 720p video, built-in noise-reducing mic and widescreen calling.",
    images: ["/gadgets/products/logitech-c270-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",7]],
    soldCount: 32,
    daysAgo: 95,
  },
  {
    id: "gb-logitech-c920-pro",
    name: "Logitech C920 Pro HD Webcam",
    brand: "Logitech",
    category: "accessories",
    price: 120000,
    description:
      "Logitech C920 Pro HD webcam with 1080p video, stereo audio and automatic HD light correction.",
    images: ["/gadgets/products/logitech-c920-pro-1.jpeg"],
    shopId: "shop-devicetechmart",
    options: [["Black",5]],
    soldCount: 31,
    daysAgo: 96,
  },
];

function toLocalProduct(seed: Seed): Product {
  const shop = shopById.get(seed.shopId);
  const sizes = optionStock(seed.options);
  const totalQuantity = sizes.reduce((sum, item) => sum + item.quantity, 0);
  return {
    id: seed.id,
    name: seed.name,
    brand: seed.brand,
    category: seed.category,
    description: seed.description,
    price: seed.price,
    images: seed.images,
    imageDetails: seed.images.map((url, index) => ({ id: `${seed.id}-image-${index + 1}`, url })),
    sizes,
    availableSizes: sizes.filter((item) => item.quantity > 0).map((item) => item.size),
    totalQuantity,
    inStock: totalQuantity > 0,
    status: "active",
    shopId: seed.shopId,
    shop,
    createdAt: new Date(Date.now() - seed.daysAgo * 86400000).toISOString(),
  };
}

export const localProducts: Product[] = seeds.map(toLocalProduct);

const soldCounts = new Map(seeds.map((seed) => [seed.id, seed.soldCount]));

export function localProductById(id: string) {
  return localProducts.find((product) => product.id === id) ?? null;
}

export function localShopById(id: string) {
  const shop = shopById.get(id);
  if (!shop) return null;
  const productCount = localProducts.filter((product) => product.shopId === id).length;
  return { shop, productCount };
}

export function queryLocalShops(params: { q?: string; page?: number; limit?: number } = {}) {
  const q = params.q?.trim().toLowerCase();
  let list = [...shops];
  if (q) {
    list = list.filter(
      (shop) =>
        shop.name.toLowerCase().includes(q) ||
        shop.doorNumber.toLowerCase().includes(q) ||
        shop.description.toLowerCase().includes(q),
    );
  }
  list.sort((a, b) => a.name.localeCompare(b.name));
  const limit = Math.max(1, params.limit ?? 100);
  const page = Math.max(1, params.page ?? 1);
  const start = (page - 1) * limit;
  const paged = list.slice(start, start + limit);
  const meta: PageMeta = {
    total: list.length,
    page,
    limit,
    pages: Math.max(1, Math.ceil(list.length / limit)),
    hasMore: start + limit < list.length,
  };
  return { shops: paged, meta };
}

export function queryLocalProducts(params: ProductQuery = {}): { products: Product[]; meta: PageMeta } {
  let list = localProducts.filter((product) => product.status === "active");
  const q = params.q?.trim().toLowerCase();
  if (q) {
    list = list.filter((product) =>
      `${product.name} ${product.brand} ${product.category} ${product.description}`.toLowerCase().includes(q),
    );
  }
  if (params.shop) list = list.filter((product) => product.shopId === params.shop);
  if (params.category) list = list.filter((product) => product.category === params.category);
  if (params.inStock !== undefined) list = list.filter((product) => product.inStock === params.inStock);
  if (params.minPrice !== undefined) list = list.filter((product) => product.price >= params.minPrice!);
  if (params.maxPrice !== undefined) list = list.filter((product) => product.price <= params.maxPrice!);

  switch (params.sort) {
    case "price_asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "popular":
      list.sort(
        (a, b) =>
          (soldCounts.get(b.id) ?? 0) - (soldCounts.get(a.id) ?? 0) ||
          (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
      );
      break;
    default:
      list.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  }

  const limit = Math.max(1, params.limit ?? 12);
  const page = Math.max(1, params.page ?? 1);
  const start = (page - 1) * limit;
  const paged = list.slice(start, start + limit);
  const meta: PageMeta = {
    total: list.length,
    page,
    limit,
    pages: Math.max(1, Math.ceil(list.length / limit)),
    hasMore: start + limit < list.length,
  };
  return { products: paged, meta };
}
