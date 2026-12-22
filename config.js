// Edit this file to personalise the invitation. No other file needs changing.
window.WEDDING = {
  bride: "Ananya",
  groom: "Arjun",
  brideParents: "Daughter of Mrs. Sunita & Mr. Rajesh Sharma",
  groomParents: "Son of Mrs. Kavita & Mr. Vikram Mehta",

  // Date and time of the main ceremony (+05:30 = India time). The countdown uses this.
  date: "2027-02-14T19:00:00+05:30",
  city: "Jaipur, Rajasthan",
  hashtag: "#AnanyaWedsArjun",

  events: [
    { name: "Mehendi",   icon: "🌿", when: "12 February 2027 · 11:00 AM", where: "Sharma Residence",  dress: "Shades of green" },
    { name: "Haldi",     icon: "🌼", when: "13 February 2027 · 10:00 AM", where: "Courtyard Lawn",    dress: "Yellow" },
    { name: "Sangeet",   icon: "🎶", when: "13 February 2027 · 7:00 PM",  where: "The Grand Ballroom", dress: "Indo-western glam" },
    { name: "Wedding",   icon: "🔥", when: "14 February 2027 · 7:00 PM",  where: "Royal Heritage Palace", dress: "Traditional" },
    { name: "Reception", icon: "✨", when: "15 February 2027 · 8:00 PM",  where: "Royal Heritage Palace", dress: "Formal" }
  ],

  venue: {
    name: "Royal Heritage Palace",
    address: "Amer Road, Jaipur, Rajasthan",
    mapQuery: "Amer Road, Jaipur"
  },

  // Put images in the photos/ folder and list them here, e.g. ["photos/1.jpg", "photos/2.jpg"].
  // An empty list hides the gallery.
  photos: [],

  // WhatsApp number that receives RSVPs: country code + number, digits only (e.g. 919812345678).
  // This is visible to anyone who opens the site. Leave empty to let the guest pick the chat.
  rsvpWhatsApp: "",

  // Optional: a music file you have the right to use, e.g. "assets/music.mp3". Empty hides the button.
  music: ""
};
