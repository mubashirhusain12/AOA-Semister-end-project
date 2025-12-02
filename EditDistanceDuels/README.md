# Edit Distance Duels

**Edit Distance Duels** is an interactive web-based tool and game designed to visualize the **Levenshtein Distance** algorithm and help users understand dynamic programming concepts through play.

## Features

- **Algorithm Visualization**: See the Dynamic Programming (DP) table generated in real-time as you compare two words.
- **Interactive Play Mode**: Challenge yourself to transform one word into another in the minimum number of steps (edits).
- **Step-by-Step Validation**: The game validates every move to ensure it's a valid single-character edit (Insertion, Deletion, or Substitution).
- **Hints**: Get stuck? Use the hint feature to find the next optimal move.
- **Responsive Design**: Clean and modern UI that works on various screen sizes.

## Getting Started

### Prerequisites
You only need a modern web browser (Chrome, Firefox, Edge, Safari) to run this project. No server or installation is required.

### Installation & Running
1. Clone or download this repository.
2. Navigate to the project folder.
3. Open `index.html` in your web browser.

```bash
# Example if using a terminal
start index.html
```

## How to Use

### Visualization Mode
1. Enter a **Start Word (A)** (e.g., "KITTEN").
2. Enter a **Target Word (B)** (e.g., "SITTING").
3. Click **Compute Edit Distance**.
4. Watch the DP table fill up and see the minimum edit distance calculated.
5. The optimal path of edits will be highlighted in the table.

### Play Mode
1. Click **Start Challenge** in the Play Mode section.
2. You start with the **Start Word**.
3. Type a new word that is exactly **one edit** away from the current word.
   - **Insert**: Add one character.
   - **Delete**: Remove one character.
   - **Substitute**: Change one character.
4. Press **Enter** or click **Apply Step**.
5. Continue until you reach the **Target Word**.
6. Try to match the optimal number of steps!

## Project Structure

- `index.html`: The main structure of the application.
- `style.css`: Styling for the modern, dark-themed UI.
- `script.js`: Contains the logic for the Levenshtein algorithm, DP table rendering, and game mechanics.

## Technologies Used

- **HTML5**
- **CSS3** (Flexbox, Grid, CSS Variables)
- **Vanilla JavaScript** (ES6+)

## License

This project is open-source and available under the [MIT License](LICENSE).

---
Built with ❤️ by Antigravity
