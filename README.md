# Learn

Short courses on things worth understanding, with quizzes and flashcards that come back before you forget them.

**Read it at [jadia.dev/learn](https://jadia.dev/learn/)**

Each course is made of 10 to 15 minute lessons. Every lesson has diagrams, runnable examples, a quiz, cards and an interview question with a model answer. The Review page brings back the cards that are due, from all courses together.

Courses are written with an AI agent from articles, papers and docs, in new words, checked against other sources and with credit to them. [CLAUDE.md](CLAUDE.md) tells the agent how.

## Run it

Needs Node 22 or newer.

```
npm ci
npm run dev
```

Then open http://localhost:4321/learn/. `npm run verify` runs everything that CI runs.

## Progress

Progress is saved in your browser and goes nowhere else. On the Review page you can save it to a file and load it on another device. Loading merges the two, and the newer rating of each card wins.

## How the cards are timed

Each card has a gap in days and an ease that starts at 2.5. The first time, Hard brings it back in 1 day, Good in 2 and Easy in 5. After that a Good answer multiplies the gap by the ease, so a card goes 2, 5, 13, 33, 83 days. Forgetting a card starts it again and lowers its ease a little. The code is [src/lib/srs.js](src/lib/srs.js).

## Publishing

Every push to `main` is checked, built and published to GitHub Pages by [the workflow](.github/workflows/publish.yml).
