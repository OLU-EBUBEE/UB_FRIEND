from flask import Flask, request, jsonify
from flask_cors import CORS
import spacy
import time
import json
from collections import defaultdict
import random, string

from flask_socketio import SocketIO, join_room, emit
from flask_sqlalchemy import SQLAlchemy
import uuid   

def gen_pin(length=6):         # NEW
    """Return a random 6-char alphanumeric like ‘B7M2Q9’."""
    alphabet = string.ascii_uppercase + string.digits
    return ''.join(random.choices(alphabet, k=length))


app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///quiz.db'
CORS(app)

db   = SQLAlchemy(app)
socketio = SocketIO(app, cors_allowed_origins="*")

nlp = spacy.load("en_core_web_sm")

pin_to_quiz = {}   # PIN -> quiz_id  (cleared when host ends game)


live_rooms = defaultdict(lambda: {
    "players": {},   # nick -> score
    "quiz"   : None,
    "current": -1    # index of current question
})



class Quiz(db.Model):
    id         = db.Column(db.String, primary_key=True)
    title      = db.Column(db.String, nullable=False)
    creator_id = db.Column(db.String, nullable=False)
    data_json  = db.Column(db.Text,   nullable=False)

with app.app_context():
    db.create_all()


@app.route("/api/summarize", methods=["POST"])
def summarize():
    data = request.get_json()
    text = data.get("text", "")
    if not text:
        return jsonify({"error": "No text provided"}), 400
    doc = nlp(text)
    sentences = [sent.text for sent in doc.sents]
    summary = " ".join(sentences[:2])
    return jsonify({"summary": summary})


schedule_data = []

@app.route("/api/schedule", methods=["GET"])
def get_schedule():
    return jsonify(schedule_data)

@app.route("/api/schedule", methods=["POST"])
def update_schedule():
    global schedule_data
    schedule_data = request.json.get("schedule", [])
    return jsonify({"status": "updated"})


crowd_votes = {}

@app.route('/api/crowd', methods=['POST'])
def submit_crowd_vote():
    data = request.get_json()
    location = data.get('location')
    level = data.get('level')
    timestamp = int(time.time())

    if not location or level not in ['crowded', 'normal', 'empty']:
        return jsonify({'error': 'Invalid data'}), 400

    if location not in crowd_votes:
        crowd_votes[location] = []

    crowd_votes[location].append({'level': level, 'time': timestamp})
    return jsonify({'status': 'vote recorded'})

@app.route('/api/crowd', methods=['GET'])
def get_crowd_votes():
    now = int(time.time())
    recent_data = {}

    for location, votes in crowd_votes.items():
        recent = [v for v in votes if now - v['time'] <= 1800]
        tally = {'crowded': 0, 'normal': 0, 'empty': 0}
        for vote in recent:
            tally[vote['level']] += 1
        recent_data[location] = tally

    return jsonify(recent_data)


burnout_log = {}

@app.route('/api/burnout', methods=['POST'])
def post_burnout():
    data = request.get_json()
    date = data.get('date')
    entry = data.get('entry')

    if not date or not entry:
        return jsonify({"error": "Missing data"}), 400

    burnout_log[date] = entry
    return jsonify({"status": "entry saved"})

@app.route('/api/burnout', methods=['GET'])
def get_burnout():
    return jsonify(burnout_log)


homework_data = []
food_ratings = []
prof_summary_log = []
# ── anonymous feedback ────────────────────────────────────────────
feedback_log = []              # [{text, ts} …]





@app.route('/api/homework', methods=['GET'])
def get_homework():
    return jsonify(homework_data)

@app.route('/api/homework', methods=['POST'])
def add_homework():
    data = request.get_json()
    required_fields = ['title', 'due']
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing title or due date'}), 400

    new_entry = {
        'title': data['title'],
        'course': data.get('course', ''),
        'due': data['due'],
        'description': data.get('description', ''),
        'completed': False
    }
    homework_data.append(new_entry)
    return jsonify(new_entry)

@app.route('/api/homework/<int:index>', methods=['DELETE'])
def delete_homework(index):
    if 0 <= index < len(homework_data):
        homework_data.pop(index)
        return jsonify({"status": "deleted"})
    return jsonify({"error": "Invalid index"}), 404

@app.route('/api/homework/<int:index>', methods=['PATCH'])
def update_homework(index):
    if 0 <= index < len(homework_data):
        data = request.get_json()
        for key in ['title', 'course', 'due', 'description', 'completed']:
            if key in data:
                homework_data[index][key] = data[key]
        return jsonify(homework_data[index])
    return jsonify({"error": "Invalid index"}), 404


@app.route('/api/food', methods=['POST'])
def post_food_rating():
    data = request.get_json()
    name = data.get('name')
    rating = data.get('rating')
    comment = data.get('comment', '')
    food_item = data.get('foodItem', '')
    timestamp = int(time.time())

    if not name or not (1 <= rating <= 5):
        return jsonify({"error": "Invalid rating data"}), 400

    food_ratings.append({
        'name': name,
        'foodItem': food_item,
        'rating': rating,
        'comment': comment,
        'time': timestamp
    })
    return jsonify({"status": "rating recorded"})

@app.route('/api/food', methods=['GET'])
def get_food_ratings():
    summary = {}

    for entry in food_ratings:
        key = f"{entry['name']} – {entry.get('foodItem', '').strip() or 'General'}"
        if key not in summary:
            summary[key] = { 'ratings': [], 'comments': [] }

        summary[key]['ratings'].append(entry['rating'])
        if entry['comment']:
            summary[key]['comments'].append(entry['comment'])

    response = []
    for name, data in summary.items():
        avg_rating = round(sum(data['ratings']) / len(data['ratings']), 2)
        response.append({
            'name': name,
            'avg_rating': avg_rating,
            'total_reviews': len(data['ratings']),
            'comments': data['comments'][-5:]
        })

    return jsonify(response)

@app.route('/api/professorsummary', methods=['POST'])
def save_prof_summary():
    d = request.get_json()

    first_name = d.get("first_name", "").strip()
    last_name  = d.get("last_name", "").strip()
    course     = d.get("course", "").strip().lower()
    review     = d.get("review", "").strip()
    summary    = d.get("summary", "").strip()
    kindness   = int(d.get("kindness", 3))
    difficulty = int(d.get("difficulty", 3))

    # validate
    if not (course and first_name and last_name and review and summary):
        return jsonify({"error": "Missing data"}), 400

    prof_summary_log.append({
        "course"    : course,
        "first_name": first_name,
        "last_name" : last_name,
        "professor" : f"{first_name} {last_name}",
        "review"    : review,
        "summary"   : summary,
        "kindness"  : kindness,
        "difficulty": difficulty,
        "upvotes"   : 0
    })

    return jsonify({"status": "saved"})

#@app.route('/api/professorsummary', methods=['GET'])
#def get_prof_summaries():
   # return jsonify(prof_summary_log)


@app.route('/api/professorsummary/<int:index>/upvote', methods=['PATCH'])
def upvote_individual(index):
    try:
        if 0 <= index < len(prof_summary_log):
            prof_summary_log[index]['upvotes'] = prof_summary_log[index].get('upvotes', 0) + 1
            return jsonify({"status": "upvoted", "new_upvotes": prof_summary_log[index]['upvotes']})
        else:
            return jsonify({"error": "Invalid index"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/professorsummary', methods=['GET'])
def get_prof_summaries():
    # Group by course
    grouped = {}

    for i, row in enumerate(prof_summary_log):
        course     = (row.get("course") or "").strip().lower()
        professor  = (row.get('first_name') or "").strip().lower() + " " + (row.get('last_name') or "").strip().lower()
        key        = f"{course}__{professor.lower()}"

        if key not in grouped:
            grouped[key] = {
                "course":      course,          # keep as lower-case key
                "courseLabel": row.get("course", "").upper(),  # pretty label
                "first_name":   row.get('first_name', ''),
                "last_name":    row.get('last_name', ''),
                "professor"   : row.get('professor', ''),   # "First Last"

                "summaries":   [],
                "totalKind":   0,
                "totalDiff":   0,
                "count":       0,
            }

        grouped[key]["summaries"].append({**row, "_index": i})
        grouped[key]["totalKind"] += int(row.get("kindness", 0))
        grouped[key]["totalDiff"] += int(row.get("difficulty", 0))
        grouped[key]["count"]     += 1

    # convert to list with averages
    response = []
    for g in grouped.values():
        if g["count"]:
            g["avg_kindness"]   = round(g["totalKind"] / g["count"], 1)
            g["avg_difficulty"] = round(g["totalDiff"] / g["count"], 1)
        else:
            g["avg_kindness"] = g["avg_difficulty"] = 0
        response.append(g)

    return jsonify(response)

@app.route('/api/quiz', methods=['POST'])
def create_quiz():
    payload = request.get_json()              # title, questions, …

    # 1️⃣  generate a short ID (7-char alphanumeric)
    quiz_id = gen_pin(7)

    # 2️⃣  ensure uniqueness in case of collision
    while Quiz.query.get(quiz_id):
        quiz_id = gen_pin(7)

    # 3️⃣  build and save the row
    new_quiz = Quiz(
        id         = quiz_id,
        title      = payload['title'],
        creator_id = payload.get('creator_id', 'anon'),
        data_json  = json.dumps(payload['questions'])
    )
    db.session.add(new_quiz)
    db.session.commit()

    return jsonify({'quiz_id': quiz_id}), 201   # 201 Created

# ── REST: fetch quiz ────────────────────────────────────────
@app.route('/api/quiz/<quiz_id>', methods=['GET'])
def fetch_quiz(quiz_id):
    q = Quiz.query.get_or_404(quiz_id)
    return jsonify({
        'quiz_id'  : q.id,
        'title'    : q.title,
        'creator'  : q.creator_id,
        'questions': json.loads(q.data_json)
    })

# ── WebSocket: live game namespace ───────────────────────────

@app.route("/api/quiz/all", methods=["GET"])
def list_quizzes():
    return jsonify([{"quiz_id": q.id, "title": q.title} for q in Quiz.query.all()])


@socketio.on('host_start', namespace='/live')
def host_start(data):
    """Host opens a room and shares PIN (quiz_id)."""
    quiz_id = data['quiz_id']
    qrow    = Quiz.query.get(quiz_id)
    if not qrow: return
    pin = gen_pin(6)
    while pin in pin_to_quiz:
        pin = gen_pin(6)
    pin_to_quiz[pin] = quiz_id

    room               = live_rooms[pin]
    room["quiz"]       = json.loads(qrow.data_json)
    room["players"].clear()
    room["current"] = -1
    join_room(pin)
    emit('host_ready', {'pin': pin}, to=request.sid)

@socketio.on('join_room', namespace='/live')
def player_join(data):
    """Player joins with nickname."""
    pin  = data['pin']
    nickname = data['nickname'][:20]
    if pin not in live_rooms:
        emit('join_error', {'msg': 'PIN not active'}, to=request.sid)
        return 

    room     = live_rooms[pin]

    room["players"][nickname] = 0
    join_room(pin)
    emit('player_joined', {'nickname': nickname}, to=pin)

@socketio.on('next_question', namespace='/live')
def next_question(data):
    """Host triggers next question; server broadcasts it."""
    pin   = data['pin']
    duration  = int(data.get('duration', 20))
    room      = live_rooms.get(pin)
    if not room: return
    room["current"] += 1
    idx = room["current"]
    if idx >= len(room["quiz"]):          # finished
        emit('game_over', {'leaderboard': top5(room)}, to=pin)
        return
    q = room["quiz"][idx]
    payload = {
        "index"    : idx,
        "prompt"   : q["prompt"],
        "options"  : q["options"],
        "duration" : duration
    }
    emit('question', payload, to=pin)

@socketio.on('answer', namespace='/live')
def player_answer(data):
    """Player answers; score if correct, then update leaderboard."""
    pin  = data['pin']
    nickname = data['nickname']
    choice   = int(data['choice'])
    room     = live_rooms.get(pin)
    if not room: return
    idx = room["current"]
    q   = room["quiz"][idx]
    correct = (choice == q["answer"])
    if correct:
        room["players"][nickname] += 1000
    emit('answer_result', {
        "nickname": nickname,
        "correct" : correct,
        "answer"  : q["answer"],
        "score"   : room["players"][nickname]
    }, to=nickname)   # send just to that socket
    emit('leaderboard', {"top": top5(room)}, to=pin)

def top5(room):
    """Return top-5 tuples sorted desc by score."""
    return sorted(room["players"].items(), key=lambda t: -t[1])[:5]


@app.route('/api/feedback', methods=['POST'])
def post_feedback():
    data = request.get_json()
    txt  = (data or {}).get('text', '').strip()
    if not txt:
        return jsonify({'error': 'empty'}), 400
    feedback_log.append({'text': txt, 'ts': int(time.time())})
    return jsonify({'status': 'saved'}), 201

# admin-only dump (never called by client)
@app.route('/api/feedback/all', methods=['GET'])
def get_feedback_all():
    # very naive “admin” check: header X-Admin-Key must equal ENV var
    if request.headers.get('X-Admin-Key') != \
       app.config.get('ADMIN_KEY', 'secret'):
        return jsonify({'error': 'unauthorised'}), 401
    return jsonify(feedback_log)

# run
if __name__ == '__main__':
    socketio.run(app, debug=True)


