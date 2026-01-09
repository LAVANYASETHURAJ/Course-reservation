function register() {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
  
    fetch('/api/register', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ name, email, password })
    }).then(res => res.json())
      .then(data => {
        alert(data.message);
        if (data.message.includes('success')) location.href = 'dashboard.html';
      });
  }
  
  function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
  
    fetch('/api/login', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ email, password })
    }).then(res => res.json())
      .then(data => {
        alert(data.message);
        if (data.message.includes('success')) location.href = 'dashboard.html';
      });
  }
  
  function loadCourses() {
    fetch('/api/courses')
      .then(res => res.json())
      .then(courses => {
        const container = document.getElementById('courseContainer');
        container.innerHTML = '';
        courses.forEach(course => {
          const div = document.createElement('div');
          div.className = 'course-card';
          div.innerHTML = `
            <img src="images/${course.image}" alt="${course.title}">
            <h3>${course.title}</h3>
            <p>${course.description}</p>
            <p>₹${course.price} | ⭐ ${course.rating}</p>
            <button onclick="buyCourse('${course.title}')">Buy</button>
          `;
          container.appendChild(div);
        });
      });
  }
  
  function buyCourse(title) {
    fetch('/buy-course', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ courseTitle: title })
    }).then(res => res.json())
      .then(data => alert(data.message));
  }
  
  function toggleMyCourses() {
    const panel = document.getElementById('myCoursesPanel');
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) {
      fetch('/api/my-courses')
        .then(res => res.json())
        .then(courses => {
          panel.innerHTML = `<ul>${courses.map(c => `<li>${c.title}</li>`).join('')}</ul>`;
        });
    }
  }
  
  if (window.location.pathname.includes('dashboard.html')) {
    loadCourses();
  }
  