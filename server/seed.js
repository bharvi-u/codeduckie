require("dotenv").config();
const { connectDB } = require("./config/db");
const Tutorial = require("./models/Tutorial");

const seedTutorials = [
  {
    id: "java",
    title: "Java Programming & OOP",
    category: "backend",
    description: "Classes, constructors, inheritance, polymorphism, and interview examples.",
    chapters: [
      {
        title: "Introduction to Java & OOP",
        content: "<p>Java is an object-oriented language built around classes, objects, inheritance, and polymorphism.</p>",
      },
    ],
  },
  // ... paste the rest of your TUTORIALS_DATA items here
];

async function runSeed() {
  try {
    await connectDB(process.env.MONGO_URI);
    await Tutorial.deleteMany({});
    await Tutorial.insertMany(seedTutorials);
    console.log("Seeded tutorials successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
}

runSeed();