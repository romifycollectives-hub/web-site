/* =====================================================================
   ROMIFY JOURNEYS  —  edit this file to add, remove or change trips.
   ⚠ All trips below are PLACEHOLDERS (names, prices, dates, itineraries).
     Replace them with your real packages before going live.

   name       Trip title (card, journey page, planner)
   type       bike | trek | group | solo | custom   (decides the filter tab)
                bike = Motorcycle Expeditions, trek = Trekking & Nature,
                group = Group Adventures, solo = Solo Travel, custom = Custom Holidays
   scope      domestic | international   (Domestic / International menu links)
   region     Place line, e.g. "Idukki, Kerala"
   activity   Short activity line, e.g. "Road trip & riding"
   from, to   3-letter codes on the ticket ("COK" = Kochi, "YOU" = your city)
   days       Duration text, e.g. "3D / 2N"
   group      Group size text, e.g. "8–14 riders"
   price      Starting price per person in rupees, numbers only, or null = "On request"
   date       Next departure "YYYY-MM-DD", or null = "Your dates"
   rank       Order for the "Recommended" sort (1 = first)
   image      Picture path. Put a JPG/WEBP in assets/images/trips/ (1200 × 750 px)
   overview   One or two sentences for the journey page
   highlights Up to 4 short lines
   itinerary  Day-by-day list: ["Title", "What happens"] per day
   includes / excludes   Optional lists; if left out, the defaults below are used
   ===================================================================== */
window.ROMIFY_DEFAULTS = {
  includes: ["Stays on twin or triple sharing", "Breakfast and dinner", "Ground transport during the trip", "ROMIFY trip lead", "Permits and entry fees on the route"],
  excludes: ["Travel to the starting point", "Lunch and personal expenses", "Travel insurance", "Anything not listed as included"],
  bike: {
    includes: ["Stays on twin or triple sharing", "Breakfast and dinner", "Ride captain and sweep rider", "Backup vehicle for luggage", "Permits on the route"],
    excludes: ["Motorcycle and fuel (rental on request)", "Riding gear", "Lunch and personal expenses", "Travel insurance"]
  },
  custom: {
    includes: ["A plan built around your dates and budget", "Hand-picked stays", "Private transfers", "24×7 support from the ROMIFY team"],
    excludes: ["Flights (we can book them for you)", "Visa fees", "Personal expenses"]
  }
};

window.ROMIFY_TRIPS = [
  { name: "Munnar & Vattavada Weekend", type: "group", scope: "domestic", region: "Idukki, Kerala", activity: "Hill escape & short hikes", from: "COK", to: "MNR", days: "3D / 2N", group: "8–14 travellers", price: 6999, date: "2027-01-29", rank: 1,
    image: "assets/images/trips/munnar-and-vattavada-weekend.svg?v=5",
    overview: "Tea hills, misty viewpoints and the quiet farm village of Vattavada, with a small group and an easy pace.",
    highlights: ["Sunrise over the tea estates", "Vattavada's terraced farms", "Campfire night in the hills"],
    itinerary: [["Kochi to Munnar", "Morning drive up the ghats, waterfalls on the way, evening at the stay."], ["Vattavada", "Drive to Vattavada, village walk through terraced farms, campfire."], ["Sunrise and back", "Sunrise point, tea estate walk, return to Kochi by evening."]] },

  { name: "Kochi → Vagamon → Idukki Ride", type: "bike", scope: "domestic", region: "Kerala ghats", activity: "Motorcycle road trip", from: "COK", to: "VGM", days: "3D / 2N", group: "8–14 riders", price: 7499, date: "2027-01-09", rank: 2,
    image: "assets/images/trips/kochi-vagamon-idukki-ride.svg?v=5",
    overview: "A classic Kerala ride over winding ghat roads, pine forests and meadows, finishing at the Idukki arch dam.",
    highlights: ["Hairpin climbs to Vagamon", "Pine forest and meadows", "Idukki dam viewpoint"],
    itinerary: [["Kochi to Vagamon", "Briefing and ride out, lunch on the way, sunset at the meadows."], ["Vagamon to Idukki", "Pine forest, Kurisumala viewpoint, ride to Idukki."], ["Idukki to Kochi", "Dam viewpoint and an easy ride back to Kochi."]] },

  { name: "Kedarkantha Winter Trek", type: "trek", scope: "domestic", region: "Uttarakhand", activity: "Snow trek", from: "COK", to: "KDK", days: "7D / 6N", group: "10–16 trekkers", price: 16999, date: "2026-12-26", rank: 3,
    image: "assets/images/trips/kedarkantha-winter-trek.svg?v=5",
    overview: "A friendly first Himalayan snow summit, with forest camps, frozen lakes and a sunrise climb.",
    highlights: ["Summit at about 3,800 m", "Camps in snowy pine forest", "Juda ka Talab frozen lake"],
    itinerary: [["Arrive Dehradun", "Meet the group and drive to Sankri base village."], ["Sankri to Juda ka Talab", "First trek day through pine and oak forest."], ["To Kedarkantha base", "Short climb, acclimatise, snow games."], ["Summit day", "Pre-dawn start, sunrise on the summit, descend to camp."], ["Back to Sankri", "Long descent through the forest."], ["Sankri to Dehradun", "Drive back to Dehradun."], ["Departure", "Trip ends after breakfast."]] },

  { name: "Varkala Solo Slow Stay", type: "solo", scope: "domestic", region: "Thiruvananthapuram", activity: "Beach & cliff stay", from: "COK", to: "VKL", days: "4D / 3N", group: "Solo, meet others", price: 6999, date: "2027-02-05", rank: 4,
    image: "assets/images/trips/varkala-solo-slow-stay.svg?v=5",
    overview: "A safe, social cliff-top stay for solo travellers: beaches, cafés, a sunset walk and people to share it with.",
    highlights: ["Cliff-top stay by the sea", "Group dinner on night one", "Optional surf lesson"],
    itinerary: [["Arrive Varkala", "Check in, welcome dinner with the group."], ["Beaches and cliff walk", "North cliff to Kappil beach, free evening."], ["Your day", "Surf lesson, yoga or a backwater trip at Kappil."], ["Departure", "Breakfast and goodbyes."]] },

  { name: "Bhutan Motorcycle Expedition", type: "bike", scope: "international", region: "Bhutan", activity: "Motorcycle expedition", from: "BAG", to: "PBH", days: "9D / 8N", group: "8–12 riders", price: 89999, date: "2027-03-14", rank: 5,
    image: "assets/images/trips/bhutan-motorcycle-expedition.svg?v=5",
    overview: "Ride the Himalayan kingdom: mountain passes, dzongs and quiet valleys, with a support vehicle all the way.",
    highlights: ["Dochula Pass and its 108 stupas", "Punakha Dzong", "Hike to Tiger's Nest"],
    itinerary: [["Arrive Bagdogra", "Bike handover and briefing."], ["To Phuentsholing", "Ride to the border town and complete permits."], ["To Thimphu", "Climb into the hills to the capital."], ["Thimphu", "City day, Buddha Dordenma."], ["To Punakha", "Over Dochula Pass to Punakha."], ["Punakha", "Dzong and the suspension bridge."], ["To Paro", "Ride to Paro valley."], ["Tiger's Nest", "Hike to Paro Taktsang."], ["Departure", "Ride ends; transfer for flights."]] },

  { name: "Kerala Family Holiday", type: "custom", scope: "domestic", region: "Munnar · Alleppey · Kochi", activity: "Custom family holiday", from: "YOU", to: "KER", days: "5–7 days", group: "Your family", price: null, date: null, rank: 6,
    image: "assets/images/trips/kerala-family-holiday.svg?v=5",
    overview: "Hills, a houseboat night and old Kochi, paced for your family and planned around your dates.",
    highlights: ["Houseboat night in Alleppey", "Munnar tea country", "Fort Kochi heritage walk"],
    itinerary: [["Arrive Kochi", "Pick-up and Fort Kochi evening."], ["Munnar", "Drive to the hills."], ["Munnar", "Tea museum, viewpoints, Eravikulam."], ["Alleppey", "Houseboat on the backwaters."], ["Kochi and departure", "Shopping and drop."]] },

  { name: "Winter Spiti Expedition", type: "group", scope: "domestic", region: "Himachal Pradesh", activity: "High-altitude road trip", from: "COK", to: "SPT", days: "9D / 8N", group: "10–14 travellers", price: 24999, date: "2027-01-15", rank: 7,
    image: "assets/images/trips/winter-spiti-expedition.svg?v=5",
    overview: "Spiti in winter: frozen rivers, ancient monasteries and homestays with families in the valley.",
    highlights: ["Key Monastery", "Langza and its Buddha statue", "Homestay nights in Kaza"],
    itinerary: [["Arrive Shimla", "Meet the group."], ["To Narkanda", "Acclimatise in the apple country."], ["To Kalpa", "Views of the Kinnaur Kailash range."], ["To Tabo", "Enter Spiti valley."], ["To Kaza", "Dhankar Monastery on the way."], ["Kaza villages", "Key, Kibber, Langza, Hikkim."], ["Back to Kalpa", "Retrace the valley road."], ["To Shimla", "Long drive back."], ["Departure", "Trip ends."]] },

  { name: "Chembra Peak & Wayanad", type: "trek", scope: "domestic", region: "Wayanad, Kerala", activity: "Day hikes & forest stay", from: "COK", to: "WYD", days: "3D / 2N", group: "8–16 trekkers", price: 5999, date: "2027-01-16", rank: 8,
    image: "assets/images/trips/chembra-peak-and-wayanad.svg?v=5",
    overview: "Hike to the heart-shaped lake on Chembra Peak and spend nights in a forest stay in Wayanad.",
    highlights: ["Heart-shaped lake on Chembra", "Edakkal caves", "Plantation stay"],
    itinerary: [["Kochi to Wayanad", "Drive up the Thamarassery ghat."], ["Chembra Peak", "Morning hike, afternoon rest, campfire."], ["Edakkal and back", "Ancient caves, return to Kochi."]] },

  { name: "Coorg & Chikmagalur Coffee Ride", type: "bike", scope: "domestic", region: "Karnataka", activity: "Motorcycle road trip", from: "COK", to: "CKM", days: "4D / 3N", group: "8–14 riders", price: 11999, date: "2027-01-22", rank: 9,
    image: "assets/images/trips/coorg-and-chikmagalur-coffee-ride.svg?v=5",
    overview: "Coffee country by motorcycle: estate roads, misty mornings and the ride up to Mullayanagiri.",
    highlights: ["Coffee estate stays", "Mullayanagiri viewpoint", "Abbey Falls"],
    itinerary: [["Kochi to Coorg", "Long ride through Wayanad to Coorg."], ["Coorg", "Abbey Falls and estate trails."], ["To Chikmagalur", "Coffee roads to Chikmagalur."], ["Ride home", "Mullayanagiri sunrise, ride back."]] },

  { name: "Hampi Solo Backpacking", type: "solo", scope: "domestic", region: "Karnataka", activity: "Heritage backpacking", from: "COK", to: "HMP", days: "4D / 3N", group: "Solo, meet others", price: 7999, date: "2027-01-08", rank: 10,
    image: "assets/images/trips/hampi-solo-backpacking.svg?v=5",
    overview: "Boulders, ruins and sunsets for solo travellers, with a crew to explore with and time on your own.",
    highlights: ["Virupaksha Temple", "Sunset at Hemakuta Hill", "Coracle ride on the Tungabhadra"],
    itinerary: [["Arrive Hampi", "Welcome walk and sunset."], ["Royal Centre", "Temples, stepwells and the stone chariot."], ["Across the river", "Coracle ride and Anegundi village."], ["Departure", "Sunrise at Matanga Hill."]] },

  { name: "Northern Vietnam Explorer", type: "group", scope: "international", region: "Hanoi · Ha Long · Sapa", activity: "Group trip", from: "COK", to: "HAN", days: "8D / 7N", group: "10–14 travellers", price: 64999, date: "2027-02-18", rank: 11,
    image: "assets/images/trips/northern-vietnam-explorer.svg?v=5",
    overview: "Old-quarter Hanoi, a night cruise in Ha Long Bay and rice terraces in Sapa, with a small group.",
    highlights: ["Overnight cruise in Ha Long Bay", "Sapa rice terraces", "Hanoi street-food walk"],
    itinerary: [["Arrive Hanoi", "Old quarter evening."], ["Hanoi", "City sights and street food."], ["Ha Long Bay", "Board the cruise."], ["Ha Long to Hanoi", "Kayaking, return."], ["To Sapa", "Train or bus to the mountains."], ["Sapa", "Village trek through the terraces."], ["Back to Hanoi", "Free evening."], ["Departure", "Trip ends."]] },

  { name: "Gokarna Beach Trek & Camp", type: "group", scope: "domestic", region: "Karnataka coast", activity: "Coastal trek & camping", from: "COK", to: "GOK", days: "4D / 3N", group: "8–16 travellers", price: 8499, date: "2027-02-12", rank: 12,
    image: "assets/images/trips/gokarna-beach-trek-and-camp.svg?v=5",
    overview: "Walk the cliffs between Gokarna's five beaches and sleep in a beach camp under the stars.",
    highlights: ["Five-beach cliff trek", "Beach camp night", "Sunset at Om Beach"],
    itinerary: [["Arrive Gokarna", "Check in, sunset at Kudle."], ["Beach trek", "Kudle, Om, Half Moon and Paradise beaches."], ["Free day", "Kayaking or a lazy beach day."], ["Departure", "Temple town walk and return."]] },

  { name: "Kudremukh Trek", type: "trek", scope: "domestic", region: "Karnataka", activity: "Grassland trek", from: "COK", to: "KDM", days: "3D / 2N", group: "8–16 trekkers", price: 6499, date: "2027-02-20", rank: 13,
    image: "assets/images/trips/kudremukh-trek.svg?v=5",
    overview: "Rolling green grasslands and streams up to the horse-face peak in the Western Ghats.",
    highlights: ["Shola forests and grasslands", "Stream crossings", "Views from the summit"],
    itinerary: [["To Mullodi", "Reach the base village."], ["Summit trek", "Full-day trek to the peak and back."], ["Return", "Breakfast and drive home."]] },

  { name: "Ladakh Bike Expedition", type: "bike", scope: "domestic", region: "Ladakh", activity: "High-altitude ride", from: "COK", to: "IXL", days: "11D / 10N", group: "10–14 riders", price: 42999, date: "2027-06-10", rank: 14,
    image: "assets/images/trips/ladakh-bike-expedition.svg?v=5",
    overview: "The big one: high passes, Pangong lake and Nubra's dunes, with a mechanic and backup vehicle.",
    highlights: ["Khardung La", "Pangong Tso", "Nubra valley dunes"],
    itinerary: [["Arrive Leh", "Rest and acclimatise."], ["Leh", "Local ride and bike checks."], ["To Nubra", "Over Khardung La."], ["Nubra", "Dunes and Diskit Monastery."], ["To Pangong", "Via Shyok road."], ["Pangong", "Lakeside morning."], ["Back to Leh", "Over Chang La."], ["Leh", "Rest day."], ["Sham valley", "Short ride."], ["Leh", "Wrap-up dinner."], ["Departure", "Bike return."]] },

  { name: "Bali Custom Escape", type: "custom", scope: "international", region: "Indonesia", activity: "Custom holiday", from: "YOU", to: "DPS", days: "5–8 days", group: "Couples, friends or family", price: null, date: null, rank: 15,
    image: "assets/images/trips/bali-custom-escape.svg?v=5",
    overview: "Rice terraces, temples and beaches, planned around your interests and budget.",
    highlights: ["Ubud rice terraces", "Uluwatu sunset", "Nusa Penida day trip"],
    itinerary: [["Arrive Bali", "Transfer to your stay."], ["Ubud", "Terraces, temples, waterfalls."], ["Nusa Penida", "Island day trip."], ["Uluwatu", "Beaches and the cliff temple."], ["Departure", "Transfer to the airport."]] }
];
