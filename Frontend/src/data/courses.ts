export interface Lesson {
  id: number
  title: string
  desc: string
  duration: string
  videoUrl: string // Any YouTube link. Leave empty to show "Video coming soon".
}

export interface Course {
  id: number
  title: string
  description: string
  gradient: string
  accentColor: string
  modules: Lesson[]
}

export const courses: Record<number, Course> = {
  // === BASIC 1: FOUNDATION ===
  1: {
    id: 1,
    title: "Basic 1: Foundation",
    description: "The spiritual bricks that hold up your life. Understanding your new identity in Christ.",
    gradient: "from-gray-900 via-yellow-900 to-black",
    accentColor: "text-yellow-400",
    modules: [
      { id: 1, title: "1. The Great Exchange", desc: "Understanding Sin and Salvation", duration: "12 min", videoUrl: "https://youtu.be/Xc4Ik55D1AA?si=fEODjRgtTHE7Q2DP" },
      { id: 2, title: "2. New Creation Realities", desc: "What actually happened?", duration: "18 min", videoUrl: "https://youtu.be/qJbZlrAQuNs?si=_GjINfQPVclzaKol" },
      { id: 3, title: "3. Water Baptism", desc: "Why we do it.", duration: "15 min", videoUrl: "https://youtu.be/RoH-GKkMC0Y?si=SWvUdI7SilYIO_eq" },
      { id: 4, title: "4. Who is the Holy Spirit?", desc: "The third person.", duration: "20 min", videoUrl: "https://youtu.be/lL4OsIq1lA8?si=F45y3WKF_SzhKGd_" },
      { id: 5, title: "5. Tongues: The Doorway", desc: "Evidence of the Spirit.", duration: "25 min", videoUrl: "https://www.youtube.com/live/-Oa_UDy5IuE?si=dng6VU7c87Ze92AG" },
      { id: 6, title: "6. The Word of God", desc: "Reading the Bible.", duration: "22 min", videoUrl: "" },
      { id: 7, title: "7. Prayer 101", desc: "Communication.", duration: "15 min", videoUrl: "" },
      { id: 8, title: "8. The Local Church", desc: "Survival in community.", duration: "18 min", videoUrl: "" },
    ]
  },

  // === BASIC 2: MATURITY ===
  2: {
    id: 2,
    title: "Basic 2: Maturity",
    description: "Moving from milk to meat. Developing the habits of a strong believer.",
    gradient: "from-gray-900 via-purple-900 to-black",
    accentColor: "text-purple-400",
    modules: [
      { id: 1, title: "1. The Quiet Time", desc: "Mastering daily devotion.", duration: "15 min", videoUrl: "" },
      { id: 2, title: "2. Types of Prayer", desc: "Intercession vs Petition.", duration: "20 min", videoUrl: "" },
      { id: 3, title: "3. Bible Study Methods", desc: "Exegesis basics.", duration: "25 min", videoUrl: "" },
      { id: 4, title: "4. Fasting Secrets", desc: "Power through denial.", duration: "18 min", videoUrl: "" },
      { id: 5, title: "5. Overcoming Temptation", desc: "Winning the war within.", duration: "30 min", videoUrl: "" },
      { id: 6, title: "6. Fruit of the Spirit", desc: "Character development.", duration: "22 min", videoUrl: "" },
      { id: 7, title: "7. Understanding Faith", desc: "The currency of the Kingdom.", duration: "15 min", videoUrl: "" },
      { id: 8, title: "8. Divine Guidance", desc: "Hearing God's voice.", duration: "40 min", videoUrl: "" },
    ]
  },

  // === BASIC 3: MINISTRY ===
  3: {
    id: 3,
    title: "Basic 3: Ministry",
    description: "Discovering your gifts and finding your place of service in the House.",
    gradient: "from-blue-900 via-blue-700 to-black",
    accentColor: "text-blue-400",
    modules: [
      { id: 1, title: "1. Soul Winning", desc: "The heartbeat of God.", duration: "20 min", videoUrl: "" },
      { id: 2, title: "2. Spiritual Gifts", desc: "Discerning your grace.", duration: "25 min", videoUrl: "" },
      { id: 3, title: "3. Believer's Authority", desc: "Walking in dominion.", duration: "30 min", videoUrl: "" },
      { id: 4, title: "4. Stewardship & Giving", desc: "Financial kingdom principles.", duration: "18 min", videoUrl: "" },
      { id: 5, title: "5. Excellence in Ministry", desc: "Doing it well.", duration: "22 min", videoUrl: "" },
      { id: 6, title: "6. The Anointing", desc: "The yoke destroying power.", duration: "25 min", videoUrl: "" },
      { id: 7, title: "7. Christian Character", desc: "Integrity in service.", duration: "20 min", videoUrl: "" },
      { id: 8, title: "8. Honour", desc: "The key to access.", duration: "15 min", videoUrl: "" },
    ]
  },

  // === BASIC 4: LEADERSHIP ===
  4: {
    id: 4,
    title: "Basic 4: Leadership",
    description: "Equipping you to lead others and manage the affairs of the Kingdom.",
    gradient: "from-gray-900 via-gray-700 to-black",
    accentColor: "text-gray-200",
    modules: [
      { id: 1, title: "1. The Vision", desc: "Understanding the house vision.", duration: "25 min", videoUrl: "" },
      { id: 2, title: "2. People Management", desc: "Leading volunteers.", duration: "30 min", videoUrl: "" },
      { id: 3, title: "3. Homiletics", desc: "The art of preaching.", duration: "40 min", videoUrl: "" },
      { id: 4, title: "4. Counseling Basics", desc: "Helping the hurting.", duration: "35 min", videoUrl: "" },
      { id: 5, title: "5. Discipleship", desc: "Making men.", duration: "25 min", videoUrl: "" },
      { id: 6, title: "6. Loyalty & Disloyalty", desc: "Protecting the unity.", duration: "20 min", videoUrl: "" },
      { id: 7, title: "7. Church Admin", desc: "Structure and order.", duration: "30 min", videoUrl: "" },
      { id: 8, title: "8. Conflict Resolution", desc: "Peacemaking.", duration: "25 min", videoUrl: "" },
    ]
  },

  // === BASIC 5: COMMISSION ===
  5: {
    id: 5,
    title: "Basic 5: Commission",
    description: "Sending you out to plant, disciple nations, and impact the marketplace.",
    gradient: "from-red-900 via-red-800 to-black",
    accentColor: "text-red-400",
    modules: [
      { id: 1, title: "1. Global Missions", desc: "The Macedonian call.", duration: "30 min", videoUrl: "" },
      { id: 2, title: "2. Church Planting", desc: "Starting from scratch.", duration: "45 min", videoUrl: "" },
      { id: 3, title: "3. Apologetics", desc: "Defending the faith.", duration: "40 min", videoUrl: "" },
      { id: 4, title: "4. Marketplace Ministry", desc: "Kings and Priests.", duration: "25 min", videoUrl: "" },
      { id: 5, title: "5. The Prophetic", desc: "Hearing for the nations.", duration: "30 min", videoUrl: "" },
      { id: 6, title: "6. Signs & Wonders", desc: "Power evangelism.", duration: "35 min", videoUrl: "" },
      { id: 7, title: "7. Revival History", desc: "Learning from the fathers.", duration: "50 min", videoUrl: "" },
      { id: 8, title: "8. Finishing Strong", desc: "Endurance to the end.", duration: "20 min", videoUrl: "" },
    ]
  }
};
