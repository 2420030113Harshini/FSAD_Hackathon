import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Database from "better-sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("airline.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'passenger',
    points INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category TEXT, -- veg, vegan, gluten-free, etc.
    image_url TEXT,
    calories INTEGER,
    ingredients TEXT, -- JSON string
    protein INTEGER,
    carbs INTEGER,
    fat INTEGER,
    cuisine TEXT
  );

  CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    meal_id INTEGER NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(meal_id) REFERENCES meals(id),
    UNIQUE(user_id, meal_id)
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    message TEXT NOT NULL,
    type TEXT, -- info, success, warning
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL
  );

  CREATE TABLE IF NOT EXISTS flights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    flight_number TEXT NOT NULL,
    origin TEXT NOT NULL,
    destination TEXT NOT NULL,
    departure_time DATETIME NOT NULL
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    flight_id INTEGER NOT NULL,
    meal_id INTEGER,
    service_ids TEXT, -- JSON array of service IDs
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(flight_id) REFERENCES flights(id)
  );
`);

// Seed initial data if empty
const mealCount = db.prepare("SELECT COUNT(*) as count FROM meals").get() as { count: number };
if (mealCount.count === 0) {
  const insertMeal = db.prepare("INSERT INTO meals (name, description, price, category, image_url, calories, ingredients, protein, carbs, fat, cuisine) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  insertMeal.run(
    "Atlantic Grilled Salmon", 
    "Pan-seared Atlantic salmon fillet served with grilled asparagus, baby carrots, and a lemon-butter reduction.", 
    32.0, "non-veg", 
    "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80",
    450, JSON.stringify(["Salmon", "Asparagus", "Lemon", "Butter", "Herbs"]),
    35, 5, 28, "Mediterranean"
  );
  insertMeal.run(
    "Truffle Mushroom Risotto", 
    "Creamy Arborio rice slow-cooked with wild mushrooms, finished with white truffle oil and aged Parmesan.", 
    28.0, "veg", 
    "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=800&q=80",
    520, JSON.stringify(["Arborio Rice", "Porcini Mushrooms", "Truffle Oil", "Parmesan", "Shallots"]),
    12, 65, 22, "Italian"
  );
  insertMeal.run(
    "Wagyu Beef Sliders", 
    "Three premium Wagyu beef sliders with caramelized onions, gruyère cheese, and truffle aioli on brioche buns.", 
    38.0, "non-veg", 
    "https://images.unsplash.com/photo-1550317138-10000687ad32?auto=format&fit=crop&w=800&q=80",
    780, JSON.stringify(["Wagyu Beef", "Brioche", "Gruyère", "Onions", "Truffle Aioli"]),
    42, 45, 48, "American"
  );
  insertMeal.run(
    "Zen Buddha Bowl", 
    "A vibrant mix of quinoa, roasted sweet potatoes, avocado, kale, and chickpeas with a tahini-ginger dressing.", 
    24.0, "vegan", 
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
    380, JSON.stringify(["Quinoa", "Sweet Potato", "Avocado", "Kale", "Chickpeas", "Tahini"]),
    15, 52, 14, "Asian Fusion"
  );
  insertMeal.run(
    "Lobster Thermidor", 
    "Succulent lobster meat in a rich brandy cream sauce, topped with a golden Gruyère crust.", 
    55.0, "non-veg", 
    "https://images.unsplash.com/photo-1553247407-23251cecca19?auto=format&fit=crop&w=800&q=80",
    620, JSON.stringify(["Lobster", "Brandy", "Cream", "Gruyère", "Mustard"]),
    48, 12, 38, "French"
  );
}

const serviceCount = db.prepare("SELECT COUNT(*) as count FROM services").get() as { count: number };
if (serviceCount.count === 0) {
  const insertService = db.prepare("INSERT INTO services (name, description, price) VALUES (?, ?, ?)");
  insertService.run("Wheelchair Assistance", "Priority boarding and wheelchair support", 0.0);
  insertService.run("Extra Baggage", "Additional 20kg baggage allowance", 50.0);
  insertService.run("Pet in Cabin", "Small pet travel in cabin", 100.0);
  insertService.run("Priority Boarding", "Skip the queue and board first", 15.0);
}

const flightCount = db.prepare("SELECT COUNT(*) as count FROM flights").get() as { count: number };
if (flightCount.count === 0) {
  const insertFlight = db.prepare("INSERT INTO flights (flight_number, origin, destination, departure_time) VALUES (?, ?, ?, ?)");
  insertFlight.run("SK101", "London (LHR)", "New York (JFK)", "2026-04-15 10:00:00");
  insertFlight.run("SK202", "Paris (CDG)", "Tokyo (HND)", "2026-04-16 22:30:00");
  insertFlight.run("SK303", "Dubai (DXB)", "Sydney (SYD)", "2026-04-17 14:15:00");
}

const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  const hashedPassword = bcrypt.hashSync("admin123", 10);
  db.prepare("INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)").run("admin@skyserve.com", hashedPassword, "System Admin", "admin");
}

async function startServer() {
  const app = express();
  const PORT = 3000;
  const JWT_SECRET = process.env.JWT_SECRET || "airline-secret-key";

  app.use(cors());
  app.use(express.json());

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    const { email, password, name } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const stmt = db.prepare("INSERT INTO users (email, password, name) VALUES (?, ?, ?)");
      const result = stmt.run(email, hashedPassword, name);
      const token = jwt.sign({ id: result.lastInsertRowid, email, name, role: 'passenger', points: 0 }, JWT_SECRET);
      res.json({ token, user: { id: result.lastInsertRowid, email, name, role: 'passenger', points: 0 } });
    } catch (err: any) {
      if (err.code === 'SQLITE_CONSTRAINT') {
        res.status(400).json({ error: "Email already exists" });
      } else {
        res.status(500).json({ error: "Internal server error" });
      }
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role, points: user.points }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role, points: user.points } });
  });

  // Meal Routes
  app.get("/api/meals", (req, res) => {
    const meals = db.prepare("SELECT * FROM meals").all();
    res.json(meals);
  });

  app.post("/api/meals", authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Forbidden" });
    const { name, description, price, category, image_url } = req.body;
    const stmt = db.prepare("INSERT INTO meals (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)");
    const result = stmt.run(name, description, price, category, image_url);
    res.json({ id: result.lastInsertRowid, name, description, price, category, image_url });
  });

  // Service Routes
  app.get("/api/services", (req, res) => {
    const services = db.prepare("SELECT * FROM services").all();
    res.json(services);
  });

  // Flight Routes
  app.get("/api/flights", (req, res) => {
    const flights = db.prepare("SELECT * FROM flights").all();
    res.json(flights);
  });

  // Booking Routes
  app.get("/api/bookings", authenticate, (req: any, res) => {
    let bookings;
    if (req.user.role === 'admin') {
      bookings = db.prepare(`
        SELECT b.*, u.name as user_name, f.flight_number, f.origin, f.destination, m.name as meal_name
        FROM bookings b
        JOIN users u ON b.user_id = u.id
        JOIN flights f ON b.flight_id = f.id
        LEFT JOIN meals m ON b.meal_id = m.id
      `).all();
    } else {
      bookings = db.prepare(`
        SELECT b.*, f.flight_number, f.origin, f.destination, m.name as meal_name
        FROM bookings b
        JOIN flights f ON b.flight_id = f.id
        LEFT JOIN meals m ON b.meal_id = m.id
        WHERE b.user_id = ?
      `).all(req.user.id);
    }
    res.json(bookings);
  });

  app.post("/api/bookings", authenticate, (req: any, res) => {
    const { flight_id, meal_id, service_ids } = req.body;
    const stmt = db.prepare("INSERT INTO bookings (user_id, flight_id, meal_id, service_ids) VALUES (?, ?, ?, ?)");
    const result = stmt.run(req.user.id, flight_id, meal_id, JSON.stringify(service_ids || []));
    
    // Award points
    db.prepare("UPDATE users SET points = points + 100 WHERE id = ?").run(req.user.id);
    
    // Add notification
    db.prepare("INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)").run(
      req.user.id, 
      "Reservation confirmed! You've earned 100 SkyPoints.", 
      "success"
    );

    res.json({ id: result.lastInsertRowid, status: 'pending' });
  });

  // Analytics (Admin only)
  app.get("/api/analytics", authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Forbidden" });
    
    const mealPopularity = db.prepare(`
      SELECT m.name, COUNT(b.id) as count
      FROM meals m
      LEFT JOIN bookings b ON m.id = b.meal_id
      GROUP BY m.id
    `).all();

    const bookingTrends = db.prepare(`
      SELECT date(created_at) as date, COUNT(*) as count
      FROM bookings
      GROUP BY date(created_at)
      ORDER BY date ASC
    `).all();

    res.json({ mealPopularity, bookingTrends });
  });

  // Notification Routes
  app.get("/api/notifications", authenticate, (req: any, res) => {
    const notifications = db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
    res.json(notifications);
  });

  app.post("/api/notifications/read", authenticate, (req: any, res) => {
    const { id } = req.body;
    db.prepare("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?").run(id, req.user.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
