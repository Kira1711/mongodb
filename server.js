const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const cors = require("cors");


dotenv.config();


const app = express();
app.use(express.json());
app.use(cors());


mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));




// USER SCHEMA
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String
});


const User = mongoose.model("User", userSchema);




// TASK SCHEMA
const taskSchema = new mongoose.Schema({
  title: String,
  description: String,
  dueDate: Date,
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium"
  },
  status: {
    type: String,
    enum: ["not started", "in progress", "completed"],
    default: "not started"
  },
  userEmail: String
});


const Task = mongoose.model("Task", taskSchema);




// REGISTER
app.post("/api/register", async (req, res) => {
  const { name, email, password } = req.body;


  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }


  const hashedPassword = await bcrypt.hash(password, 10);


  const user = new User({
    name,
    email,
    password: hashedPassword
  });


  await user.save();
  res.json({ message: "User registered successfully" });
});




// LOGIN
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;


  const user = await User.findOne({ email });
  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }


  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ message: "Invalid credentials" });
  }


  res.json({ message: "Login successful" });
});




// CREATE TASK
app.post("/api/tasks", async (req, res) => {
  const { title, description, dueDate, priority, status, userEmail } = req.body;


  const task = new Task({ title, description, dueDate, priority, status, userEmail });
  await task.save();


  res.json(task);
});




// GET TASKS
app.get("/api/tasks", async (req, res) => {
  const { userEmail } = req.query;


  const tasks = await Task.find({ userEmail });
  res.json(tasks);
});




const PORT = process.env.PORT || 3000;


app.get("/", (req, res) => {
  res.send("Server is running");
});


app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
