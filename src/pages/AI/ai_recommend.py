import pandas as pd
from sklearn.tree import DecisionTreeClassifier
import json
import sys

def get_learning_type(score):
    """
    Classifies student as slow, medium or fast learner
    based on performance score.
    """
    if score < 50:
        return "Slow"
    elif 50 <= score < 75:
        return "Medium"
    else:
        return "Fast"

def ai_recommendation(learning_type, score):
    """
    Returns AI recommendations for each learner type using ML-based approach.
    """

    # Create training dataset for ML model
    data = {
        'score': [25, 35, 45, 55, 65, 75, 85, 95, 40, 60, 80, 30, 70, 90, 50, 77, 62, 88, 42, 73],
        'study_hours': [2, 3, 4, 5, 6, 7, 8, 9, 3.5, 5.5, 7.5, 2.5, 6.5, 8.5, 4.5, 7.2, 5.8, 8.8, 3.2, 6.3],
        'practice_sessions': [1, 2, 3, 4, 5, 6, 7, 8, 2, 4, 6, 1, 5, 7, 3, 6, 5, 8, 2, 6],
        'engagement_level': [1, 2, 3, 4, 5, 6, 7, 8, 2.5, 4.5, 6.5, 1.5, 5.5, 7.5, 3.5, 6.2, 4.8, 7.8, 2.2, 5.3],
        'learning_type': ['Slow', 'Slow', 'Slow', 'Medium', 'Medium', 'Fast', 'Fast', 'Fast',
                         'Slow', 'Medium', 'Fast', 'Slow', 'Medium', 'Fast', 'Medium', 'Fast', 'Medium', 'Fast', 'Slow', 'Medium']
    }

    df = pd.DataFrame(data)

    # Prepare features and target
    X = df[['score', 'study_hours', 'practice_sessions', 'engagement_level']]
    y = df['learning_type']

    # Train Decision Tree Classifier
    clf = DecisionTreeClassifier(random_state=42, max_depth=3)
    clf.fit(X, y)

    # Predict learning type based on score (using average values for other features)
    avg_study_hours = df['study_hours'].mean()
    avg_practice_sessions = df['practice_sessions'].mean()
    avg_engagement = df['engagement_level'].mean()

    prediction = clf.predict([[score, avg_study_hours, avg_practice_sessions, avg_engagement]])[0]

    # Use predicted learning type or fallback to score-based classification
    final_learning_type = prediction if prediction in ['Slow', 'Medium', 'Fast'] else learning_type

    # Enhanced recommendations with ML insights
    recommendations = {
        "Slow": [
            {"title": "Break Down Concepts", "description": "Divide complex topics into smaller, manageable parts for better understanding", "icon": "🧩"},
            {"title": "Practice Regularly", "description": "Consistent daily practice with simpler problems to build confidence gradually", "icon": "📚"},
            {"title": "Seek Extra Help", "description": "Don't hesitate to ask teachers or tutors for additional explanations and support", "icon": "🤝"},
            {"title": "Use Visual Aids", "description": "Incorporate diagrams, charts, and visual learning tools to aid comprehension", "icon": "📊"},
            {"title": "Build Strong Foundation", "description": "Focus on mastering basics before moving to advanced topics", "icon": "🏗️"}
        ],

        "Medium": [
            {"title": "Set Weekly Goals", "description": "Break down your study plan into weekly achievable goals to maintain steady progress", "icon": "🎯"},
            {"title": "Join Study Groups", "description": "Collaborate with peers to enhance understanding through shared learning", "icon": "👥"},
            {"title": "Use Active Recall", "description": "Test yourself regularly instead of just re-reading notes to improve retention", "icon": "🧠"},
            {"title": "Focus on Time Management", "description": "Use techniques like Pomodoro to maintain focus and productivity during study sessions", "icon": "⏰"},
            {"title": "Balance Theory and Practice", "description": "Combine conceptual understanding with practical application exercises", "icon": "⚖️"}
        ],

        "Fast": [
            {"title": "Challenge Yourself", "description": "Take on advanced problems and explore beyond the curriculum to maximize your potential", "icon": "🚀"},
            {"title": "Mentor Others", "description": "Help fellow students understand concepts, reinforcing your own knowledge", "icon": "👨‍🏫"},
            {"title": "Explore Advanced Topics", "description": "Dive into related subjects or advanced concepts in your areas of strength", "icon": "🔬"},
            {"title": "Set Ambitious Goals", "description": "Aim for excellence and push your boundaries with challenging objectives", "icon": "🎯"},
            {"title": "Innovate and Create", "description": "Apply your knowledge to create projects, solutions, or new learning methods", "icon": "💡"}
        ]
    }

    return recommendations.get(final_learning_type, recommendations["Medium"])

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Score parameter required"}))
        sys.exit(1)

    try:
        score = float(sys.argv[1])
        if not (0 <= score <= 100):
            print(json.dumps({"error": "Score must be between 0 and 100"}))
            sys.exit(1)

        learning_type = get_learning_type(score)
        recommendations = ai_recommendation(learning_type, score)

        result = {
            "learning_type": learning_type,
            "score": score,
            "recommendations": recommendations
        }

        print(json.dumps(result))

    except ValueError:
        print(json.dumps({"error": "Invalid score format"}))
        sys.exit(1)
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    main()
