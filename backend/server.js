const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname + "/.."));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

let match = {
  team1: "IND",
  team2: "AUS",
  runs: 0,
  score: 0,
  wickets: 0,
  balls: 0,
  overs: "0.0",
  crr: "0.00",
  prediction: 50,
  winProbability: 50,
  commentary: "Match is about to begin!",
  commentaryList: ["Match is about to begin!"]
};

app.get('/api/match', (req, res) => res.json(match));

const shots = [
  { run: 0, text: "Dot ball! Good bowling, no run." },
  { run: 1, text: "Pushed to long-on, single taken." },
  { run: 1, text: "Worked away to square leg for 1 run." },
  { run: 2, text: "Placed in the gap, they run 2!" },
  { run: 4, text: "FOUR! Beautiful shot to the boundary!" },
  { run: 6, text: "SIX! Huge hit over long-on!" },
  { run: 1, text: "Quick single, good running." },
  { run: 0, text: "Beaten! Appeal for LBW, not out." }
];

function playBall() {
  if (match.wickets >= 10 || match.balls >= 120) {
    match.commentary = "Innings over! IND scored " + match.runs + "/" + match.wickets;
    return;
  }

  match.balls++;

  if (Math.random() < 0.06) {
    match.wickets++;
    match.commentary = "WICKET! IND lose a wicket, now " + match.runs + "/" + match.wickets;
  } else {
    const shot = shots[Math.floor(Math.random() * shots.length)];
    match.runs = match.runs + shot.run;
    match.commentary = shot.text + " IND " + match.runs + "/" + match.wickets;
  }

  match.score = match.runs;
  match.overs = Math.floor(match.balls / 6) + "." + (match.balls % 6);
  match.crr = (match.runs / (match.balls / 6)).toFixed(2);
  match.prediction = Math.min(95, Math.max(5, 50 + (match.runs - match.balls) - match.wickets * 4));
  match.winProbability = match.prediction;
  match.commentaryList.unshift(match.commentary);
  match.commentaryList = match.commentaryList.slice(0, 10);

  console.log("IND " + match.runs + "/" + match.wickets + " (" + match.overs + " ov)");

  io.emit('scoreUpdate', match);
  io.emit('liveScore', match);
  io.emit('matchUpdate', match);
  io.emit('update', match);
  io.emit('score', match);
}

io.on('connection', (socket) => {
  console.log('Fan connected');
  socket.emit('scoreUpdate', match);
  socket.emit('liveScore', match);
  socket.emit('matchUpdate', match);
  socket.emit('update', match);
  socket.emit('score', match);
});

setInterval(playBall, 3000);

server.listen(process.env.PORT || 5000, () => {
  console.log('Server running on port ' + (process.env.PORT || 5000));
});