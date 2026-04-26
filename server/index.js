const express = require('express')
const cors    = require('cors')
const fs      = require('fs')
const path    = require('path')

const app = express()
const DB  = path.join(__dirname, 'db.json')

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())

function readDB() {
  if (!fs.existsSync(DB)) return []
  return JSON.parse(fs.readFileSync(DB, 'utf-8'))
}

function writeDB(data) {
  fs.writeFileSync(DB, JSON.stringify(data, null, 2))
}

// GET all workouts
app.get('/api/workouts', (req, res) => {
  res.json(readDB())
})

// POST new workout
app.post('/api/workouts', (req, res) => {
  const workouts = readDB()
  const entry    = { ...req.body, _id: Date.now().toString() }
  workouts.unshift(entry)
  writeDB(workouts)
  res.json(entry)
})

// DELETE workout
app.delete('/api/workouts/:id', (req, res) => {
  const workouts = readDB().filter(w => w._id !== req.params.id)
  writeDB(workouts)
  res.json({ success: true })
})

app.listen(5000, () => console.log('Server running on port 5000'))