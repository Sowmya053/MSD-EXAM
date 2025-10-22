const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;  
const FILE_PATH = path.join(__dirname, 'users.json');
app.use(express.json());


function readUsers() {
  try {
    if (!fs.existsSync(FILE_PATH)) {
      return [];
    }
    const data = fs.readFileSync(FILE_PATH, "utf8");
    if (!data) {
      return [];
    }
    return JSON.parse(data);
  } catch (error) {
    console.log("Error while reading users.json:", error);
    return [];
  }
}
function writeUsers(users) {
    fs.writeFileSync(FILE_PATH, JSON.stringify(users, null, 2), "utf8");
}
app.get('/users', (req, res) => {
    const users = readUsers();
    res.json(users);
});
app.get("/users/search", (req, res) => {
  const keyword = req.query.name;
  if (!keyword) {
    return res.status(400).json({ error: "Please provide a name keyword." });
  }
   const users = readUsers();
  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(keyword.toLowerCase())
  );
  res.json(filtered);
});
app.post("/users", (req, res) => {
  const { name, age } = req.body;

  if (!name || !age || typeof name !== "string" || typeof age !== "number") {
    return res.status(400).json({ error: "Invalid user data. Provide name (string) and age (number)." });
  }
    const users = readUsers();
  const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
  const newUser = { id: newId, name, age };

  users.push(newUser);
  writeUsers(users);

  res.status(201).json(newUser);
});
app.put("/users/:id", (req, res) => {
  const userId = parseInt(req.params.id);
  const { name, age } = req.body;

  const users = readUsers();
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ error: "User not found." });
  }

  if (name !== undefined) users[userIndex].name = name;
  if (age !== undefined) users[userIndex].age = age;

  writeUsers(users);
  res.json(users[userIndex]);
});
app.delete("/users/:id", (req, res) => {
  const userId = parseInt(req.params.id);
  const users = readUsers();

  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ error: "User not found." });
  }

  users.splice(userIndex, 1);
  writeUsers(users);

  res.json({ message: `User with id ${userId} deleted successfully.` });
});
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found." });
});
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
