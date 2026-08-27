const API_BASE = "/api";
let careers = [
	{ name: "Software Engineer", keywords: ["software", "developer", "coding", "programming", "engineer"], description: "Build apps, websites and systems that solve real problems.", skills: ["JavaScript", "Problem-solving", "Git"], courses: ["freeCodeCamp Web Development", "CS50x by Harvard"] },
	{ name: "Data Scientist", keywords: ["data", "scientist", "analytics", "analysis", "ai", "machine learning"], description: "Turn data into useful insights, predictions and smarter decisions.", skills: ["Python", "Statistics", "SQL"], courses: ["Kaggle Learn", "Google Data Analytics"] },
	{ name: "Doctor", keywords: ["doctor", "medical", "medicine", "health", "physician"], description: "Understand the human body and help people live healthier lives.", skills: ["Biology", "Empathy", "Diagnosis"], courses: ["Khan Academy Biology", "OpenLearn Healthcare"] },
	{ name: "UX/UI Designer", keywords: ["designer", "design", "ux", "ui", "creative", "visual"], description: "Create clear, beautiful and easy-to-use digital experiences.", skills: ["Figma", "User research", "Prototyping"], courses: ["Google UX Design", "Figma Learn"] },
	{ name: "Content Creator", keywords: ["content", "creator", "writing", "video", "social media"], description: "Use stories, ideas and media to connect with an audience.", skills: ["Storytelling", "Editing", "Communication"], courses: ["HubSpot Content Marketing", "YouTube Creator Academy"] },
	{ name: "Lawyer", keywords: ["law", "lawyer", "legal", "justice", "debate"], description: "Use reasoning and advocacy to solve complex legal problems.", skills: ["Research", "Speaking", "Critical thinking"], courses: ["edX Introduction to Law", "Coursera Legal Foundations"] },
	{ name: "Entrepreneur", keywords: ["business", "entrepreneur", "startup", "founder", "business"], description: "Find opportunities and build products or services people need.", skills: ["Leadership", "Sales", "Strategy"], courses: ["Y Combinator Startup School", "Saylor Business"] },
	{ name: "Teacher", keywords: ["teacher", "teaching", "education", "mentor", "school"], description: "Make learning meaningful and help others unlock their potential.", skills: ["Patience", "Presentation", "Planning"], courses: ["OpenLearn Teaching", "Khan Academy"] }
];

let questions = [
	{ text: "Which subject naturally catches your attention?", options: [{ label: "Math & computers", scores: { "Software Engineer": 3, "Data Scientist": 3 } }, { label: "Biology & people", scores: { Doctor: 3, Teacher: 1 } }, { label: "Art & visual ideas", scores: { "UX/UI Designer": 3, "Content Creator": 2 } }, { label: "Society & debates", scores: { Lawyer: 3, Entrepreneur: 2 } }] },
	{ text: "What kind of work sounds most exciting?", options: [{ label: "Build and solve", scores: { "Software Engineer": 3, "Data Scientist": 2 } }, { label: "Help and care", scores: { Doctor: 3, Teacher: 3 } }, { label: "Make and express", scores: { "UX/UI Designer": 3, "Content Creator": 3 } }, { label: "Lead and persuade", scores: { Lawyer: 2, Entrepreneur: 3 } }] },
	{ text: "How do you prefer to work?", options: [{ label: "With logic and details", scores: { "Data Scientist": 3, "Software Engineer": 2 } }, { label: "With people one-on-one", scores: { Doctor: 3, Teacher: 2 } }, { label: "With freedom and creativity", scores: { "UX/UI Designer": 2, "Content Creator": 3 } }, { label: "With a team and big goals", scores: { Entrepreneur: 3, Lawyer: 2 } }] },
	{ text: "What would you like your work to change?", options: [{ label: "Make technology better", scores: { "Software Engineer": 3, "Data Scientist": 2 } }, { label: "Improve people's lives", scores: { Doctor: 3, Teacher: 3 } }, { label: "Shape culture and ideas", scores: { "Content Creator": 3, "UX/UI Designer": 2 } }, { label: "Create opportunities", scores: { Entrepreneur: 3, Lawyer: 1 } }] },
	{ text: "Which future feels most like you?", options: [{ label: "Mastering a technical craft", scores: { "Software Engineer": 3, "Data Scientist": 3 } }, { label: "Being trusted by others", scores: { Doctor: 3, Teacher: 3 } }, { label: "Making memorable work", scores: { "UX/UI Designer": 3, "Content Creator": 3 } }, { label: "Building something of my own", scores: { Entrepreneur: 3, Lawyer: 2 } }] }
];

const chatWindow = document.getElementById("chatWindow");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const stepsElement = document.getElementById("steps");
const progressCount = document.getElementById("progressCount");
const progressBar = document.getElementById("progressBar");
let currentQuestion = 0;
let scores = {};
let answers = [];

function addMessage(text, type = "bot", html = false) {
	const row = document.createElement("div"); row.className = `message-row ${type}`;
	const message = document.createElement("div"); message.className = `${type}-message`;
	const icon = document.createElement("div"); icon.className = "message-icon"; icon.textContent = type === "bot" ? "CG" : "YOU";
	const bubble = document.createElement("div"); bubble.className = "bubble";
	if (html) bubble.innerHTML = text; else bubble.textContent = text;
	message.append(icon, bubble); row.append(message); chatWindow.append(row); chatWindow.scrollTop = chatWindow.scrollHeight; return row;
}

function renderSteps() {
	stepsElement.innerHTML = questions.map((question, index) => `<div class="step ${index < currentQuestion ? "done" : ""} ${index === currentQuestion && currentQuestion < 5 ? "active" : ""}"><span class="step-dot">${index < currentQuestion ? "✓" : index + 1}</span><span>Q${index + 1}</span></div>`).join("");
	progressCount.textContent = `${Math.min(currentQuestion, 5)} / 5`; progressBar.style.width = `${currentQuestion * 20}%`;
}

function showQuestion() {
	if (currentQuestion >= questions.length) return showResults();
	const question = questions[currentQuestion]; addMessage(question.text);
	const options = document.createElement("div"); options.className = "options";
	question.options.forEach(option => { const button = document.createElement("button"); button.className = "option-button"; button.type = "button"; button.textContent = option.label; button.addEventListener("click", () => selectOption(option)); options.append(button); });
	chatWindow.append(options); chatWindow.scrollTop = chatWindow.scrollHeight; renderSteps();
}

function selectOption(option) {
	document.querySelectorAll(".options").forEach(group => group.remove()); addMessage(option.label, "user");
	answers.push(option.scores);
	Object.entries(option.scores).forEach(([career, points]) => { scores[career] = (scores[career] || 0) + points; }); currentQuestion++; renderSteps(); setTimeout(showQuestion, 300);
}

async function showResults() {
	const ranked = careers.map(career => ({ ...career, score: scores[career] || 0 })).sort((a, b) => b.score - a.score).slice(0, 3);
	let recommendations = ranked;
	try {
		const response = await fetch(`${API_BASE}/recommend`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers }) });
		if (response.ok) recommendations = (await response.json()).recommendations;
	} catch (error) { /* Local scoring remains available when opened without Flask. */ }
	const maxScore = Math.max(...recommendations.map(career => career.score || 0), 1); addMessage("Your career compass is pointing toward these three paths:");
	const cards = recommendations.map((career, index) => `<article class="career-card"><span class="match">${career.match_percentage || Math.round((career.score || 0) / maxScore * 100)}% match</span><h3>${index + 1}. ${career.name}</h3><p>${career.description}</p><div class="chips">${career.skills.map(skill => `<span class="chip">${skill}</span>`).join("")}</div><p class="courses"><strong>Free courses:</strong> ${career.courses.join(" · ")}</p></article>`).join("");
	const grid = document.createElement("div"); grid.className = "result-grid"; grid.innerHTML = cards; chatWindow.append(grid); chatWindow.scrollTop = chatWindow.scrollHeight; renderSteps(); addMessage("You can now ask me about any career by typing its name below.");
}

async function answerFreeText(query) {
	let found;
	try {
		const response = await fetch(`${API_BASE}/ask?q=${encodeURIComponent(query)}`);
		if (response.ok) found = await response.json();
	} catch (error) { /* Use local keyword matching when the API is unavailable. */ }
	found = found || careers.find(career => career.keywords.some(keyword => query.toLowerCase().includes(keyword)));
	if (!found) return addMessage("I can tell you about Software Engineer, Data Scientist, Doctor, UX/UI Designer, Content Creator, Lawyer, Entrepreneur, or Teacher. Try typing one of those.");
	addMessage(`<strong>${found.name}</strong><br>${found.description}<br><br><strong>Key skills:</strong> ${found.skills.join(", ")}<br><strong>Free courses:</strong> ${found.courses.join(" · ")}`, "bot", true);
}

chatForm.addEventListener("submit", event => { event.preventDefault(); const text = messageInput.value.trim(); if (!text) return; addMessage(text, "user"); messageInput.value = ""; if (currentQuestion < questions.length) { addMessage("Please choose one of the options above so I can tailor your recommendation."); } else { setTimeout(() => answerFreeText(text), 250); } });
document.getElementById("restartButton").addEventListener("click", () => { currentQuestion = 0; scores = {}; answers = []; chatWindow.innerHTML = ""; start(); });

async function start() {
	try {
		const [careerResponse, questionResponse] = await Promise.all([fetch(`${API_BASE}/careers`), fetch(`${API_BASE}/questions`)]);
		if (careerResponse.ok && questionResponse.ok) { careers = await careerResponse.json(); questions = await questionResponse.json(); }
	} catch (error) { /* Local data keeps the standalone HTML experience working. */ }
	addMessage("Hi! I’m your career guide. Answer five quick questions and I’ll help you discover paths that fit your interests, strengths and goals."); showQuestion();
}
start();
