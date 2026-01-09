const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const fs = require('fs');
const app = express();
const PORT = 3000;

// Middleware to parse incoming requests
app.use(bodyParser.json());
app.use(express.static('public'));

// Express session setup
app.use(session({
  secret: 'course-reservation-secret', // Secret key for session encryption
  resave: false,
  saveUninitialized: true
}));

// Helper to read JSON files
function readJSONFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

// Helper to write to JSON files
function writeJSONFile(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Route: Home Page
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// Route: Course Dashboard
app.get('/dashboard', (req, res) => {
  if (!req.session.user) {
    return res.status(403).send('Please log in first.');
  }

  const courses = readJSONFile('./server/courses.json');
  const userCourses = readJSONFile('./server/user_courses.json');
  const userPurchasedCourses = userCourses.filter(course => course.userId === req.session.user.id);

  res.send(`
    <h1>Your Dashboard</h1>
    <h2>Your Courses</h2>
    <ul>
      ${userPurchasedCourses.map(course => `<li>${course.title}</li>`).join('')}
    </ul>
    <h2>Available Courses</h2>
    <ul>
      ${courses.map(course => `
        <li>
          ${course.title} - ${course.price} | ${course.rating} stars
          <button onclick="buyCourse('${course.title}', ${course.price}, '${course.image}', '${course.description}', ${course.rating})">Buy</button>
        </li>
      `).join('')}
    </ul>
    <script>
      function buyCourse(title, price, image, description, rating) {
        fetch('/buy-course', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ title, price, image, description, rating }),
        }).then(response => response.json())
          .then(data => alert(data.message));
      }
    </script>
  `);
});

// Route: Register User (Signup) with duplicate email prevention
app.post('/api/register', (req, res) => {
  const { name, email, password } = req.body;
  const users = readJSONFile('./server/users.json');

  // Prevent duplicate email
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'Email already registered' });
  }

  const newUser = { id: Date.now(), name, email, password };
  users.push(newUser);
  writeJSONFile('./server/users.json', users);

  req.session.user = newUser;
  res.json({ message: 'Registered successfully' });
});

// Route: Login User
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const users = readJSONFile('./server/users.json');
  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    req.session.user = user;
    res.json({ message: 'Login successful', name: user.name });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// Route: Buy Course
app.post('/buy-course', (req, res) => {
  if (!req.session.user) {
    return res.status(403).send('Please log in first.');
  }

  const { title, price, image, description, rating } = req.body;

  // Ensure the course data has all the required fields
  if (!title || !price || !image || !description || !rating) {
    return res.status(400).send('Incomplete course data');
  }

  // Add the purchased course to the user's course list
  const userCourses = readJSONFile('./server/user_courses.json');
  const newCourse = {
    userId: req.session.user.id,
    title,
    price,
    image,
    description,
    rating
  };
  userCourses.push(newCourse);

  // Save the updated courses list
  writeJSONFile('./server/user_courses.json', userCourses);

  // Send success response
  res.json({ message: `You have successfully purchased the ${title} course!` });
});

// Route to return all available courses
app.get('/api/courses', (req, res) => {
  const courses = readJSONFile('./server/courses.json');
  res.json(courses);
});

// Route to get a user's purchased courses
app.get('/api/my-courses', (req, res) => {
  if (!req.session.user) return res.status(403).send('Not logged in');
  const allCourses = readJSONFile('./server/user_courses.json');
  const userCourses = allCourses.filter(c => c.userId === req.session.user.id);
  res.json(userCourses);
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
