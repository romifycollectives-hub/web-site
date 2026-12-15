/* =====================================================================
   ROMIFY TRIPS  —  edit this file to add, remove or change trips.
   (All 13 trips below are PLACEHOLDERS: replace with real packages.)

   name    Trip title shown on the card and in the enquiry form
   type    group | custom | bike | trek | solo   (decides the filter tab)
   region  Short place line, e.g. "Idukki, Kerala"
   from    3-letter start code on the ticket ("COK" = Kochi, "YOU" = your city)
   to      3-letter destination code on the ticket
   days    Duration text, e.g. "3D / 2N"
   price   Starting price per person in rupees, numbers only (6999),
           or null for "On request"
   date    Next departure "YYYY-MM-DD", or null for "Your dates"
   rank    Order used by the "Recommended" sort (1 = first)
   image   Card picture. Put a JPG/PNG/WEBP/SVG in assets/images/trips/
           and write its path here. Best size: 1200 x 750 px (16:10).
   ===================================================================== */
window.ROMIFY_TRIPS = [
  { name: "Munnar & Vattavada Weekend", type: "group", region: "Idukki, Kerala", from: "COK", to: "MNR", days: "3D / 2N", price: 6999, date: "2026-11-27", rank: 1, image: "assets/images/trips/munnar-and-vattavada-weekend.svg" },
  { name: "Kochi → Vagamon → Idukki Ride", type: "bike", region: "Kerala ghats", from: "COK", to: "VGM", days: "3D / 2N", price: 7499, date: "2026-12-05", rank: 2, image: "assets/images/trips/kochi-vagamon-idukki-ride.svg" },
  { name: "Kedarkantha Winter Trek", type: "trek", region: "Uttarakhand", from: "COK", to: "KDK", days: "7D / 6N", price: 16999, date: "2026-12-26", rank: 3, image: "assets/images/trips/kedarkantha-winter-trek.svg" },
  { name: "Varkala Solo Slow Stay", type: "solo", region: "Thiruvananthapuram", from: "COK", to: "VKL", days: "4D / 3N", price: 6999, date: "2026-12-04", rank: 4, image: "assets/images/trips/varkala-solo-slow-stay.svg" },
  { name: "Kerala Family Holiday", type: "custom", region: "Munnar · Alleppey · Kochi", from: "YOU", to: "KER", days: "5–7 days", price: null, date: null, rank: 5, image: "assets/images/trips/kerala-family-holiday.svg" },
  { name: "Winter Spiti Expedition", type: "group", region: "Himachal Pradesh", from: "COK", to: "SPT", days: "9D / 8N", price: 24999, date: "2027-01-15", rank: 6, image: "assets/images/trips/winter-spiti-expedition.svg" },
  { name: "Chembra Peak & Wayanad", type: "trek", region: "Wayanad, Kerala", from: "COK", to: "WYD", days: "3D / 2N", price: 5999, date: "2026-11-20", rank: 7, image: "assets/images/trips/chembra-peak-and-wayanad.svg" },
  { name: "Coorg & Chikmagalur Coffee Ride", type: "bike", region: "Karnataka", from: "COK", to: "CKM", days: "4D / 3N", price: 11999, date: "2027-01-22", rank: 8, image: "assets/images/trips/coorg-and-chikmagalur-coffee-ride.svg" },
  { name: "Hampi Solo Backpacking", type: "solo", region: "Karnataka", from: "COK", to: "HMP", days: "4D / 3N", price: 7999, date: "2027-01-08", rank: 9, image: "assets/images/trips/hampi-solo-backpacking.svg" },
  { name: "Gokarna Beach Trek & Camp", type: "group", region: "Karnataka coast", from: "COK", to: "GOK", days: "4D / 3N", price: 8499, date: "2026-12-11", rank: 10, image: "assets/images/trips/gokarna-beach-trek-and-camp.svg" },
  { name: "Kudremukh Trek", type: "trek", region: "Karnataka", from: "COK", to: "KDM", days: "3D / 2N", price: 6499, date: "2026-12-18", rank: 11, image: "assets/images/trips/kudremukh-trek.svg" },
  { name: "Ladakh Bike Expedition", type: "bike", region: "Ladakh", from: "COK", to: "IXL", days: "11D / 10N", price: 42999, date: "2027-06-10", rank: 12, image: "assets/images/trips/ladakh-bike-expedition.svg" },
  { name: "Bali Custom Escape", type: "custom", region: "Indonesia", from: "YOU", to: "DPS", days: "5–8 days", price: null, date: null, rank: 13, image: "assets/images/trips/bali-custom-escape.svg" }
];
