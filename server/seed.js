require("dotenv").config();
const mongoose = require("mongoose");
const Tutorial = require("./models/Tutorial"); // adjust path if your model is named differently

const tutorials = [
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
  {
    id: "javascript",
    title: "JavaScript Essentials",
    category: "frontend",
    description: "Variables, functions, DOM manipulation, async/await, and modern ES6+.",
    chapters: [
      {
        title: "Introduction to JavaScript",
        content: "<p>JavaScript powers interactivity on the web, from DOM updates to API calls.</p>",
      },
    ],
  },
  {
    id: "python",
    title: "Python Programming",
    category: "backend",
    description: "Core syntax, data structures, scripting, and problem-solving basics.",
    chapters: [
      {
        title: "Getting Started with Python",
        content: "<p>Python is known for clean, readable syntax and a huge ecosystem.</p>",
      },
    ],
  },
  {
  id: "html-css",
  title: "HTML & CSS Basics",
  category: "frontend",
  description: "Semantic HTML, layouts, Flexbox, Grid, and responsive styling.",
  chapters: [
    {
      title: "Introduction to HTML & CSS",
      content: "<p>HTML structures your web page content, while CSS styles its layout, colors, and typography.</p>",
    },
  ],
},
  {
    id: "nodejs",
    title: "Node.js & Express",
    category: "backend",
    description: "Build REST APIs, middleware, authentication, and server-side apps.",
    chapters: [
      {
        title: "Introduction to Node.js",
        content: "<p>Node.js lets you run JavaScript on the server to build fast APIs.</p>",
      },
    ],
  },
  {
    id: "mongodb",
    title: "MongoDB & Mongoose",
    category: "database",
    description: "NoSQL documents, schemas, CRUD operations, and query optimization.",
    chapters: [
      {
        title: "Introduction to MongoDB",
        content: "<p>MongoDB stores data as flexible JSON-like documents inside collections.</p>",
      },
    ],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    for (const tut of tutorials) {
      await Tutorial.updateOne({ id: tut.id }, { $set: tut }, { upsert: true });
    }
    console.log("Seeded tutorials successfully!");
  } catch (err) {
    console.error("Seed failed:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}

seed();