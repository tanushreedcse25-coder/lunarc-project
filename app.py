from flask import Flask, jsonify, request, send_from_directory
import re


app = Flask(__name__, static_folder=".", static_url_path="")

CAREERS = [
	{
		"name": "Software Engineer",
		"slug": "software-engineer",
		"keywords": ["software", "developer", "coding", "programming", "engineer"],
		"description": "Build apps, websites and systems that solve real problems.",
		"skills": ["JavaScript", "Problem-solving", "Git"],
		"courses": ["freeCodeCamp Web Development", "CS50x by Harvard"],
	},
	{
		"name": "Data Scientist",
		"slug": "data-scientist",
		"keywords": ["data", "scientist", "analytics", "analysis", "ai", "machine learning"],
		"description": "Turn data into useful insights, predictions and smarter decisions.",
		"skills": ["Python", "Statistics", "SQL"],
		"courses": ["Kaggle Learn", "Google Data Analytics"],
	},
	{
		"name": "Doctor",
		"slug": "doctor",
		"keywords": ["doctor", "medical", "medicine", "health", "physician"],
		"description": "Understand the human body and help people live healthier lives.",
		"skills": ["Biology", "Empathy", "Diagnosis"],
		"courses": ["Khan Academy Biology", "OpenLearn Healthcare"],
	},
	{
		"name": "UX/UI Designer",
		"slug": "ux-ui-designer",
		"keywords": ["designer", "design", "ux", "ui", "creative", "visual"],
		"description": "Create clear, beautiful and easy-to-use digital experiences.",
		"skills": ["Figma", "User research", "Prototyping"],
		"courses": ["Google UX Design", "Figma Learn"],
	},
	{
		"name": "Content Creator",
		"slug": "content-creator",
		"keywords": ["content", "creator", "writing", "video", "social media"],
		"description": "Use stories, ideas and media to connect with an audience.",
		"skills": ["Storytelling", "Editing", "Communication"],
		"courses": ["HubSpot Content Marketing", "YouTube Creator Academy"],
	},
	{
		"name": "Lawyer",
		"slug": "lawyer",
		"keywords": ["law", "lawyer", "legal", "justice", "debate"],
		"description": "Use reasoning and advocacy to solve complex legal problems.",
		"skills": ["Research", "Speaking", "Critical thinking"],
		"courses": ["edX Introduction to Law", "Coursera Legal Foundations"],
	},
	{
		"name": "Entrepreneur",
		"slug": "entrepreneur",
		"keywords": ["business", "entrepreneur", "startup", "founder"],
		"description": "Find opportunities and build products or services people need.",
		"skills": ["Leadership", "Sales", "Strategy"],
		"courses": ["Y Combinator Startup School", "Saylor Business"],
	},
	{
		"name": "Teacher",
		"slug": "teacher",
		"keywords": ["teacher", "teaching", "education", "mentor", "school"],
		"description": "Make learning meaningful and help others unlock their potential.",
		"skills": ["Patience", "Presentation", "Planning"],
		"courses": ["OpenLearn Teaching", "Khan Academy"],
	},
]

QUESTIONS = [
	{
		"id": 1,
		"text": "Which subject naturally catches your attention?",
		"options": [
			{"label": "Math & computers", "scores": {"Software Engineer": 3, "Data Scientist": 3}},
			{"label": "Biology & people", "scores": {"Doctor": 3, "Teacher": 1}},
			{"label": "Art & visual ideas", "scores": {"UX/UI Designer": 3, "Content Creator": 2}},
			{"label": "Society & debates", "scores": {"Lawyer": 3, "Entrepreneur": 2}},
		],
	},
	{
		"id": 2,
		"text": "What kind of work sounds most exciting?",
		"options": [
			{"label": "Build and solve", "scores": {"Software Engineer": 3, "Data Scientist": 2}},
			{"label": "Help and care", "scores": {"Doctor": 3, "Teacher": 3}},
			{"label": "Make and express", "scores": {"UX/UI Designer": 3, "Content Creator": 3}},
			{"label": "Lead and persuade", "scores": {"Lawyer": 2, "Entrepreneur": 3}},
		],
	},
	{
		"id": 3,
		"text": "How do you prefer to work?",
		"options": [
			{"label": "With logic and details", "scores": {"Data Scientist": 3, "Software Engineer": 2}},
			{"label": "With people one-on-one", "scores": {"Doctor": 3, "Teacher": 2}},
			{"label": "With freedom and creativity", "scores": {"UX/UI Designer": 2, "Content Creator": 3}},
			{"label": "With a team and big goals", "scores": {"Entrepreneur": 3, "Lawyer": 2}},
		],
	},
	{
		"id": 4,
		"text": "What would you like your work to change?",
		"options": [
			{"label": "Make technology better", "scores": {"Software Engineer": 3, "Data Scientist": 2}},
			{"label": "Improve people's lives", "scores": {"Doctor": 3, "Teacher": 3}},
			{"label": "Shape culture and ideas", "scores": {"Content Creator": 3, "UX/UI Designer": 2}},
			{"label": "Create opportunities", "scores": {"Entrepreneur": 3, "Lawyer": 1}},
		],
	},
	{
		"id": 5,
		"text": "Which future feels most like you?",
		"options": [
			{"label": "Mastering a technical craft", "scores": {"Software Engineer": 3, "Data Scientist": 3}},
			{"label": "Being trusted by others", "scores": {"Doctor": 3, "Teacher": 3}},
			{"label": "Making memorable work", "scores": {"UX/UI Designer": 3, "Content Creator": 3}},
			{"label": "Building something of my own", "scores": {"Entrepreneur": 3, "Lawyer": 2}},
		],
	},
]


def find_career(query):
	normalized = query.lower().strip()
	slug = re.sub(r"[^a-z0-9]+", "-", normalized).strip("-")
	for career in CAREERS:
		if career["slug"] == slug or career["name"].lower() == normalized:
			return career
		if any(keyword in normalized for keyword in career["keywords"]):
			return career
	return None


@app.get("/")
def home():
	return send_from_directory(".", "index.html")


@app.get("/api/health")
def health_check():
	return jsonify({"status": "ok", "service": "career-guidance-api", "version": "1.0"})


@app.get("/api/careers")
def get_careers():
	return jsonify(CAREERS)


@app.get("/api/careers/<slug>")
def get_career(slug):
	career = find_career(slug)
	if career is None:
		return jsonify({"error": "Career not found"}), 404
	return jsonify(career)


@app.get("/api/questions")
def get_questions():
	return jsonify(QUESTIONS)


@app.post("/api/recommend")
def recommend():
	payload = request.get_json(silent=True) or {}
	answers = payload.get("answers")
	if not isinstance(answers, list) or len(answers) != len(QUESTIONS):
		return jsonify({"error": "answers must contain exactly 5 score mappings"}), 400

	totals = {career["name"]: 0 for career in CAREERS}
	for answer in answers:
		if not isinstance(answer, dict):
			return jsonify({"error": "Each answer must be an object"}), 400
		for career_name, points in answer.items():
			if career_name in totals and isinstance(points, (int, float)):
				totals[career_name] += points

	ranked = sorted(CAREERS, key=lambda career: totals[career["name"]], reverse=True)[:3]
	highest = max((totals[career["name"]] for career in ranked), default=1) or 1
	results = []
	for career in ranked:
		result = dict(career)
		result["score"] = totals[career["name"]]
		result["match_percentage"] = round(totals[career["name"]] / highest * 100)
		results.append(result)
	return jsonify({"recommendations": results, "scores": totals})


@app.get("/api/ask")
def ask():
	query = request.args.get("q", "")
	if not query.strip():
		return jsonify({"error": "Query parameter q is required"}), 400
	career = find_career(query)
	if career is None:
		return jsonify({"message": "Career not found", "matches": [item["name"] for item in CAREERS]}), 404
	return jsonify(career)


if __name__ == "__main__":
	app.run(host="127.0.0.1", port=5000, debug=True)
