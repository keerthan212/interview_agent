class InterviewMemory:
    def __init__(self):
        self.history = []
        self.scores = []

    def add_answer(self, q, a, s):
        self.history.append({"question": q, "answer": a})
        self.scores.append(s)
