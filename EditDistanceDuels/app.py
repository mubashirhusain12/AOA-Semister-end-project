from flask import Flask, request, jsonify, send_from_directory
import os

app = Flask(__name__, static_folder='.')

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

def compute_levenshtein_logic(a, b):
    m = len(a)
    n = len(b)
    # Initialize matrix
    matrix = [[0] * (n + 1) for _ in range(m + 1)]

    # Base cases
    for i in range(m + 1):
        matrix[i][0] = i
    for j in range(n + 1):
        matrix[0][j] = j

    # Fill table
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                matrix[i][j] = matrix[i - 1][j - 1]
            else:
                matrix[i][j] = min(
                    matrix[i - 1][j] + 1,    # Deletion
                    matrix[i][j - 1] + 1,    # Insertion
                    matrix[i - 1][j - 1] + 1 # Substitution
                )
    
    return matrix, matrix[m][n]

def backtrack_path_logic(matrix, a, b):
    i = len(a)
    j = len(b)
    path = [{'i': i, 'j': j, 'type': 'end'}]

    while i > 0 or j > 0:
        # current_val = matrix[i][j]
        
        if i > 0 and j > 0 and a[i - 1] == b[j - 1]:
            # Match
            i -= 1
            j -= 1
            path.append({'i': i, 'j': j, 'type': 'match'})
        else:
            min_val = float('inf')
            op = ''

            # Substitution
            if i > 0 and j > 0:
                if matrix[i - 1][j - 1] < min_val:
                    min_val = matrix[i - 1][j - 1]
                    op = 'sub'
            
            # Insertion
            if j > 0:
                if matrix[i][j - 1] < min_val:
                    min_val = matrix[i][j - 1]
                    op = 'ins'
            
            # Deletion
            if i > 0:
                if matrix[i - 1][j] < min_val:
                    min_val = matrix[i - 1][j]
                    op = 'del'
            
            # Move
            if op == 'sub':
                i -= 1
                j -= 1
            elif op == 'ins':
                j -= 1
            elif op == 'del':
                i -= 1
            
            path.append({'i': i, 'j': j, 'type': op})
            
    return path[::-1] # Reverse

@app.route('/compute', methods=['POST'])
def compute():
    data = request.json
    word_a = data.get('wordA', '').upper().strip()
    word_b = data.get('wordB', '').upper().strip()
    
    matrix, distance = compute_levenshtein_logic(word_a, word_b)
    path = backtrack_path_logic(matrix, word_a, word_b)
    
    return jsonify({
        'matrix': matrix,
        'distance': distance,
        'path': path
    })

@app.route('/validate_move', methods=['POST'])
def validate_move():
    data = request.json
    current_word = data.get('currentWord', '').upper().strip()
    next_word = data.get('nextWord', '').upper().strip()
    
    _, distance = compute_levenshtein_logic(current_word, next_word)
    
    return jsonify({
        'isValid': distance == 1,
        'distance': distance
    })

@app.route('/hint', methods=['POST'])
def hint():
    data = request.json
    current_word = data.get('currentWord', '').upper().strip()
    target_word = data.get('targetWord', '').upper().strip()
    
    matrix, _ = compute_levenshtein_logic(current_word, target_word)
    path = backtrack_path_logic(matrix, current_word, target_word)
    
    hint_text = ""
    if len(path) > 1:
        next_step = path[1]
        if next_step['type'] == 'match':
            hint_text = "First letters match, keep going."
        elif next_step['type'] == 'sub':
            hint_text = f"Try substituting the character at index {next_step['i']}"
        elif next_step['type'] == 'ins':
            hint_text = f"Try inserting a character needed for '{target_word}'"
        elif next_step['type'] == 'del':
            hint_text = f"Try deleting a character not in '{target_word}'"
            
    return jsonify({'hint': hint_text})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
