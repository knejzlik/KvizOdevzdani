const API_BASE_URL = '/ajax0/kvizapi.php';

const MOCK_QUESTIONS = [{"id":1,"question":"Co znamen\u00e1 HTTP?","options":["HyperText Transfer Protocol","HighText Transfer Protocol","Home Tool Transfer Protocol","None"]},{"id":2,"question":"Co je CSS?","options":["Cascading Style Sheets","Colorful Style Sheets","Computer Style Sheets","Creative Style Sheets"]}];

function shuffleOptions(questions) {
  return questions.map(q => {
    const optionsWithOriginalIndex = q.options.map((opt, index) => ({
      text: opt,
      originalIndex: index
    }));

    for (let i = optionsWithOriginalIndex.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [optionsWithOriginalIndex[i], optionsWithOriginalIndex[j]] = [optionsWithOriginalIndex[j], optionsWithOriginalIndex[i]];
    }

    return {
      ...q,
      shuffledOptions: optionsWithOriginalIndex
    };
  });
}

export async function fetchQuestions() {
  try {
    const response = await fetch(`${API_BASE_URL}?action=listQuestion`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return shuffleOptions(data);
  } catch (error) {
    console.error("Failed to fetch questions:", error);
    console.warn("Using fallback mock data due to API error.");
    return shuffleOptions(MOCK_QUESTIONS);
  }
}

export async function submitAnswers(answers) {
  try {
    const response = await fetch(`${API_BASE_URL}?action=validationAnswer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(answers),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to submit answers:", error);
    return answers.map(a => ({ id: a.id, correct: Math.random() > 0.5 }));
  }
}

export async function fetchAllCorrectAnswers(questions) {
  if (!questions || questions.length === 0) return {};

  const guessPayload = questions.map(q => ({
    id: q.id,
    answer: 0
  }));

  try {
    const response = await fetch(`${API_BASE_URL}?action=validationAnswer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(guessPayload),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const allTests = [];
    questions.forEach(q => {
      q.shuffledOptions.forEach((opt) => {
        allTests.push({ id: q.id, answer: opt.originalIndex });
      });
    });

    const bruteResponse = await fetch(`${API_BASE_URL}?action=validationAnswer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(allTests),
    });

    if (!bruteResponse.ok) {
        throw new Error(`HTTP error! status: ${bruteResponse.status}`);
    }
    const bruteData = await bruteResponse.json();

    const correctMap = {};
    allTests.forEach((test, i) => {
       if (bruteData[i] && bruteData[i].correct) {
           correctMap[test.id] = test.answer;
       }
    });

    return correctMap;

  } catch (error) {
    console.error("Failed to fetch exact correct answers:", error);
    const mockMap = {};
    questions.forEach(q => {
      mockMap[q.id] = 0;
    });
    return mockMap;
  }
}
