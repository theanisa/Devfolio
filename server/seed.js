// Fills the database with demo developers, a recruiter, projects, follows, likes and endorsements.
// Run:  npm run seed      (WARNING: it clears existing users and projects)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Project = require('./models/Project');

// name, username, headline, location, GitHub username (replace with real ones), skills
const devData = [
  ['Rafiul Islam', 'rafiul', 'Full-Stack Developer', 'Dhaka, Bangladesh', 'gaearon', ['React', 'Node.js', 'MongoDB', 'Express']],
  ['Nusrat Jahan', 'nusrat', 'Frontend Engineer', 'Chattogram, Bangladesh', 'sindresorhus', ['React', 'TypeScript', 'Tailwind CSS', 'Figma']],
  ['Tanvir Ahmed', 'tanvir', 'Backend Developer', 'Sylhet, Bangladesh', 'tj', ['Node.js', 'PostgreSQL', 'Docker', 'Express']],
  ['Sadia Rahman', 'sadia', 'Mobile App Developer', 'Khulna, Bangladesh', 'addyosmani', ['Flutter', 'Dart', 'Firebase', 'React Native']],
  ['Imran Hossain', 'imran', 'Data and ML Student', 'Rajshahi, Bangladesh', 'kentcdodds', ['Python', 'Pandas', 'TensorFlow', 'SQL']],
];

const projectData = [
  ['Campus Marketplace', 'A marketplace where students buy and sell second-hand books and gadgets inside their university.', ['React', 'Node.js', 'MongoDB']],
  ['Task Flow', 'A kanban-style task manager with drag and drop, labels and due dates.', ['React', 'Express', 'MongoDB']],
  ['Portfolio Builder', 'Generates a clean personal website from a short form. Includes dark mode.', ['React', 'Tailwind CSS']],
  ['Design System Kit', 'A reusable component library with documented usage examples.', ['TypeScript', 'React', 'Figma']],
  ['REST API Starter', 'A production-style Express API template with auth, validation and tests.', ['Node.js', 'Express', 'PostgreSQL']],
  ['Chat Server', 'A WebSocket chat server with rooms and message history.', ['Node.js', 'Socket.io', 'Docker']],
  ['Expense Tracker App', 'A mobile app to log daily expenses and view monthly charts.', ['Flutter', 'Firebase']],
  ['Bus Tracker', 'Shows live campus bus locations on a map for students.', ['React Native', 'Firebase']],
  ['House Price Predictor', 'A regression model that predicts house prices from location and size.', ['Python', 'Pandas', 'TensorFlow']],
  ['Student Result Dashboard', 'Interactive dashboard of exam results with charts and filters.', ['Python', 'SQL']],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({});
  await Project.deleteMany({});
  const password = await bcrypt.hash('password123', 10);

  const users = await User.insertMany(
    devData.map(([name, username, headline, location, githubUsername, skills]) => ({
      name, username, headline, location, githubUsername, password,
      email: `${username}@demo.com`,
      role: 'developer',
      bio: `${name} is a ${headline.toLowerCase()} who enjoys building useful things and learning new tools.`,
      links: { github: `https://github.com/${githubUsername}`, linkedin: 'https://linkedin.com', website: '' },
      skills: skills.map((n) => ({ name: n, endorsedBy: [] })),
      education: [{ school: 'Demo University', degree: 'B.Sc. in Computer Science and Engineering', years: '2022 - 2026' }],
      experience: [{ company: 'Freelance', role: 'Junior Developer', years: '2025 - Present', description: 'Built small web projects for local clients.' }],
    }))
  );

  await User.create({
    name: 'Hasan Mahmud', username: 'recruiter', email: 'recruiter@demo.com', password,
    role: 'recruiter', headline: 'Talent Acquisition at TechBridge',
  });

  // endorsements and follows
  for (const u of users) {
    for (const skill of u.skills.slice(0, 3)) {
      users.filter((o) => !o._id.equals(u._id)).slice(0, 1 + Math.floor(Math.random() * 4))
        .forEach((o) => skill.endorsedBy.push(o._id));
    }
    const i = users.indexOf(u);
    [1, 2].forEach((d) => {
      const other = users[(i + d) % users.length];
      u.following.push(other._id);
      other.followers.push(u._id);
    });
  }
  await Promise.all(users.map((u) => u.save()));

  // projects (2 per developer) with likes and comments
  const projects = await Project.insertMany(
    projectData.map((p, i) => ({
      author: users[i % 5]._id,
      title: p[0], description: p[1], techStack: p[2],
      githubLink: 'https://github.com', liveLink: 'https://example.com', images: [],
      likes: users.filter((_, j) => j !== i % 5).slice(0, (i % 4) + 1).map((u) => u._id),
    }))
  );
  for (const [i, p] of projects.slice(0, 6).entries()) {
    p.comments.push({ user: users[(i + 1) % 5]._id, text: 'Great work! The idea is really practical.' });
    await p.save();
  }

  console.log('Seeded! Login with any of these (password: password123):');
  console.log('  Developers: rafiul@demo.com, nusrat@demo.com, tanvir@demo.com, sadia@demo.com, imran@demo.com');
  console.log('  Recruiter : recruiter@demo.com');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
