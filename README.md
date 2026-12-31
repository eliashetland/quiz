# Quiz board

A 5×5 quiz board for a computer hooked up to a big screen.

    npm install
    npm run dev

It opens at http://localhost:5199. Use Chrome or Edge, so Save writes back to the same file; other browsers download a new copy each time.

- **Edit quiz**: click a tile to write its question, answer and image. **Save** writes the quiz, images included, to one JSON file.
- **Play**: click a tile, then give or take points with the team buttons. Click a score to type any number.
- **Keys on a question**: Space shows or hides the answer (during a list, it skips to the end), Backspace goes back to the board.
- Click a played tile to reopen it. **Put tile back** makes it available again.

The current quiz, teams and scores are kept in the browser between visits. Teams and scores are not part of the quiz file.

`examples/example-quiz.json` is a complete quiz to try.
